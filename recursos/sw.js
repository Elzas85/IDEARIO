/* Ideario: trabajador de servicio. Guarda la aplicación en caché para que funcione sin conexión. */
'use strict';

const CACHE = 'ideario-/*VERSION*/';
const ARCHIVOS = ['./', './index.html', './manifest.webmanifest', './icono.svg', './icono-192.png', './icono-512.png'];
/* catalogo.json no se precarga: se pide a la red al actualizar el catálogo. */

self.addEventListener('install', evento => {
  evento.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

function borrarCachesViejas(nombres) {
  return Promise.all(nombres.filter(n => n.startsWith('ideario-') && n !== CACHE).map(n => caches.delete(n)));
}

self.addEventListener('activate', evento => {
  evento.waitUntil(caches.keys().then(borrarCachesViejas).then(() => self.clients.claim()));
});

function guardarCopia(pedido, respuesta) {
  if (respuesta && respuesta.ok && respuesta.type === 'basic') {
    const copia = respuesta.clone();
    caches.open(CACHE).then(c => c.put(pedido, copia));
  }
  return respuesta;
}

self.addEventListener('fetch', evento => {
  if (evento.request.method !== 'GET') return;
  if (new URL(evento.request.url).origin !== self.location.origin) return;
  evento.respondWith(
    fetch(evento.request)
      .then(r => guardarCopia(evento.request, r))
      .catch(() => caches.match(evento.request, { ignoreSearch: true }).then(r => r || caches.match('./index.html')))
  );
});
