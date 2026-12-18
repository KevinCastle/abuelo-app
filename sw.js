// Cambia VERSION cada vez que publiques cambios para que el teléfono los descargue
const VERSION = 'mivoz-v12';
const ARCHIVOS = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png',
  './fonts/atkinson-700.woff2', './fonts/atkinson-800.woff2'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Red primero (para recibir tus actualizaciones), caché si no hay internet.
// Si la red tarda más de 4 s (conexión mala, no caída), se usa la copia guardada
// y la descarga sigue en segundo plano para la próxima vez.
const MS_ESPERA_RED = 4000;
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith((async () => {
    const enCache = await caches.match(e.request, { ignoreSearch: true });
    const red = fetch(e.request).then(r => {
      if (r.ok) { const copia = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copia)); }
      return r;
    });
    if (!enCache) return red;
    const limite = new Promise(res => setTimeout(() => res(enCache), MS_ESPERA_RED));
    return Promise.race([red.catch(() => enCache), limite]);
  })());
});
