# Editor de sitios · Atrévete

Base estructural de un editor por bloques (al estilo de Elementor) en Svelte 5 y
Tailwind CSS v4. Lee y escribe el mismo JSON que los structs de Go (`package models`).

```bash
npm install
npm run dev      # desarrollo
npm run check    # tipos
npm test         # pruebas del árbol y de seguridad
npm run build    # genera dist/, archivos estáticos que puede servir Go
```

## La idea

```
JSON de Go ──▶ editor.page ──▶ vista previa (iframe)
                   ▲
                   └── editor.change() ◀── bloques, estructura e inspector
```

La página es un árbol de `Node`. Ese árbol es la única fuente de verdad: los
paneles lo modifican y Svelte redibuja solo lo que cambió. Nunca se edita el HTML
del iframe directamente ni se lee la página desde él.

## Dónde está cada cosa

| Archivo (`src/lib/…`) | Qué hace |
| --- | --- |
| `model/page.ts` | Tipos equivalentes a los structs de Go |
| `model/tree.ts` | Insertar, mover, duplicar y eliminar nodos |
| `model/safety.ts` | Etiquetas y atributos permitidos en la vista previa |
| `model/importHtml.ts` | Convierte HTML pegado en nodos |
| `blocks/blocks.ts` | Catálogo de bloques |
| `blocks/styleControls.ts` | Controles visuales de estilo |
| `editor/editor.svelte.ts` | Estado, selección, deshacer/rehacer, guardar |
| `editor/api.ts` | Conexión con el servidor (hoy, `localStorage`) |
| `components/Canvas.svelte` | Iframe de la vista previa |
| `components/NodeView.svelte` | Dibuja un nodo y sus hijos |
| `components/NodeInspector.svelte` | Edita contenido, atributos y estilos |

## Recetas

**Añadir un bloque**: una entrada en `blocks.ts`.

```ts
{ label: 'Cita', create: () => element('blockquote', 'border-l-4 pl-4 italic', [text('…')]) },
```

**Añadir un control de estilo**: una entrada en `styleControls.ts`. Sus opciones son
clases excluyentes entre sí.

**Modificar algo desde un componente nuevo**: siempre con `updateNode` o `change`; así
queda en el historial. El último parámetro, opcional, agrupa el tecleo seguido.

```ts
editor.updateNode(node.id, (n) => { n.classes = ['p-4']; });
```

**Conectar con Go**: reemplazar las dos funciones de `api.ts`. Las rutas son un ejemplo:

```ts
export async function loadPage() {
  const res = await fetch(`/api/pages/${id}`);
  if (!res.ok) throw new Error(res.statusText);
  return normalizePage(await res.json());
}

export async function savePage(page: Page) {
  const res = await fetch(`/api/pages/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(page),
  });
  if (!res.ok) throw new Error(res.statusText);
}
```

**Traer una plantilla de Lovable**: Lovable genera componentes de React, que no se pueden
cargar tal cual. Se copia el HTML ya renderizado (en el inspector del navegador, *Copy
outerHTML* de cada sección) y se pega en «Pegar HTML de una plantilla». Se conservan
estructura, textos, atributos y clases. No pasan el JavaScript (menús, carruseles,
formularios) ni los colores y fuentes del tema, que hay que definir aparte.

## Tailwind

- **En el editor**, `@tailwindcss/browser` genera dentro del iframe el CSS de cualquier
  clase apenas aparece. Por eso la vista previa es instantánea.
- **En el sitio público** no conviene usarlo: hay que compilar el CSS en el servidor con
  la CLI de Tailwind v4, a partir de las clases del árbol, al guardar o publicar.
- **El tema** (`@theme`, `@custom-variant`, etc.) debe agregarse al
  `<style type="text/tailwindcss">` de `Canvas.svelte`, y ser el mismo en ambos lados.

## Qué debe hacer el servidor

1. **Verificar el dueño** de la página en cada lectura y escritura.
2. **Validar el árbol al guardar.** `safety.ts` solo protege la vista previa. Go tiene que
   rechazar por su cuenta `<script>`, atributos `on*`, `srcdoc` y URLs `javascript:`, y
   escapar textos y atributos al renderizar.
3. **Decidir quién edita** `snippets` (es JavaScript) y el CSS propio. El editor los
   conserva sin mostrarlos; el servidor debe ignorar los cambios que envíe un cliente.
4. **Ignorar `site` al guardar**: sale de los ajustes del sitio, no de la página.

## Preguntas abiertas sobre los structs

- **`Styles.TailwindCSS []string`**: ¿son clases usadas, líneas de `@theme` u otra cosa?
  El editor lo conserva, pero no lo aplica.
- **`ThemeSlug`**: el editor pone `data-theme` en el iframe, pero falta de dónde se carga
  el CSS del tema.
- **`Snippet.Description`** usa la etiqueta `"Description"`, con mayúscula, a diferencia
  del resto. ¿Es intencional? El tipo de TypeScript la respeta.
- **`Site … omitempty`**: en un struct, `omitempty` no tiene efecto y `site` se envía
  siempre. Para omitirlo está `omitzero` (Go 1.24 o posterior) o un puntero.

## Qué falta, en orden sugerido

1. Conectar `api.ts` con Go, con validación en el servidor.
2. Cargar el tema dentro del iframe.
3. Subir imágenes (hoy se escribe la URL en `src`).
4. Arrastrar y soltar bloques. `tree.ts` ya separa la lógica; falta una operación
   «mover a otro padre».
5. Marcar partes bloqueadas de una plantilla, para que el cliente edite el contenido sin
   romper el diseño. Requiere acordar un campo nuevo en `Node`.
6. Estilos por tamaño de pantalla en los controles (hoy, `md:` y `lg:` se escriben a mano).
