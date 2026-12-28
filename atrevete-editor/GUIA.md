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
| `editor/preview.ts` | Documento del iframe, compartido por el editor y la miniatura |
| `app/api.ts` | Único contacto con el servidor (hoy, datos de prueba y `localStorage`) |
| `app/router.svelte.ts` | Direcciones de la app y aviso de cambios sin guardar |
| `app/demo.ts` | Clientes y sitios inventados, para probar sin servidor |
| `screens/` | Ingreso, sitios (cliente y equipo) y editor |
| `components/Canvas.svelte` | Iframe de la vista previa |
| `components/NodeView.svelte` | Dibuja un nodo y sus hijos |
| `components/NodeInspector.svelte` | Edita contenido, atributos y estilos |

## Aspecto

La marca está en `src/app.css`: negro, blanco y naranja (`--color-brand`), con Unbounded en
títulos y Manrope en el resto. Tres reglas para que siga pareciendo Atrévete:

- El naranja se usa solo en lo seleccionado, en Guardar y en el campo activo. Sobre naranja va
  texto negro; el texto naranja sobre blanco no se lee bien.
- Los grises son blanco o negro con transparencia (`text-white/60`), nunca un color nuevo.
- El logo de `src/assets/` es el original. No se redibuja ni se cambia de color.

En pantallas de menos de 64rem los paneles se abren de a uno sobre la página (`screens/EditorScreen.svelte`).

## Pantallas

| Dirección | Qué muestra |
| --- | --- |
| `#/` | El ingreso si no hay sesión; si la hay, los sitios |
| `#/editar/<id>` | El editor. Un cliente entra siempre en modo cliente |
| `#/editar/<id>/cliente` | El equipo ve lo mismo que vería el cliente |

El ingreso está pensado con un enlace por correo, sin contraseñas. Hoy **no envía nada**: con
`isDemo = true` en `app/api.ts` aparecen dos accesos de prueba. Lo que necesita del servidor:

- Pedir el enlace: responder igual exista o no la cuenta, para no revelar quién es cliente.
- El enlace: de un solo uso y con vencimiento corto (por ejemplo, 15 minutos).
- La sesión: en una cookie `HttpOnly`, `Secure` y `SameSite=Lax`.
- Listar sitios, abrir y guardar: comprobar cada vez que la página sea de quien la pide.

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

**Conectar con Go**: reemplazar el contenido de las funciones de `app/api.ts`. Las rutas son un ejemplo:

```ts
export async function loadPage(id: string) {
  const res = await fetch(`/api/pages/${id}`);
  if (!res.ok) throw new Error(res.statusText);
  return normalizePage(await res.json());
}

export async function savePage(id: string, page: Page) {
  const res = await fetch(`/api/pages/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(page),
  });
  if (!res.ok) throw new Error(await res.text()); // explica qué se rechazó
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

Para que aparezca entre los sitios de prueba, se agrega a `public/plantillas/sitios.json`: una
lista de `Site` (`app/types.ts`) donde el `id` de la página es `<nombre>`. La carpeta está en `.gitignore` porque es contenido de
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

En modo cliente solo se editan textos, fotos y enlaces. No aparecen
bloques, estructura, estilos ni atributos, y el estado bloquea insertar, mover, duplicar y
eliminar. La regla está en `model/content.ts`.

Esto ordena la interfaz, pero **no protege los datos**: cualquiera puede modificar la app en su navegador o
llamar a la API. La protección real es `pagesave`, en el servidor. Si cambia la regla, hay que
actualizar los dos lados: `content.ts` e `isClientEditable` en `servidor/pagesave/save.go`.

## Tailwind

- **En el editor**, `@tailwindcss/browser` genera dentro del iframe el CSS de cualquier
  clase apenas aparece. Por eso la vista previa es instantánea.
- **En el sitio público** no conviene usarlo: hay que compilar el CSS en el servidor con
  la CLI de Tailwind v4, a partir de las clases del árbol, al guardar o publicar.
- **El tema** (`@theme`, `@utility`, variables) se carga con `loadTheme()` según `theme_slug`.
  El servidor debe compilar con ese mismo archivo.

## Guardar en Go: `servidor/pagesave`

```go
page, err := pagesave.Apply(role, stored, incoming)
```

Recibe la página guardada y la que envió el editor, y devuelve la que hay que guardar. Nunca
guarda lo recibido tal cual: parte de lo guardado y copia solo lo que el rol permite.

| | Cliente | Administrador |
| --- | --- | --- |
| Textos, `src` y `alt` de fotos, `href` de enlaces | sí | sí |
| Título y descripción | sí | sí |
| Subtítulo, palabras clave, slug y estado | se ignora | sí |
| Estructura, clases y otros atributos | error | sí, validados |
| `site`, `snippets`, `styles`, `theme_slug`, `local_styles`, `lang` | se ignora | se ignora |

Lo que un administrador guarda se valida contra listas de etiquetas, protocolos y sitios
incrustables permitidos, al comienzo de `validate.go`. Ahí se agrega, por ejemplo, otro sitio
para `<iframe>`.

**Para integrarlo**: copiar `pagesave/` al proyecto, borrar `servidor/models/` (es una copia de
los structs para que esto compile solo) y corregir el `import`. El handler completo está en
`example_test.go`. Las pruebas se corren con `cd servidor && go test ./...`.

**Lo que sigue siendo del proyecto:**

1. Tomar el rol de la sesión y **confirmar que la página es de ese usuario**, al leer y al guardar.
2. Proteger la ruta contra CSRF si la sesión usa cookies.
3. **Escapar textos y atributos al renderizar.** `pagesave` no escapa: un texto puede contener
   `<b>` y debe verse como texto.
4. Si dos personas editan a la vez, gana la última. Para evitarlo hace falta un número de
   revisión en `Page`.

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

1. Ingreso y sesiones en el servidor, integrar `pagesave` y conectar `app/api.ts`.
2. Servir desde Go los temas y las plantillas.
3. Subir imágenes (hoy se escribe la URL en `src`).
4. Arrastrar y soltar bloques. `tree.ts` ya separa la lógica; falta una operación
   «mover a otro padre».
5. Estilos por tamaño de pantalla en los controles (hoy, `md:` y `lg:` se escriben a mano).
