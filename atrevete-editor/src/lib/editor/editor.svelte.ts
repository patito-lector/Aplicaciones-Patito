// Estado del editor: la página, qué está seleccionado y el historial.
// Los componentes leen de aquí y modifican la página SIEMPRE con change(),
// para que deshacer/rehacer funcione.
import type { Node, Page } from '../model/page';
import { contentOf } from '../model/content';
import * as tree from '../model/tree';
import { loadPage, loadTheme, savePage } from '../app/api';

const HISTORY_LIMIT = 100;
/** Cambios seguidos al mismo campo dentro de este lapso cuentan como uno. */
const MERGE_MS = 800;

class Editor {
  /** Modo cliente: la estructura y los estilos están bloqueados. */
  clientMode = $state(false);
  page = $state<Page | null>(null);
  selectedId = $state<string | null>(null);
  /** CSS del tema (theme_slug) que usa la vista previa. */
  themeCss = $state('');
  dirty = $state(false);
  error = $state('');

  #pageId = '';
  #past = $state.raw<Page[]>([]);
  #future = $state.raw<Page[]>([]);
  #lastKey = '';
  #lastTime = 0;

  nodes = $derived(this.page?.specs.structure ?? []);
  selected = $derived(this.selectedId ? (tree.locate(this.nodes, this.selectedId)?.node ?? null) : null);
  canUndo = $derived(this.#past.length > 0);
  canRedo = $derived(this.#future.length > 0);

  /** Selecciona un nodo; en modo cliente, el contenido editable al que pertenece. */
  select(id: string | null) {
    this.selectedId = id && this.clientMode ? (contentOf(this.nodes, id)?.id ?? null) : id;
  }

  /**
   * Modifica la página y guarda el estado anterior en el historial.
   * mergeKey agrupa cambios seguidos (p. ej. teclear) en un solo "deshacer".
   */
  change(mutate: (page: Page) => void, mergeKey = '') {
    if (!this.page) return;
    const now = Date.now();
    const merge = mergeKey !== '' && mergeKey === this.#lastKey && now - this.#lastTime < MERGE_MS;
    if (!merge) this.#past = [...this.#past, $state.snapshot(this.page) as Page].slice(-HISTORY_LIMIT);
    this.#lastKey = mergeKey;
    this.#lastTime = now;
    this.#future = [];
    mutate(this.page);
    this.dirty = true;
  }

  /** Modifica un nodo por su id. Es lo que deben usar los paneles. */
  updateNode(id: string, mutate: (node: Node) => void, mergeKey = '') {
    this.change((page) => {
      const found = tree.locate(page.specs.structure, id);
      if (found) mutate(found.node);
    }, mergeKey);
  }

  setAttribute(id: string, name: string, value: string) {
    this.updateNode(id, (node) => {
      const existing = node.attributes?.find((a) => a.name === name);
      if (existing) existing.value = value;
      else node.attributes = [...(node.attributes ?? []), { name, value }];
    }, `attr:${id}:${name}`);
  }

  // Lo que sigue cambia la estructura: no disponible en modo cliente.

  insert(nodes: Node[]) {
    if (this.clientMode || !nodes.length) return;
    const target = this.selectedId;
    this.change((page) => {
      // Tras un elemento no contenedor, cada inserción queda pegada a él:
      // se recorre al revés para conservar el orden.
      const inside = !this.selected || tree.isContainer(this.selected);
      for (const node of inside ? nodes : [...nodes].reverse()) tree.insert(page.specs.structure, node, target);
    });
    this.selectedId = nodes[0].id;
  }

  remove(id: string) {
    if (this.clientMode) return;
    this.change((page) => tree.remove(page.specs.structure, id));
    this.selectedId = null;
  }

  move(id: string, delta: -1 | 1) {
    if (this.clientMode) return;
    this.change((page) => tree.move(page.specs.structure, id, delta));
  }

  duplicate(id: string) {
    if (this.clientMode) return;
    this.change((page) => {
      this.selectedId = tree.duplicate(page.specs.structure, id);
    });
  }

  undo() {
    this.#travel('undo');
  }

  redo() {
    this.#travel('redo');
  }

  #travel(direction: 'undo' | 'redo') {
    const from = direction === 'undo' ? this.#past : this.#future;
    const target = from.at(-1);
    if (!target || !this.page) return;
    const current = $state.snapshot(this.page) as Page;
    if (direction === 'undo') {
      this.#past = this.#past.slice(0, -1);
      this.#future = [...this.#future, current];
    } else {
      this.#future = this.#future.slice(0, -1);
      this.#past = [...this.#past, current];
    }
    this.page = target;
    this.#lastKey = '';
    this.dirty = true;
  }

  /** Abre una página y descarta el estado de la anterior. */
  async open(id: string, clientMode: boolean) {
    this.#pageId = id;
    this.clientMode = clientMode;
    this.page = null;
    this.selectedId = null;
    this.themeCss = '';
    this.dirty = false;
    this.error = '';
    this.#past = [];
    this.#future = [];
    this.#lastKey = '';
    try {
      const page = await loadPage(id);
      const themeCss = page.theme_slug ? await loadTheme(page.theme_slug) : '';
      if (this.#pageId !== id) return; // mientras cargaba se abrió otra
      this.themeCss = themeCss;
      this.page = page;
    } catch (e) {
      if (this.#pageId === id) this.error = `No se pudo abrir la página: ${e instanceof Error ? e.message : e}.`;
    }
  }

  async save() {
    if (!this.page) return;
    this.error = '';
    // Si se edita mientras se guarda, dirty vuelve a true y no se pierde el aviso.
    this.dirty = false;
    try {
      await savePage(this.#pageId, $state.snapshot(this.page) as Page);
    } catch (e) {
      this.dirty = true;
      this.error = `No se pudo guardar: ${e instanceof Error ? e.message : e}. Tus cambios siguen aquí; intenta de nuevo.`;
    }
  }
}

export const editor = new Editor();
