package pagesave

import (
	"encoding/json"
	"errors"
	"reflect"
	"strings"
	"testing"

	"atrevete/models"
)

const storedJSON = `{
  "schemaVersion": 1, "lang": "es", "title": "Heladería", "subtitle": "", "slug": "inicio", "status": "published",
  "theme_slug": "tema", "local_styles": ".x{}", "site": {"contactPhone": "123"},
  "specs": {
    "snippets": [{"name": "s", "code": "ok()"}], "styles": {"custom": ".y{}"},
    "structure": [{"kind": "element", "tag": "section", "classes": ["p-4"], "children": [
      {"kind": "element", "tag": "h1", "attributes": [{"name": "id", "value": "t"}], "children": [{"kind": "text", "value": "Hola"}]},
      {"kind": "element", "tag": "a", "attributes": [{"name": "href", "value": "#x"}, {"name": "target", "value": "_blank"}], "children": [{"kind": "text", "value": "Ver"}]},
      {"kind": "element", "tag": "img", "attributes": [{"name": "src", "value": "/a.webp"}]}
    ]}]
  }
}`

func page(t *testing.T) models.Page {
	t.Helper()
	var p models.Page
	if err := json.Unmarshal([]byte(storedJSON), &p); err != nil {
		t.Fatal(err)
	}
	return p
}

// child devuelve el elemento i de la sección: 0 = h1, 1 = a, 2 = img.
func child(p *models.Page, i int) *models.Node { return &p.Specs.Structure[0].Children[i] }

func TestClientCanEditContent(t *testing.T) {
	stored, incoming := page(t), page(t)
	incoming.Title = "Nuevo título"
	child(&incoming, 0).Children[0].Value = "Chao <b>"
	child(&incoming, 1).Attributes[0].Value = "https://ejemplo.cl"
	child(&incoming, 2).Attributes = []models.Attribute{{Name: "src", Value: "/b.webp"}, {Name: "alt", Value: "Cono"}}
	// El editor agrega ids a los nodos que no tenían.
	incoming.Specs.Structure[0].Id = "nuevo"

	got, err := Apply(RoleClient, stored, incoming)
	if err != nil {
		t.Fatal(err)
	}
	want := incoming
	want.Specs.Structure = append([]models.Node(nil), incoming.Specs.Structure...)
	want.Specs.Structure[0].Id = "" // se conserva lo guardado
	if !reflect.DeepEqual(got, want) {
		t.Errorf("resultado inesperado:\n%+v\n%+v", got, want)
	}
	if !reflect.DeepEqual(stored, page(t)) {
		t.Error("Apply modificó la página guardada")
	}
}

func TestClientCannotChangeAnythingElse(t *testing.T) {
	cases := map[string]func(*models.Page){
		"agregar elemento": func(p *models.Page) { p.Specs.Structure = append(p.Specs.Structure, *child(p, 0)) },
		"quitar elemento":  func(p *models.Page) { p.Specs.Structure = nil },
		"reordenar": func(p *models.Page) {
			c := p.Specs.Structure[0].Children
			c[0], c[1] = c[1], c[0]
		},
		"cambiar etiqueta":      func(p *models.Page) { child(p, 0).Tag = "script" },
		"cambiar clases":        func(p *models.Page) { p.Specs.Structure[0].Classes = []string{"hidden"} },
		"cambiar otro atributo": func(p *models.Page) { child(p, 0).Attributes[0].Value = "z" },
		"agregar evento": func(p *models.Page) {
			child(p, 2).Attributes = append(child(p, 2).Attributes, models.Attribute{Name: "onerror", Value: "x()"})
		},
		"href fuera de un enlace": func(p *models.Page) {
			child(p, 0).Attributes = append(child(p, 0).Attributes, models.Attribute{Name: "href", Value: "/"})
		},
		"enlace javascript": func(p *models.Page) { child(p, 1).Attributes[0].Value = "javascript:alert(1)" },
		"enlace repetido": func(p *models.Page) {
			child(p, 1).Attributes = append(child(p, 1).Attributes, models.Attribute{Name: "href", Value: "/"})
		},
		"hijos en un texto": func(p *models.Page) { child(p, 0).Children[0].Kind = models.ElementKind },
		"texto enorme":      func(p *models.Page) { child(p, 0).Children[0].Value = strings.Repeat("a", maxTextLength+1) },
		"otra versión":      func(p *models.Page) { p.SchemaVersion = 2 },
	}
	for name, change := range cases {
		t.Run(name, func(t *testing.T) {
			incoming := page(t)
			change(&incoming)
			_, err := Apply(RoleClient, page(t), incoming)
			var e *Error
			if !errors.As(err, &e) {
				t.Errorf("debía rechazarse, se obtuvo %v", err)
			}
		})
	}
}

