// Navegación por hash, para que la app se sirva como archivos estáticos:
//   #/                      mis sitios
//   #/editar/<id>           editor
//   #/editar/<id>/cliente   editor tal como lo ve el cliente
import { editor } from '../editor/editor.svelte';

export type Route = { screen: 'sites' } | { screen: 'editor'; id: string; asClient: boolean };

function parse(hash: string): Route {
  const [, screen, id, mode] = hash.split('/');
  if (screen !== 'editar' || !id) return { screen: 'sites' };
  return { screen: 'editor', id: decodeURIComponent(id), asClient: mode === 'cliente' };
}

export const editorHref = (id: string, asClient = false) =>
  `#/editar/${encodeURIComponent(id)}${asClient ? '/cliente' : ''}`;

class Router {
  route = $state<Route>(parse(location.hash));
  #hash = location.hash;

  constructor() {
    addEventListener('hashchange', () => {
      if (location.hash === this.#hash) return;
      if (editor.dirty && !confirm('Hay cambios sin guardar. ¿Quieres salir y perderlos?')) {
        history.pushState(null, '', this.#hash || '#/');
        return;
      }
      editor.dirty = false;
      this.#hash = location.hash;
      this.route = parse(location.hash);
    });
  }
}

export const router = new Router();
