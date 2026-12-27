/* AI Captions Studio — Scoped Offline Service Worker for GitHub Pages (/MYWEB/)
 * Ubicado en la raíz para tener alcance legal W3C sobre /MYWEB/ai-captions-studio.html
 * sin requerir cabeceras Service-Worker-Allowed, e interceptando EXCLUSIVAMENTE
 * rutas de AI Captions Studio para jamás interferir con index.html ni voktria.
 */
const CACHE_NAME = 'ai-captions-studio-pwa-v2.1';
const PRECACHE_URLS = [
  './ai-captions-studio.html',
  './captions-pwa/manifest.webmanifest',
  './captions-pwa/icon.svg',
  './captions-pwa/icon-192.png',
  './captions-pwa/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k.startsWith('ai-captions-studio-pwa-') && k !== CACHE_NAME)
          .map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const reqUrl = new URL(event.request.url);
  if (reqUrl.origin !== self.location.origin) return;

  const isCaptionsResource =
    reqUrl.pathname.endsWith('/ai-captions-studio.html') ||
    reqUrl.pathname.includes('/captions-pwa/');

  // No interceptar jamás index.html, voktria.html ni /voktria/
  if (!isCaptionsResource) return;

  event.respondWith(
    fetch(event.request)
      .then((networkResp) => {
        if (networkResp && networkResp.status === 200) {
          const clone = networkResp.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return networkResp;
      })
      .catch(() =>
        caches.match(event.request, { ignoreSearch: true }).then((cached) => {
          if (cached) return cached;
          return caches.match('./ai-captions-studio.html');
        })
      )
  );
});
