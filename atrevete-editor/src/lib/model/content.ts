// Qué puede editar un cliente: textos, fotos y enlaces. Nunca la estructura ni
// los estilos. El servidor aplica esta misma regla al guardar:
// isClientEditable, en servidor/pagesave/save.go.
import type { Node } from './page';

const isText = (node: Node) => node.kind === 'text' && !!node.value?.trim();

/** Un "contenido" es un elemento con texto propio, una foto o un enlace. */
export const isContent = (node: Node) =>
  node.tag === 'img' || node.tag === 'a' || (node.children ?? []).some(isText);

const isDecorative = (node: Node) =>
  node.tag === 'svg' || !!node.attributes?.some((a) => a.name === 'aria-hidden' && a.value === 'true');

/** Contenidos de la página en orden, sin los decorativos ni los que van dentro de otro. */
export function listContents(nodes: Node[]): Node[] {
  return nodes.flatMap((node) => {
    if (node.kind === 'text' || isDecorative(node)) return [];
    return isContent(node) ? [node] : listContents(node.children ?? []);
  });
}

/**
 * Contenido al que pertenece un nodo: el más externo que lo contiene. Así, al
 * tocar una palabra destacada se edita el título completo.
 */
export function contentOf(nodes: Node[], id: string): Node | null {
  for (const node of nodes) {
    if (!contains(node, id)) continue;
    return isContent(node) ? node : contentOf(node.children ?? [], id);
  }
  return null;
}

/** Si el nodo es el del id o lo tiene dentro. */
export const contains = (node: Node, id: string): boolean =>
  node.id === id || (node.children ?? []).some((child) => contains(child, id));

export type Field =
  | { kind: 'text'; id: string }
  | { kind: 'attribute'; id: string; name: string; label: string };

/** Campos que se ofrecen al cliente para un contenido. */
export function fieldsOf(node: Node): Field[] {
  if (isText(node)) return [{ kind: 'text', id: node.id }];
  const attribute = (name: string, label: string): Field => ({ kind: 'attribute', id: node.id, name, label });
  if (node.tag === 'img') return [attribute('src', 'Foto (dirección web)'), attribute('alt', 'Descripción de la foto')];
  const inner = (node.children ?? []).flatMap(fieldsOf);
  return node.tag === 'a' ? [...inner, attribute('href', 'Enlace')] : inner;
}

const attributeOf = (node: Node, name: string) => node.attributes?.find((a) => a.name === name)?.value;

function plainText(node: Node): string {
  if (node.kind === 'text') return node.value ?? '';
  // Cada elemento interno se separa con un espacio; los íconos no aportan texto.
  return (node.children ?? []).map((child) => (child.kind === 'text' ? plainText(child) : ` ${plainText(child)} `)).join('');
}

/** Resumen para la lista de contenidos. */
export function summaryOf(node: Node): string {
  if (node.tag === 'img') return `Foto: ${attributeOf(node, 'alt') || 'sin descripción'}`;
  return plainText(node).replace(/\s+/g, ' ').trim() || attributeOf(node, 'aria-label') || 'Enlace';
}
