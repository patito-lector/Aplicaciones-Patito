// Package pagesave decide qué se guarda cuando el editor envía una página.
//
// La regla central: nunca se guarda la página recibida. Se parte de la que ya
// está guardada y se le copian solo los cambios que el rol permite. Así, un
// campo que se agregue a Page en el futuro queda protegido por defecto.
//
// El paquete no escapa HTML: eso le corresponde a quien renderiza la página.
package pagesave

import (
	"fmt"
	"regexp"
	"slices"

	"atrevete/models"
)

// Role es el rol de quien guarda. Debe salir de la sesión, nunca de la petición.
type Role string

const (
	// RoleClient edita textos, fotos y enlaces.
	RoleClient Role = "client"
	// RoleAdmin edita además la estructura, los estilos y los datos de la página.
	RoleAdmin Role = "admin"
)

// Error explica por qué no se aceptó un cambio.
type Error struct {
	// Path es el lugar del problema, p. ej. "structure[0].children[2]".
	Path   string
	Reason string
}

func (e *Error) Error() string { return e.Path + ": " + e.Reason }

func fail(path, format string, args ...any) error {
	return &Error{Path: path, Reason: fmt.Sprintf(format, args...)}
}

const maxFieldLength = 2_000

var slugPattern = regexp.MustCompile(`^[a-z0-9]+(?:[-/][a-z0-9]+)*$`)

// Apply devuelve la página que hay que guardar, o un *Error si algún cambio no
// se permite. No modifica stored.
//
// Los campos que el editor no maneja (site, snippets, styles, theme_slug,
// local_styles, lang) conservan siempre el valor guardado, sin dar error.
func Apply(role Role, stored, incoming models.Page) (models.Page, error) {
	if incoming.SchemaVersion != stored.SchemaVersion {
		return models.Page{}, fail("schemaVersion", "la página guardada usa la versión %d y se recibió la %d",
			stored.SchemaVersion, incoming.SchemaVersion)
	}
	result := stored
	result.Title = incoming.Title
	result.Description = incoming.Description

	switch role {
	case RoleClient:
		structure, err := mergeContent("structure", stored.Specs.Structure, incoming.Specs.Structure)
		if err != nil {
			return models.Page{}, err
		}
		result.Specs.Structure = structure

	case RoleAdmin:
		if err := validateStructure(incoming.Specs.Structure); err != nil {
			return models.Page{}, err
		}
		if incoming.Slug != stored.Slug && incoming.Slug != "" && !slugPattern.MatchString(incoming.Slug) {
			return models.Page{}, fail("slug", "solo admite minúsculas sin tilde, números y guiones")
		}
		if !slices.Contains([]models.PageStatus{models.StatusPublished, models.StatusPrivate, models.StatusDraft}, incoming.Status) {
			return models.Page{}, fail("status", "estado desconocido: %q", incoming.Status)
		}
		result.Subtitle = incoming.Subtitle
		result.Keywords = incoming.Keywords
		result.Slug = incoming.Slug
		result.Status = incoming.Status
		result.Specs.Structure = incoming.Specs.Structure

	default:
		return models.Page{}, fail("role", "rol desconocido: %q", role)
	}

	for _, f := range []struct{ path, value string }{
		{"title", result.Title}, {"subtitle", result.Subtitle},
		{"description", result.Description}, {"keywords", result.Keywords}, {"slug", result.Slug},
	} {
		if len(f.value) > maxFieldLength {
			return models.Page{}, fail(f.path, "es demasiado largo")
		}
	}
	return result, nil
}

// isClientEditable es la misma regla que aplica el modo cliente del editor
// (src/lib/model/content.ts). Si cambia una, hay que cambiar la otra.
func isClientEditable(tag, attribute string) bool {
	switch tag {
	case "img":
		return attribute == "src" || attribute == "alt"
	case "a":
		return attribute == "href"
	}
	return false
}

// mergeContent recorre los dos árboles a la par y devuelve el guardado con los
// textos, fotos y enlaces del recibido. Falla ante cualquier otra diferencia.
//
// Compara por posición y no por id, porque las páginas guardadas pueden no
// tener ids y el editor los inventa al abrirlas. Solo valida lo que cambió: si
// una página antigua contiene algo que hoy no se admitiría, su dueño igual
// puede corregir un texto.
func mergeContent(path string, stored, incoming []models.Node) ([]models.Node, error) {
	if len(stored) != len(incoming) {
		return nil, fail(path, "no se pueden agregar ni quitar elementos")
	}
	result := slices.Clone(stored)
	for i := range stored {
		was, now, at := stored[i], incoming[i], fmt.Sprintf("%s[%d]", path, i)
		if was.Kind != now.Kind || was.Tag != now.Tag || (was.Id != "" && was.Id != now.Id) {
			return nil, fail(at, "no se pueden cambiar ni mover elementos")
		}
		if !slices.Equal(was.Classes, now.Classes) {
			return nil, fail(at, "no se pueden cambiar los estilos")
		}
		if was.Kind == models.TextKind {
			if was.Value != now.Value {
				if err := validateText(at, now.Value); err != nil {
					return nil, err
				}
				result[i].Value = now.Value
			}
			continue
		}
		attributes, err := mergeAttributes(at, was, now)
		if err != nil {
			return nil, err
		}
		children, err := mergeContent(at+".children", was.Children, now.Children)
		if err != nil {
			return nil, err
		}
		result[i].Attributes, result[i].Children = attributes, children
	}
	return result, nil
}

func mergeAttributes(path string, was, now models.Node) ([]models.Attribute, error) {
	locked := func(node models.Node) []models.Attribute {
		return slices.DeleteFunc(slices.Clone(node.Attributes), func(a models.Attribute) bool {
			return isClientEditable(was.Tag, a.Name)
		})
	}
	if !slices.Equal(locked(was), locked(now)) {
		return nil, fail(path, "solo se pueden cambiar la foto, su descripción y el enlace")
	}
	seen := map[string]bool{}
	for _, a := range now.Attributes {
		if !isClientEditable(was.Tag, a.Name) {
			continue
		}
		if seen[a.Name] {
			return nil, fail(path, "el atributo %q está repetido", a.Name)
		}
		seen[a.Name] = true
		if !slices.Contains(was.Attributes, a) {
			if err := validateAttribute(path, was.Tag, a); err != nil {
				return nil, err
			}
		}
	}
	return now.Attributes, nil
}
