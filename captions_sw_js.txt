/* Sub-scope companion Service Worker for /captions-pwa/ assets.
 * Nota técnica: el control offline completo de /ai-captions-studio.html lo ejecuta
 * ../ai-captions-sw.js debido a la restricción W3C de alcance por directorio en GitHub Pages.
 */
const SUB_CACHE = 'ai-captions-sub-assets-v2.1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
