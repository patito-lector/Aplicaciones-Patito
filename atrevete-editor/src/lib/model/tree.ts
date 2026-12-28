// Operaciones sobre el árbol de nodos. Modifican el arreglo recibido.
// No dependen de Svelte ni del DOM, así que se prueban solas (tree.test.ts).
import { newId, type Node } from './page';

export interface Location {
  node: Node;
  siblings: Node[];
  index: number;
}

const VOID_TAGS = new Set(['img', 'br', 'hr', 'input', 'source', 'track', 'wbr', 'area', 'col']);
const CONTAINER_TAGS = new Set([
  'section', 'div', 'main', 'header', 'footer', 'article', 'aside', 'nav', 'form', 'ul', 'ol', 'li', 'figure',
]);

/** Elementos que no pueden tener hijos, como <img>. */
export const isVoid = (node: Node) => VOID_TAGS.has(node.tag ?? '');
/** Elementos dentro de los que se insertan bloques. */
export const isContainer = (node: Node) => CONTAINER_TAGS.has(node.tag ?? '');

export function locate(nodes: Node[], id: string): Location | null {
  for (const [index, node] of nodes.entries()) {
    if (node.id === id) return { node, siblings: nodes, index };
    const found = node.children && locate(node.children, id);
    if (found) return found;
  }
  return null;
}

/**
 * Inserta según lo seleccionado: dentro si es un contenedor, a continuación si
 * no lo es, y al final de la página si no hay nada seleccionado.
 */
export function insert(nodes: Node[], node: Node, targetId: string | null): void {
  const target = targetId ? locate(nodes, targetId) : null;
  if (!target) nodes.push(node);
  else if (isContainer(target.node)) target.node.children = [...(target.node.children ?? []), node];
  else target.siblings.splice(target.index + 1, 0, node);
}

export function remove(nodes: Node[], id: string): void {
  const found = locate(nodes, id);
  found?.siblings.splice(found.index, 1);
}

/** Mueve un nodo entre sus hermanos: -1 sube, +1 baja. */
export function move(nodes: Node[], id: string, delta: -1 | 1): void {
  const found = locate(nodes, id);
  if (!found) return;
  const to = found.index + delta;
  if (to < 0 || to >= found.siblings.length) return;
  const [node] = found.siblings.splice(found.index, 1);
  found.siblings.splice(to, 0, node);
}

function cloneWithNewIds(node: Node): Node {
  const copy: Node = { ...node, id: newId() };
  if (node.attributes) copy.attributes = node.attributes.map((a) => ({ ...a }));
  if (node.classes) copy.classes = [...node.classes];
  if (node.children) copy.children = node.children.map(cloneWithNewIds);
  return copy;
}

/** Duplica un nodo a continuación del original y devuelve el id de la copia. */
export function duplicate(nodes: Node[], id: string): string | null {
  const found = locate(nodes, id);
  if (!found) return null;
  const copy = cloneWithNewIds(found.node);
  found.siblings.splice(found.index + 1, 0, copy);
  return copy.id;
}
