// Guarda el juego en el celular para abrirlo sin internet. PHP reemplaza las marcas.
const CACHE = 'tiendita-__VERSION__', PAGINA = '__PAGINA__', BASE = '__BASE__', ARCHIVOS = __ARCHIVOS__;
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll([PAGINA, ...ARCHIVOS].map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
// Borra solo las copias antiguas de este juego, nunca las de la tienda ni de la otra app.
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('tiendita-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
const guarda = (k, r) => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(k, c)); } return r; };
self.addEventListener('fetch', e => {
  const p = e.request; if (p.method !== 'GET') return;
  if (p.mode === 'navigate') { if (p.url.split(/[?#]/)[0] === PAGINA) e.respondWith(fetch(p).then(r => r.redirected ? r : guarda(PAGINA, r)).catch(() => caches.match(PAGINA))); return; }
  if (p.url.startsWith(BASE)) e.respondWith(caches.open(CACHE).then(c => c.match(p.url)).then(r => r || fetch(p).then(x => guarda(p.url, x))));
});