func TestClientTextNodeCannotSmuggleFields(t *testing.T) {
	incoming := page(t)
	text := &child(&incoming, 0).Children[0]
	text.Children = []models.Node{{Kind: models.ElementKind, Tag: "script"}}
	text.Attributes = []models.Attribute{{Name: "onclick", Value: "x"}}
	got, err := Apply(RoleClient, page(t), incoming)
	if err != nil || !reflect.DeepEqual(got, page(t)) {
		t.Errorf("lo sobrante debía descartarse: %v %+v", err, got)
	}
}

func TestProtectedFieldsKeepStoredValue(t *testing.T) {
	incoming := page(t)
	incoming.Site.ContactPhone = "999"
	incoming.Specs.Snippets = []models.Snippet{{Name: "s", Code: "robar()"}}
	incoming.Specs.Styles.Custom = "</style><script>"
	incoming.LocalStyles, incoming.ThemeSlug = "x", "x"
	for _, role := range []Role{RoleClient, RoleAdmin} {
		got, err := Apply(role, page(t), incoming)
		if err != nil || !reflect.DeepEqual(got, page(t)) {
			t.Errorf("%s: %v %+v", role, err, got)
		}
	}
	// El cliente tampoco publica ni cambia la dirección.
	incoming.Status, incoming.Slug = models.StatusDraft, "otra"
	if got, err := Apply(RoleClient, page(t), incoming); err != nil || got.Status != models.StatusPublished || got.Slug != "inicio" {
		t.Errorf("cliente: %v %v %v", err, got.Status, got.Slug)
	}
}

func TestClientCanSaveLegacyPage(t *testing.T) {
	stored, incoming := page(t), page(t)
	for _, p := range []*models.Page{&stored, &incoming} {
		child(p, 1).Attributes[0].Value = "ftp://antiguo"
		p.Specs.Structure[0].Tag = "marquee"
	}
	child(&incoming, 0).Children[0].Value = "Nuevo"
	if _, err := Apply(RoleClient, stored, incoming); err != nil {
		t.Error(err)
	}
}

func TestAdminCanRebuildPage(t *testing.T) {
	incoming := page(t)
	incoming.Slug, incoming.Status = "sobre-nosotros", models.StatusDraft
	incoming.Specs.Structure = []models.Node{{Id: "a", Kind: models.ElementKind, Tag: "div", Classes: []string{"md:[&>p]:p-2"}}}
	got, err := Apply(RoleAdmin, page(t), incoming)
	if err != nil || !reflect.DeepEqual(got, incoming) {
		t.Errorf("%v %+v", err, got)
	}
}

