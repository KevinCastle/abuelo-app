// Cambia VERSION cada vez que publiques cambios para que el teléfono los descargue
const VERSION = 'mivoz-v22';
const ARCHIVOS = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './icon-apple-180.png',
  './barrido/', './pulsaciones/', './cuadricula/', './conectar/',
  './voice-sync.js', './voice-config.js', './vincular/', './vincular/pair.js',
  './fonts/atkinson-700.woff2', './fonts/atkinson-800.woff2'];
const recursos = new Set(ARCHIVOS.map(path => new URL(path, self.registration.scope).href));

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('mivoz-') && k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Red primero (para recibir tus actualizaciones), caché si no hay internet.
// Si la red tarda más de 4 s (conexión mala, no caída), se usa la copia guardada
// y la descarga sigue en segundo plano para la próxima vez.
const MS_ESPERA_RED = 4000;
self.addEventListener('fetch', e => {
  const recurso = new URL(e.request.url);
  recurso.search = '';
  recurso.hash = '';
  if (e.request.method !== 'GET' || !recursos.has(recurso.href)) return;
  e.respondWith((async () => {
    const cache = await caches.open(VERSION);
    const enCache = await cache.match(recurso.href);
    const red = fetch(e.request).then(r => {
      if (r.ok && !r.redirected) cache.put(recurso.href, r.clone()).catch(() => {});
      return r;
    });
    if (!enCache) return red;
    const limite = new Promise(res => setTimeout(() => res(enCache), MS_ESPERA_RED));
    return Promise.race([red.catch(() => enCache), limite]);
  })());
});
