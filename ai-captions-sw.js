/* ============================================================================
 * CAPTIONS LIVE & VIDEO CAPTIONS STUDIO — PWA SERVICE WORKER v3.0
 * Scoped strictly to Captions Live assets (never hijacks index.html, voktria,
 * or hot-topic-knowledge-base). Uses Network-First for HTML navigation and
 * Stale-While-Revalidate for modular JS/CSS/icons with automatic legacy cleanup.
 * ============================================================================ */
const CACHE_NAME = "captions-live-pwa-v3.0";
const APP_SHELL_ASSETS = [
  "./ai-captions-studio.html",
  "./captions-live/captions-live.css",
  "./captions-live/captions-samples.js",
  "./captions-live/captions-live-core.js",
  "./captions-pwa/manifest.webmanifest",
  "./captions-pwa/icon.svg",
  "./captions-pwa/icon-192.png",
  "./captions-pwa/icon-512.png"
];

function isCaptionsAsset(urlObj) {
  if (urlObj.origin !== self.location.origin) return false;
  const p = urlObj.pathname;
  return (
    p.endsWith("/ai-captions-studio.html") ||
    p.includes("/captions-live/") ||
    p.includes("/captions-pwa/")
  );
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(APP_SHELL_ASSETS.map((asset) => cache.add(asset)))
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME && (key.startsWith("ai-captions") || key.startsWith("captions-live"))) {
            return caches.delete(key);
          }
          return Promise.resolve();
        })
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (!isCaptionsAsset(url)) return; // Strictly isolate from portfolio index.html & sibling apps

  // Network-first for HTML document so updates ship immediately
  if (req.mode === "navigate" || url.pathname.endsWith("/ai-captions-studio.html")) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req).then((cached) => cached || caches.match("./ai-captions-studio.html")))
    );
    return;
  }

  // Stale-while-revalidate for versioned CSS, JS & PWA icons
  event.respondWith(
    caches.match(req).then((cached) => {
      const netFetch = fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || netFetch;
    })
  );
});
