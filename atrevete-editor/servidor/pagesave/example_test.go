package pagesave_test

import (
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"

	"atrevete/models"
	"atrevete/pagesave"
)

// Estos tres son del proyecto: aquí solo hacen de relleno.
var saved = models.Page{SchemaVersion: 1, Title: "Antes", Status: models.StatusDraft}

// roleFor debe mirar la sesión y confirmar que la página es de ese usuario.
func roleFor(r *http.Request, pageID string) (pagesave.Role, bool) { return pagesave.RoleClient, true }
func findPage(id string) (models.Page, error)                      { return saved, nil }
func storePage(id string, page models.Page) error                  { saved = page; return nil }

func savePage(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	role, allowed := roleFor(r, id)
	if !allowed {
		http.Error(w, "página no encontrada", http.StatusNotFound)
		return
	}
	var incoming models.Page
	if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, 5<<20)).Decode(&incoming); err != nil {
		http.Error(w, "JSON inválido", http.StatusBadRequest)
		return
	}
	stored, err := findPage(id)
	if err != nil {
		http.Error(w, "error interno", http.StatusInternalServerError)
		return
	}
	page, err := pagesave.Apply(role, stored, incoming)
	var rejected *pagesave.Error
	if errors.As(err, &rejected) {
		http.Error(w, rejected.Error(), http.StatusUnprocessableEntity)
		return
	}
	if err != nil || storePage(id, page) != nil {
		http.Error(w, "error interno", http.StatusInternalServerError)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

// Handler completo para PUT /api/pages/{id}.
func Example() {
	mux := http.NewServeMux()
	mux.HandleFunc("PUT /api/pages/{id}", savePage)

	put := func(body string) {
		w := httptest.NewRecorder()
		mux.ServeHTTP(w, httptest.NewRequest("PUT", "/api/pages/1", strings.NewReader(body)))
		fmt.Println(strings.TrimSpace(fmt.Sprint(w.Code, " ", w.Body)))
	}
	put(`{"schemaVersion": 1, "title": "Después", "specs": {"structure": []}}`)
	put(`{"schemaVersion": 1, "title": "x", "specs": {"structure": [{"kind": "element", "tag": "script"}]}}`)
	fmt.Println(saved.Title)
	// Output:
	// 204
	// 422 structure: no se pueden agregar ni quitar elementos
	// Después
}
