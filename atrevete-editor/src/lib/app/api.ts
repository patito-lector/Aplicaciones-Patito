// Único punto de contacto con el servidor. Hoy es una versión de prueba: usa
// datos de ejemplo y guarda en este navegador. Para conectarla a Go, se
// reemplaza el contenido de cada función por fetch(); las pantallas no cambian.
//
// Nada de lo que hay aquí protege datos. El servidor debe comprobar en cada
// ruta quién es el usuario y si la página es suya.
import { normalizePage, type Page } from '../model/page';
import { demoPage, demoSites } from './demo';
import type { Role, Session, Site } from './types';

/** Muestra los accesos de prueba. Con el servidor conectado, debe ser false. */
export const isDemo = true;

const SESSION_KEY = 'atrevete-editor:session';
const pageKey = (id: string) => `atrevete-editor:page:${id}`;

async function fetchFile(path: string, type: string): Promise<Response> {
  const res = await fetch(path);
  // Vite responde index.html cuando un archivo no existe; por eso se revisa el tipo.
  if (!res.ok || !res.headers.get('content-type')?.includes(type)) throw new Error(`no se encontró ${path}`);
  return res;
}

// Sesión

export async function loadSession(): Promise<Session | null> {
  return JSON.parse(sessionStorage.getItem(SESSION_KEY) ?? 'null');
}

/** Pide que se envíe un enlace de ingreso. Aquí todavía no se envía nada. */
export async function requestLoginLink(_email: string): Promise<void> {}

export async function demoLogin(role: Role): Promise<Session> {
  const session: Session =
    role === 'admin'
      ? { name: 'Equipo Atrévete', email: 'equipo@example.com', role }
      : { ...(await allSites())[0].client, role };
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

export async function logout(): Promise<void> {
  sessionStorage.removeItem(SESSION_KEY);
}

// Sitios

interface Saved {
  page: Page;
  updatedAt: string;
}

const savedPage = (id: string): Saved | null => JSON.parse(localStorage.getItem(pageKey(id)) ?? 'null');

async function allSites(): Promise<Site[]> {
  const local: Site[] = await fetchFile('plantillas/sitios.json', 'json').then((res) => res.json(), () => []);
  return [...local, ...demoSites].map((site) => ({
    ...site,
    pages: site.pages.map((summary) => {
      const saved = savedPage(summary.id);
      if (!saved) return summary;
      const { title, slug = '', status } = saved.page;
      return { ...summary, title, slug, status, updatedAt: saved.updatedAt };
    }),
  }));
}

/** Los sitios de quien ingresó; el equipo de Atrévete los ve todos. */
export async function listSites(): Promise<Site[]> {
  const session = await loadSession();
  const sites = await allSites();
  return session?.role === 'admin' ? sites : sites.filter((site) => site.client.email === session?.email);
}

// Páginas

export async function loadPage(id: string): Promise<Page> {
  const summary = (await listSites()).flatMap((site) => site.pages).find((page) => page.id === id);
  if (!summary) throw new Error('no existe o no tienes acceso');
  const saved = savedPage(id);
  if (saved) return normalizePage(saved.page);
  const template = await fetchFile(`plantillas/${id}/page.json`, 'json').then((res) => res.json(), () => null);
  return normalizePage(template ?? demoPage(summary.title, summary.slug, summary.status));
}

/** CSS del tema: @theme, @utility, variables y clases propias, sin el @import de Tailwind. */
export async function loadTheme(slug: string): Promise<string> {
  return (await fetchFile(`plantillas/${encodeURIComponent(slug)}/theme.css`, 'css')).text();
}

export async function savePage(id: string, page: Page): Promise<void> {
  localStorage.setItem(pageKey(id), JSON.stringify({ page, updatedAt: new Date().toISOString() } satisfies Saved));
}
