// Offline support: network first, so updates show at once; the cache is the fallback when offline.
const CACHE = 'dashboard-v8';
const SHELL = ['./', 'index.html', 'style.css', 'designs.css', 'designs.js', 'app.js', 'store.js', 'config.js', 'sync.js', 'manifest.json', 'icons/icon-192.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
const sameOrigin = r => new URL(r.url).origin === self.location.origin;
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (new URL(e.request.url).hostname.endsWith('supabase.co')) return; // live data, never cached
  e.respondWith(
    // own files: ask the server every time (GitHub Pages lets browsers reuse old copies for 10 min)
    (sameOrigin(e.request) ? fetch(e.request.mode === 'navigate' ? e.request.url : e.request, { cache: 'no-cache' }) : fetch(e.request)).then(res => {
      if (res.ok || res.type === 'opaque') {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
