// Convierte HTML en nodos. Es el puente para traer plantillas existentes:
// se copia el HTML ya renderizado de la plantilla y se pega en el editor.
import { newId, type Node as PageNode } from './page';
import { isSafeAttribute, isSafeTag } from './safety';

function convert(source: ChildNode): PageNode[] {
  if (source instanceof Text) {
    const value = source.data.replace(/\s+/g, ' ');
    // El espacio entre dos etiquetas en línea importa; el salto de línea entre bloques, no.
    const isIndentation = !value.trim() && source.data.includes('\n');
    return !value || isIndentation ? [] : [{ id: newId(), kind: 'text', value }];
  }
  if (!(source instanceof Element) || !isSafeTag(source.localName)) return [];
  return [
    {
      id: newId(),
      kind: 'element',
      tag: source.localName,
      attributes: [...source.attributes].map(({ name, value }) => ({ name, value })).filter(isSafeAttribute),
      classes: [...source.classList],
      children: [...source.childNodes].flatMap(convert),
    },
  ];
}

export function importHtml(html: string): PageNode[] {
  const { body } = new DOMParser().parseFromString(html, 'text/html');
  return [...body.childNodes].flatMap(convert);
}
