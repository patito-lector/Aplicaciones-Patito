// Espejo en TypeScript de los structs de Go (package models).
// Los nombres de los campos son los de las etiquetas `json:"..."`.
// Si cambia un struct en Go, este es el archivo que hay que actualizar.

export type PageStatus = 'published' | 'private' | 'draft';

export interface Attribute {
  name: string;
  value: string;
}

export interface Node {
  /** Opcional en Go; dentro del editor siempre existe (ver normalizePage). */
  id: string;
  kind: 'element' | 'text';
  /** Solo en nodos "text". */
  value?: string;
  /** Solo en nodos "element". */
  tag?: string;
  attributes?: Attribute[];
  classes?: string[];
  children?: Node[];
}

export interface Snippet {
  name: string;
  /** Con mayúscula: así está la etiqueta json en Go. */
  Description?: string;
  type?: '' | 'behavior';
  code: string;
}

export interface Page {
  schemaVersion: number;
  lang: string;
  title: string;
  subtitle: string;
  description?: string;
  slug?: string;
  keywords?: string;
  status: PageStatus;
  specs: {
    structure: Node[];
    snippets?: Snippet[];
    styles: { tailwindcss?: string[]; custom?: string };
  };
  /** SiteIdentity: viene de los ajustes del sitio. El editor no la modifica. */
  site?: { fontSources?: string[]; [key: string]: unknown };
  theme_slug?: string;
  local_styles?: string;
}

export const newId = () => crypto.randomUUID();

/** Asigna un id a cada nodo que no lo tenga. */
function withIds(node: Omit<Node, 'id'> & { id?: string }): Node {
  const result: Node = { ...node, id: node.id || newId() };
  if (node.children) result.children = node.children.map(withIds);
  return result;
}

/**
 * Prepara el JSON que llega de Go. Conserva todos los campos, también los que
 * el editor no conoce, y corrige dos cosas:
 *  - los nodos pueden venir sin id (omitempty);
 *  - un slice vacío en Go puede llegar como null.
 */
export function normalizePage(raw: Page): Page {
  return {
    ...raw,
    specs: {
      ...raw.specs,
      structure: (raw.specs?.structure ?? []).map(withIds),
      styles: raw.specs?.styles ?? {},
    },
  };
}
