// Service worker: guarda la app en caché para que funcione sin conexión.
const CACHE = 'patito-lector-v5';
const ASSETS = [
  './', 'index.html', 'manifest.json',
  'inicio/patito.webp', 'inicio/patito.mp4',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png',
  'fonts/croissant-one.woff2', 'fonts/josefin-sans.woff2',
  'lecturas/', 'lecturas/index.html', 'lecturas/bookmory.js',
  'tienda/', 'tienda/index.html', 'tienda/img/logo.webp', 'tienda/img/saluda.webp', 'tienda/img/lee.webp',
  'pomodoro/', 'pomodoro/index.html',
  'pomodoro/patito.webp', 'pomodoro/sit.webp', 'pomodoro/hold.webp', 'pomodoro/bolita.webp', 'pomodoro/libro.webp', 'pomodoro/taburete.webp', 'pomodoro/read_closed.webp', 'pomodoro/read_happy.webp', 'pomodoro/stand_closed.webp', 'pomodoro/stand_happy.webp',
  'sitio/', 'sitio/index.html'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Red primero (así recibes actualizaciones); caché si no hay conexión.
// Las fotos de la tienda se guardan a medida que las ves.
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  // El video se pide por partes (Range); lo servimos directo desde la red.
  if (e.request.headers.has('range')) return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
        return res;
      })
      .catch(() => caches.match(e.request).then(r => r || caches.match('index.html')))
  );
});
