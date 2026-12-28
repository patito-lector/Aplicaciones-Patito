// Único punto de contacto con el servidor.
// Hoy guarda en el navegador para poder probar el editor sin backend.
// Para conectarlo a Go, reemplaza el contenido de estas dos funciones por
// fetch() a tus rutas; el resto del editor no cambia.
import { normalizePage, type Page } from '../model/page';
import { demoPage } from './demoPage';

const KEY = 'atrevete-editor:page';

export async function loadPage(): Promise<Page> {
  const saved = localStorage.getItem(KEY);
  return normalizePage(saved ? JSON.parse(saved) : demoPage);
}

export async function savePage(page: Page): Promise<void> {
  localStorage.setItem(KEY, JSON.stringify(page));
}