func TestAdminStructureRules(t *testing.T) {
	el := func(tag string, attributes ...string) models.Node {
		n := models.Node{Kind: models.ElementKind, Tag: tag}
		for i := 0; i < len(attributes); i += 2 {
			n.Attributes = append(n.Attributes, models.Attribute{Name: attributes[i], Value: attributes[i+1]})
		}
		return n
	}
	with := func(n models.Node, children ...models.Node) models.Node { n.Children = children; return n }
	deep := el("div")
	for range maxDepth {
		deep = with(el("div"), deep)
	}
	text := models.Node{Kind: models.TextKind, Value: "x"}

	accepted := map[string]models.Node{
		"svg":                     with(el("svg", "viewBox", "0 0 1 1"), el("linearGradient"), el("path", "d", "M0 0")),
		"mapa":                    el("iframe", "src", "https://www.google.com/maps?q=x&output=embed"),
		"youtube":                 el("iframe", "src", "https://www.youtube.com/embed/abc"),
		"imagen data":             el("img", "src", "data:image/png;base64,AAAA"),
		"relativa con dos puntos": el("a", "href", "/a:b"),
		"teléfono":                el("a", "href", "tel:+56200000000"),
		"vacía":                   el("a", "href", ""),
		"variables de css":        el("div", "style", "--d:0.1s"),
	}
	for name, node := range accepted {
		if err := validateStructure([]models.Node{node}); err != nil {
			t.Errorf("%s: %v", name, err)
		}
	}

	rejected := map[string]models.Node{
		"script":               el("script"),
		"SCRIPT":               el("SCRIPT"),
		"style":                el("style"),
		"animate de svg":       with(el("svg"), el("animate")),
		"etiqueta rara":        el("div onclick=x"),
		"sin tipo":             {Tag: "div"},
		"onclick":              el("div", "onclick", "x"),
		"OnClick":              el("div", "OnClick", "x"),
		"nombre con espacio":   el("div", "a onclick", "x"),
		"class":                el("div", "class", "x"),
		"atributo repetido":    el("a", "href", "/", "HREF", "/"),
		"javascript":           el("a", "href", "javascript:alert(1)"),
		"javascript partido":   el("a", "href", "\x01 Java\n\tScript:alert(1)"),
		"xlink":                with(el("svg"), el("a", "xlink:href", "javascript:x")),
		"vbscript":             el("a", "href", "vbscript:x"),
		"data en enlace":       el("a", "href", "data:text/html,x"),
		"data html en imagen":  el("img", "src", "data:text/html,x"),
		"formaction":           el("button", "formaction", "javascript:x"),
		"srcset":               el("img", "srcset", "/a.png 1x, javascript:x 2x"),
		"srcdoc":               el("iframe", "srcdoc", "<script>"),
		"iframe ajeno":         el("iframe", "src", "https://malo.example/maps"),
		"iframe engañoso":      el("iframe", "src", "https://www.google.com@malo.example/maps"),
		"iframe fuera de maps": el("iframe", "src", "https://www.google.com/maps/../url?q=x"),
		"iframe http":          el("iframe", "src", "http://www.google.com/maps"),
		"hijos en img":         with(el("img"), text),
		"texto con etiqueta":   {Kind: models.TextKind, Tag: "b"},
		"value en elemento":    {Kind: models.ElementKind, Tag: "p", Value: "x"},
		"clase con espacio":    {Kind: models.ElementKind, Tag: "p", Classes: []string{"a b"}},
		"ids repetidos":        with(models.Node{Id: "a", Kind: models.ElementKind, Tag: "p"}, models.Node{Id: "a", Kind: models.TextKind}),
		"demasiado profundo":   deep,
		"demasiados nodos":     with(el("div"), make([]models.Node, maxNodes)...),
	}
	for name, node := range rejected {
		if name == "demasiados nodos" {
			for i := range node.Children {
				node.Children[i] = text
			}
		}
		if err := validateStructure([]models.Node{node}); err == nil {
			t.Errorf("%s: debía rechazarse", name)
		}
	}
}

func TestPageFieldRules(t *testing.T) {
	for name, change := range map[string]func(*models.Page){
		"slug":   func(p *models.Page) { p.Slug = "../admin" },
		"estado": func(p *models.Page) { p.Status = "otro" },
		"título": func(p *models.Page) { p.Title = strings.Repeat("a", maxFieldLength+1) },
	} {
		incoming := page(t)
		change(&incoming)
		if _, err := Apply(RoleAdmin, page(t), incoming); err == nil {
			t.Errorf("%s: debía rechazarse", name)
		}
	}
	if _, err := Apply("", page(t), page(t)); err == nil {
		t.Error("un rol vacío debía rechazarse")
	}
}
