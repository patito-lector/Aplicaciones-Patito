// Página de ejemplo con la misma forma que envía Go (los nodos no traen id).
export const demoPage = JSON.parse(`{
  "schemaVersion": 1,
  "lang": "es",
  "title": "Página de ejemplo",
  "subtitle": "",
  "slug": "ejemplo",
  "status": "draft",
  "specs": {
    "structure": [
      {
        "kind": "element", "tag": "section", "classes": ["px-6", "py-16", "bg-stone-100", "text-center"],
        "children": [
          { "kind": "element", "tag": "h1", "classes": ["text-5xl", "font-bold"],
            "children": [{ "kind": "text", "value": "Tu negocio, en línea" }] },
          { "kind": "element", "tag": "p", "classes": ["mt-4", "text-xl", "text-stone-500"],
            "children": [{ "kind": "text", "value": "Haz clic en cualquier texto para editarlo." }] }
        ]
      }
    ],
    "styles": {}
  }
}`);
