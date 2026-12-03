/* Service worker de Inducción DS 44: guarda la app para abrirla rápido.
   Las llamadas al servidor nunca se guardan en caché. */
var CACHE = 'induccion-ds44-v11';
var ARCHIVOS = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ARCHIVOS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return; // servidor y externos: directo a la red
  if (req.headers.get('range') || /\.(mp4|pdf)$/i.test(new URL(req.url).pathname)) return; // video y guías: directo a la red
  // Red primero (para recibir actualizaciones); sin conexión, usa la copia guardada
  // cache: 'no-cache' obliga a revisar en GitHub si hay una versión nueva (evita ver una copia vieja)
  e.respondWith(fetch(req, { cache: 'no-cache' }).then(function (res) {
    if (res.ok) { var copia = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copia); }); }
    return res;
  }).catch(function () {
    return caches.match(req, { ignoreSearch: true }).then(function (r) { return r || caches.match('index.html'); });
  }));
});
