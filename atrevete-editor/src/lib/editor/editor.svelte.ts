// Estado del editor: la página, qué está seleccionado y el historial.
// Los componentes leen de aquí y modifican la página SIEMPRE con change(),
// para que deshacer/rehacer funcione.
import type { Node, Page } from '../model/page';
import * as tree from '../model/tree';
import { loadPage, loadTheme, savePage } from './api';

const HISTORY_LIMIT = 100;
/** Cambios seguidos al mismo campo dentro de este lapso cuentan como uno. */
const MERGE_MS = 800;

class Editor {
  page = $state<Page | null>(null);
  selectedId = $state<string | null>(null);
  /** CSS del tema (theme_slug) que usa la vista previa. */
  themeCss = $state('');
  dirty = $state(false);
  error = $state('');

  #past = $state.raw<Page[]>([]);
  #future = $state.raw<Page[]>([]);
  #lastKey = '';
  #lastTime = 0;

  nodes = $derived(this.page?.specs.structure ?? []);
  selected = $derived(this.selectedId ? (tree.locate(this.nodes, this.selectedId)?.node ?? null) : null);
  canUndo = $derived(this.#past.length > 0);
  canRedo = $derived(this.#future.length > 0);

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

  insert(nodes: Node[]) {
    if (!nodes.length) return;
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
    this.change((page) => tree.remove(page.specs.structure, id));
    this.selectedId = null;
  }

  move(id: string, delta: -1 | 1) {
    this.change((page) => tree.move(page.specs.structure, id, delta));
  }

  duplicate(id: string) {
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

  async load() {
    try {
      const page = await loadPage();
      if (page.theme_slug) this.themeCss = await loadTheme(page.theme_slug);
      this.page = page;
    } catch (e) {
      this.error = `No se pudo cargar la página: ${e}`;
    }
  }

  async save() {
    if (!this.page) return;
    this.error = '';
    // Si se edita mientras se guarda, dirty vuelve a true y no se pierde el aviso.
    this.dirty = false;
    try {
      await savePage($state.snapshot(this.page) as Page);
    } catch (e) {
      this.dirty = true;
      this.error = `No se pudo guardar: ${e}`;
    }
  }
}

export const editor = new Editor();
