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
| `model/content.ts` | Qué puede editar un cliente |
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

## Traer una plantilla de Lovable

Lovable genera React, que no se carga tal cual. Cada plantilla se convierte una vez y queda
en una carpeta (en Go serán registros de página y de tema):

```
public/plantillas/<nombre>/page.json   la página, con la forma del struct Page
public/plantillas/<nombre>/theme.css   el tema (theme_slug)
public/plantillas/<nombre>/img/        las imágenes
```

Se abre con `/?plantilla=<nombre>`. La carpeta está en `.gitignore` porque es contenido de
clientes.

1. **HTML → nodos.** Se renderiza la página de React a HTML (`renderToStaticMarkup`, o *Copy
   outerHTML* en el navegador) y se pasa por `importHtml()`, o se pega en «Pegar HTML de una
   plantilla».
2. **Tema.** Es el `src/styles.css` del proyecto sin las líneas `@import` ni `@source`. Si la
   plantilla usa clases de `tw-animate-css`, hay que incluir también ese CSS.
3. **Fuentes.** La URL de Google Fonts de `__root.tsx` va en `site.fontSources`.
4. **Imágenes.** Se copian y se ajustan los `src`.

Qué revisar en cada plantilla:

- **Textos animados palabra por palabra**: quedan partidos en muchos elementos y son incómodos
  de editar. Conviene reemplazarlos por un título normal antes de convertir.
- **Contenido oculto hasta que corre JavaScript** (apariciones al hacer scroll, `opacity: 0`):
  en el editor debe verse, o quedará inaccesible con el ratón. Se edita desde «Estructura».
- **Datos repetidos** (teléfono, dirección, menú): en React salen de un solo archivo; al
  convertir quedan copiados en cada lugar. Los de contacto deberían venir de `SiteIdentity`.
- **JavaScript**: no se convierte. Va aparte, como `Snippet` de tipo `behavior`.

## Modo cliente

Con `&modo=cliente` en la dirección solo se editan textos, fotos y enlaces. No aparecen
bloques, estructura, estilos ni atributos, y el estado bloquea insertar, mover, duplicar y
eliminar. La regla está en `model/content.ts`.

Esto ordena la interfaz, pero **no protege los datos**: cualquiera puede quitar el parámetro o
llamar a la API. Al guardar, Go debe tomar el rol de la sesión, comparar el árbol recibido con
el guardado y aceptar de un cliente solo diferencias en:

- `value` de los nodos `text`;
- `src` y `alt` de `<img>`, y `href` de `<a>`;
- `title` y `description` de la página.

## Tailwind

- **En el editor**, `@tailwindcss/browser` genera dentro del iframe el CSS de cualquier
  clase apenas aparece. Por eso la vista previa es instantánea.
- **En el sitio público** no conviene usarlo: hay que compilar el CSS en el servidor con
  la CLI de Tailwind v4, a partir de las clases del árbol, al guardar o publicar.
- **El tema** (`@theme`, `@utility`, variables) se carga con `loadTheme()` según `theme_slug`.
  El servidor debe compilar con ese mismo archivo.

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
- **`ThemeSlug`**: ¿desde qué ruta se obtiene el CSS del tema? Hoy `loadTheme()` lo lee de
  `public/plantillas/`.
- **`Snippet.Description`** usa la etiqueta `"Description"`, con mayúscula, a diferencia
  del resto. ¿Es intencional? El tipo de TypeScript la respeta.
- **`Site … omitempty`**: en un struct, `omitempty` no tiene efecto y `site` se envía
  siempre. Para omitirlo está `omitzero` (Go 1.24 o posterior) o un puntero.

## Qué falta, en orden sugerido

1. Conectar `api.ts` con Go, con validación en el servidor.
2. Servir desde Go los temas y las plantillas.
3. Subir imágenes (hoy se escribe la URL en `src`).
4. Arrastrar y soltar bloques. `tree.ts` ya separa la lógica; falta una operación
   «mover a otro padre».
5. Aplicar en Go la regla del modo cliente, con el rol tomado de la sesión.
6. Estilos por tamaño de pantalla en los controles (hoy, `md:` y `lg:` se escriben a mano).
