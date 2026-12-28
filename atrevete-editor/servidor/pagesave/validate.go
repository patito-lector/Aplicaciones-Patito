package pagesave

import (
	"fmt"
	"net/url"
	"regexp"
	"strings"
	"unicode/utf8"

	"atrevete/models"
)

const (
	maxDepth           = 64
	maxNodes           = 10_000
	maxTextLength      = 20_000
	maxAttributeLength = 200_000 // las imágenes incrustadas (data:) ocupan bastante
)

// Etiquetas admitidas. Es una lista de lo permitido y no de lo prohibido: una
// etiqueta que no esté aquí se rechaza. Quedan fuera a propósito script, style,
// base, link, meta, object, embed, y las de animación de SVG (animate, set),
// que pueden cambiar un enlace después de validado.
var allowedTags = set(`
	a abbr address article aside b blockquote br button caption cite code col colgroup
	dd del details dfn div dl dt em fieldset figcaption figure footer form h1 h2 h3 h4 h5 h6
	header hr i iframe img input ins kbd label legend li main mark nav ol optgroup option
	p picture pre q s samp section select small source span strong sub summary sup
	table tbody td textarea tfoot th thead time tr u ul var video audio track wbr
	svg g path rect circle ellipse line polyline polygon text tspan defs symbol use
	clippath mask lineargradient radialgradient stop pattern desc
`)

var voidTags = set(`br col hr img input source track wbr`)

// Atributos cuyo valor es una dirección.
var urlAttributes = set(`href xlink:href src action formaction poster cite background`)

var attributeName = regexp.MustCompile(`^[a-zA-Z_][a-zA-Z0-9_:.-]*$`)

// Sitios que se pueden incrustar con <iframe>, con el comienzo de ruta exigido.
var iframeSources = map[string]string{
	"www.google.com":           "/maps",
	"maps.google.com":          "/",
	"www.youtube.com":          "/embed/",
	"www.youtube-nocookie.com": "/embed/",
	"player.vimeo.com":         "/video/",
}

func set(words string) map[string]bool {
	result := map[string]bool{}
	for _, word := range strings.Fields(words) {
		result[word] = true
	}
	return result
}

// validateStructure revisa un árbol completo.
func validateStructure(nodes []models.Node) error {
	v := validator{ids: map[string]bool{}}
	return v.nodes("structure", nodes, 1)
}

type validator struct {
	count int
	ids   map[string]bool
}

func (v *validator) nodes(path string, nodes []models.Node, depth int) error {
	if len(nodes) > 0 && depth > maxDepth {
		return fail(path, "hay demasiados niveles de elementos")
	}
	for i, node := range nodes {
		at := fmt.Sprintf("%s[%d]", path, i)
		if v.count++; v.count > maxNodes {
			return fail(at, "la página tiene demasiados elementos")
		}
		if node.Id != "" {
			if v.ids[node.Id] {
				return fail(at, "el id %q está repetido", node.Id)
			}
			v.ids[node.Id] = true
		}
		if err := v.node(at, node, depth); err != nil {
			return err
		}
	}
	return nil
}

func (v *validator) node(path string, node models.Node, depth int) error {
	switch node.Kind {
	case models.TextKind:
		if node.Tag != "" || len(node.Attributes)+len(node.Classes)+len(node.Children) > 0 {
			return fail(path, "un texto no puede tener etiqueta, atributos, clases ni hijos")
		}
		return validateText(path, node.Value)
	case models.ElementKind:
	default:
		return fail(path, "tipo de nodo desconocido: %q", node.Kind)
	}

	tag := strings.ToLower(node.Tag)
	if !allowedTags[tag] {
		return fail(path, "la etiqueta <%s> no está permitida", node.Tag)
	}
	if node.Value != "" {
		return fail(path, "un elemento no puede tener value; el texto va en un nodo hijo")
	}
	if voidTags[tag] && len(node.Children) > 0 {
		return fail(path, "<%s> no puede tener hijos", node.Tag)
	}
	for _, class := range node.Classes {
		if class == "" || strings.ContainsAny(class, " \t\r\n\f") {
			return fail(path, "clase inválida: %q", class)
		}
	}
	seen := map[string]bool{}
	for _, a := range node.Attributes {
		name := strings.ToLower(a.Name)
		if seen[name] {
			return fail(path, "el atributo %q está repetido", a.Name)
		}
		seen[name] = true
		if err := validateAttribute(path, tag, a); err != nil {
			return err
		}
	}
	return v.nodes(path+".children", node.Children, depth+1)
}

func validateText(path, value string) error {
	if len(value) > maxTextLength {
		return fail(path, "el texto es demasiado largo")
	}
	if !utf8.ValidString(value) || strings.ContainsRune(value, 0) {
		return fail(path, "el texto contiene caracteres inválidos")
	}
	return nil
}

func validateAttribute(path, tag string, a models.Attribute) error {
	name := strings.ToLower(a.Name)
	switch {
	case !attributeName.MatchString(a.Name):
		return fail(path, "nombre de atributo inválido: %q", a.Name)
	case strings.HasPrefix(name, "on"), name == "srcdoc", name == "ping":
		return fail(path, "el atributo %q no está permitido", a.Name)
	case name == "class":
		return fail(path, "las clases van en classes, no como atributo")
	case len(a.Value) > maxAttributeLength:
		return fail(path, "el atributo %q es demasiado largo", a.Name)
	case !utf8.ValidString(a.Value) || strings.ContainsRune(a.Value, 0):
		return fail(path, "el atributo %q contiene caracteres inválidos", a.Name)
	case tag == "iframe" && name == "src":
		if !isAllowedIframe(a.Value) {
			return fail(path, "solo se pueden incrustar mapas de Google y videos de YouTube o Vimeo")
		}
	case name == "srcset":
		for _, candidate := range strings.Split(a.Value, ",") {
			if !isSafeURL(candidate, false) {
				return fail(path, "dirección no permitida en srcset")
			}
		}
	case urlAttributes[name]:
		if !isSafeURL(a.Value, tag == "img" && name == "src") {
			return fail(path, "dirección no permitida en %s; usa https://, mailto:, tel:, / o #", a.Name)
		}
	}
	return nil
}

// isSafeURL admite direcciones relativas y los protocolos http, https, mailto y
// tel. Con allowImage admite también imágenes incrustadas (data:image/...).
func isSafeURL(raw string, allowImage bool) bool {
	// Los navegadores descartan espacios y caracteres de control, así que
	// "java\nscript:" funciona igual que "javascript:".
	compact := strings.ToLower(strings.Map(func(r rune) rune {
		if r <= ' ' || r == 0x7f {
			return -1
		}
		return r
	}, raw))
	end := strings.IndexAny(compact, ":/?#")
	if end < 0 || compact[end] != ':' {
		return true // sin protocolo: es relativa
	}
	switch compact[:end] {
	case "http", "https", "mailto", "tel":
		return true
	case "data":
		return allowImage && strings.HasPrefix(compact, "data:image/")
	}
	return false
}

func isAllowedIframe(raw string) bool {
	u, err := url.Parse(raw)
	if err != nil || u.Scheme != "https" || u.User != nil {
		return false
	}
	prefix, known := iframeSources[u.Host]
	// Sin "..", que permitiría salir de la ruta exigida.
	return known && strings.HasPrefix(u.Path, prefix) && !strings.Contains(u.Path, "..")
}
