// Nombres para mostrar en lugar de las etiquetas HTML.
import type { Node } from './page';

const NAMES: Record<string, string> = {
  p: 'Párrafo', img: 'Foto', a: 'Enlace', button: 'Botón', section: 'Sección', header: 'Encabezado', footer: 'Pie de página',
  nav: 'Menú', main: 'Contenido', article: 'Tarjeta', ul: 'Lista', ol: 'Lista', li: 'Ítem', svg: 'Ícono', iframe: 'Incrustado',
  form: 'Formulario', figure: 'Figura', figcaption: 'Leyenda', video: 'Video', address: 'Dirección', blockquote: 'Cita',
  div: 'Caja', span: 'Texto', em: 'Texto', strong: 'Texto', dt: 'Texto', dd: 'Texto', br: 'Salto de línea', hr: 'Línea',
};

export function nameOf(node: Node): string {
  const tag = node.tag ?? '';
  return /^h[1-6]$/.test(tag) ? 'Título' : (NAMES[tag] ?? tag);
}
