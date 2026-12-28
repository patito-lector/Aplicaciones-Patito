// Único punto de contacto con el servidor.
// Hoy guarda en el navegador para poder probar el editor sin backend:
//   /                      abre la página de ejemplo
//   /?plantilla=vainilla   abre public/plantillas/vainilla/page.json
// Para conectarlo a Go, reemplaza el contenido de estas funciones por fetch()
// a tus rutas; el resto del editor no cambia.
import { normalizePage, type Page } from '../model/page';
import { demoPage } from './demoPage';

const template = new URLSearchParams(location.search).get('plantilla')?.replace(/[^\w-]/g, '') ?? '';
const KEY = `atrevete-editor:page:${template}`;

async function fetchFile(path: string, type: string): Promise<Response> {
  const res = await fetch(path);
  // Vite responde index.html cuando un archivo no existe; por eso se revisa el tipo.
  if (!res.ok || !res.headers.get('content-type')?.includes(type)) throw new Error(`no se encontró ${path}`);
  return res;
}

export async function loadPage(): Promise<Page> {
  const saved = localStorage.getItem(KEY);
  if (saved) return normalizePage(JSON.parse(saved));
  if (!template) return normalizePage(demoPage);
  return normalizePage(await (await fetchFile(`plantillas/${template}/page.json`, 'json')).json());
}

/** CSS del tema: @theme, @utility, variables y clases propias, sin el @import de Tailwind. */
export async function loadTheme(slug: string): Promise<string> {
  return (await fetchFile(`plantillas/${encodeURIComponent(slug)}/theme.css`, 'css')).text();
}

export async function savePage(page: Page): Promise<void> {
  localStorage.setItem(KEY, JSON.stringify(page));
}
