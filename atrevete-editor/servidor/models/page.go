// Package models es una copia de los structs del proyecto, para que este módulo
// compile solo. Al integrarlo, borra esta carpeta e importa tu propio paquete.
package models

import "strings"

type PageStatus string

const (
	StatusPublished PageStatus = "published"
	StatusPrivate   PageStatus = "private"
	StatusDraft     PageStatus = "draft"
)

// Chrome es un tipo propio del proyecto que no estaba en las especificaciones.
// Nunca viaja en el JSON.
type Chrome struct{}

type Page struct {
	SchemaVersion int          `json:"schemaVersion"`
	Lang          string       `json:"lang"`
	Title         string       `json:"title"`
	Subtitle      string       `json:"subtitle"`
	Description   string       `json:"description,omitempty"`
	Slug          string       `json:"slug,omitempty"`
	Keywords      string       `json:"keywords,omitempty"`
	Status        PageStatus   `json:"status"`
	Specs         Specs        `json:"specs"`
	Site          SiteIdentity `json:"site,omitempty"`
	// Chrome is render-time page chrome (header nav, CTA, breadcrumbs); it is
	// populated by the handlers, never stored in the page record.
	Chrome Chrome `json:"-"`
	// ThemeSlug is the slug of the theme the page links (empty when the
	// page falls back to the global theme); the renderer emits it as the
	// data-theme attribute.
	ThemeSlug   string `json:"theme_slug,omitempty"`
	LocalStyles string `json:"local_styles,omitempty"`
}

// SiteIdentity carries the site-wide identity (logo, favicon, fonts and
// contact information) read from the settings collection, so the public
// template can render it without any file served from the filesystem.
type SiteIdentity struct {
	Title       string   `json:"siteTitle,omitempty"`
	Description string   `json:"siteDescription,omitempty"`
	LogoURL     string   `json:"logoUrl,omitempty"`
	LogoAlt     string   `json:"logoAlt,omitempty"`
	FaviconURL  string   `json:"faviconUrl,omitempty"`
	FontSources []string `json:"fontSources,omitempty"`
	// PreconnectGoogleFonts reports whether any font source references the
	// Google Fonts stylesheet origin, so the page should carry preconnect
	// hints to it and to the origin that serves the font files.
	PreconnectGoogleFonts bool   `json:"preconnectGoogleFonts,omitempty"`
	ContactEmail          string `json:"contactEmail,omitempty"`
	ContactPhone          string `json:"contactPhone,omitempty"`
	ContactAddress        string `json:"contactAddress,omitempty"`
	ContactWhatsApp       string `json:"contactWhatsApp,omitempty"`
}

// HasContact reports whether any contact channel is configured.
func (s SiteIdentity) HasContact() bool {
	return s.ContactEmail != "" || s.ContactPhone != "" || s.ContactAddress != "" || s.ContactWhatsApp != ""
}

// WhatsAppLink returns the wa.me click-to-chat URL for the configured
// WhatsApp number (digits only), or an empty string when none is set.
func (s SiteIdentity) WhatsAppLink() string {
	if s.ContactWhatsApp == "" {
		return ""
	}
	var digits strings.Builder
	for _, r := range s.ContactWhatsApp {
		if r >= '0' && r <= '9' {
			digits.WriteRune(r)
		}
	}
	if digits.Len() == 0 {
		return ""
	}
	return "https://wa.me/" + digits.String()
}

type Specs struct {
	Structure []Node    `json:"structure"`
	Snippets  []Snippet `json:"snippets,omitempty"`
	Styles    Styles    `json:"styles"`
}

type Kind string

const (
	ElementKind Kind = "element"
	TextKind    Kind = "text"
)

type Node struct {
	Id string `json:"id,omitempty"`
	// Can either be "text" or "element"
	Kind Kind `json:"kind"`
	// Only available for "text" nodes
	Value string `json:"value,omitempty"`
	// Only available for "element" nodes
	Tag        string      `json:"tag,omitempty"`
	Attributes []Attribute `json:"attributes,omitempty"`
	// CSS classes
	Classes []string `json:"classes,omitempty"`
	// Children nodes, only available for "element" nodes
	Children []Node `json:"children,omitempty"`
}

type Attribute struct {
	Name  string `json:"name"`
	Value string `json:"value"`
}

// SnippetType distinguishes how a snippet is rendered. The empty value is
// the legacy inline script: emitted as-is inside a <script> element.
type SnippetType string

const (
	SnippetInline   SnippetType = ""
	SnippetBehavior SnippetType = "behavior"
)

type Snippet struct {
	Name        string      `json:"name"`
	Description string      `json:"Description,omitempty"`
	Type        SnippetType `json:"type,omitempty"`
	Code        string      `json:"code"`
}

type Styles struct {
	TailwindCSS []string `json:"tailwindcss,omitempty"`
	Custom      string   `json:"custom,omitempty"`
}
