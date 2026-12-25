/* Offline: the app is one page; keep it cached and refresh it in the background. */
const CACHE = 'srk-6.0.1';
const FILES = ['./', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png', 'fonts/public-sans.woff2'];
// 4.21: on an update the new page is asked for afresh, and the big files that did not change (their address holds a hash) and
// the fonts move over instead of being downloaded again
const KEEP = ["ur.js?v=ec21af47ff","bank/extra.bin?v=dc1ad9e81f"];                    // files named by a hash: the extra questions, the app in Urdu
self.addEventListener('install', e => { e.waitUntil((async () => {
  const c = await caches.open(CACHE), old = (await caches.keys()).filter(k => k !== CACHE && k.startsWith('srk-'));
  for (const k of old) { const o = await caches.open(k); for (const r of await o.keys()) if (/\/(fonts|t)\//.test(r.url) || KEEP.some(f => r.url.endsWith('/' + f))) { const x = await o.match(r); if (x) await c.put(r, x); } }
  const miss = []; for (const f of FILES) if (!(await c.match(f))) miss.push(old.length && f === './' ? new Request(f, { cache: 'no-cache' }) : f);
  await c.addAll(miss);
  self.skipWaiting();
})()); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || /[?&]fresh=/.test(u.search) || /\/pdf\//.test(u.pathname)) return;   // the Refresh button wants the internet's copy
  // Dec 2026: other pages (the advert pages, the job guides) come from the network: only the app itself is cached as ./
  const root = new URL('./', location).pathname;
  if (e.request.mode === 'navigate' && u.pathname !== root && u.pathname !== root + 'index.html') return;
  const page = e.request.mode === 'navigate';
  const key = page ? './' : e.request;
  e.respondWith(caches.open(CACHE).then(c => c.match(key).then(hit => {
    if (hit && (/[?&]v=/.test(u.search) || /\/(fonts|t)\//.test(u.pathname))) return hit;      // named by its hash, or a font: it never changes
    const net = fetch(e.request).then(r => { if (r.ok) c.put(key, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  })));
});
