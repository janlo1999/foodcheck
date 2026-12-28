// Offline-Funktion: App-Hülle und Suchindex sofort, Produktdaten und Bilder nach dem ersten Öffnen.
const V = 'foodcheck-2.2.0', SHELL = V + '-shell', DATA = 'foodcheck-data', PICS = 'foodcheck-off-bilder';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'store.js', 'scanner.js', 'score.js', 'normalize.js', 'catalog.js', 'flags.js', 'preis.js', 'additives.js', 'vendor/zxing.min.js', 'fonts/figtree.woff2', 'manifest.webmanifest', 'icons/icon-192.png', 'data/meta.json'];
self.addEventListener('install', e => { e.waitUntil(caches.open(SHELL).then(c => c.addAll(FILES).then(() => c.match('data/meta.json')).then(r => r.json()).then(m => c.add('data/index.json?v=' + m.v))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('foodcheck-2') && k !== SHELL).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const trim = async (name, max) => { const c = await caches.open(name), k = await c.keys(); if (k.length > max) await Promise.all(k.slice(0, k.length - max).map(x => c.delete(x))); };
// Gespeicherte Antwort sofort, im Hintergrund erneuern: So kommen neue Produktdaten beim nächsten Start an.
const swr = async (req, name, max, e) => { const c = await caches.open(name), hit = await c.match(req); const net = fetch(req).then(r => { if (r.ok || r.type === 'opaque') { c.put(req, r.clone()); if (max) trim(name, max); } return r; }); if (hit) { e.waitUntil(net.catch(() => {})); return hit; } return net; };
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET') return;
  if (u.hostname === 'images.openfoodfacts.org') return e.respondWith(swr(e.request, PICS, 200, e));
  if (u.origin !== location.origin) return;
  if (/\/data\/(db|img|scan)\//.test(u.pathname)) return e.respondWith(swr(e.request, DATA, 260, e).catch(async () => (!u.pathname.includes('/img/') && await caches.match(e.request, { ignoreSearch: true })) || Response.error()));
  if (/\/data\/(index|preise|richtwerte)\.json$/.test(u.pathname)) return e.respondWith(swr(e.request, SHELL, 0, e).catch(async () => await caches.match(e.request, { ignoreSearch: true }) || Response.error()));
  e.respondWith(swr(e.request, SHELL, 0, e).catch(async () => (e.request.mode === 'navigate' && await caches.match('./')) || Response.error()));
});
