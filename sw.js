/* Agent Jiggz service worker: network first, offline copy as backup */
const C = 'jiggz-v20';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(['./', 'index.html', 'disclaimer.html', 'icon-192.png', 'logo-full.webp', 'word.webp', 'head.webp', 'price-list.webp']))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  /* pages always come fresh from the internet (never an old saved copy); offline copy only when there is no internet */
  const req = e.request.mode === 'navigate' ? new Request(e.request.url, { cache: 'reload' }) : e.request;
  e.respondWith(fetch(req).then(r => { const copy = r.clone(); caches.open(C).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});
