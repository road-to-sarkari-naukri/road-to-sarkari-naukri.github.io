/* Offline: the app is one page; keep it cached and refresh it in the background. */
const CACHE = 'srk-4.15.1';
const FILES = ['./', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png', 'fonts/public-sans.woff2', 'fonts/source-serif-4.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // Dec 2026: other pages (the advert pages, the job guides) come from the network: only the app itself is cached as ./
  const root = new URL('./', location).pathname;
  if (e.request.mode === 'navigate' && u.pathname !== root && u.pathname !== root + 'index.html') return;
  const page = e.request.mode === 'navigate';
  const key = page ? './' : e.request;
  e.respondWith(caches.open(CACHE).then(c => c.match(key).then(hit => {
    const net = fetch(e.request).then(r => { if (r.ok) c.put(key, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  })));
});
