// Network first, so updates show at once. Offline, or when the network is too slow to answer, the saved copy opens.
const CACHE = 'dashboard-v10';
const WAIT = 2500; // ms
const SHELL = ['./', 'index.html', 'style.css', 'designs.css', 'designs.js', 'app.js', 'store.js', 'config.js', 'sync.js', 'vendor/supabase.js', 'manifest.json', 'icons/icon-192.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
const sameOrigin = r => new URL(r.url).origin === self.location.origin;
let slowUntil = 0; // once one file was too slow, the rest of this opening comes from the saved copy too, so versions never mix
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (new URL(e.request.url).hostname.endsWith('supabase.co')) return; // live data, never cached
  const own = sameOrigin(e.request);
  // own files: ask the server every time (GitHub Pages lets browsers reuse old copies for 10 min)
  const fresh = (own ? fetch(e.request.mode === 'navigate' ? e.request.url : e.request, { cache: 'no-cache' }) : fetch(e.request)).then(async res => {
    if (res.ok) await (await caches.open(CACHE)).put(e.request, res.clone());
    return res;
  });
  e.waitUntil(fresh.catch(() => {})); // a late answer still updates the saved copy for next time
  e.respondWith((async () => {
    const saved = await caches.match(e.request, { ignoreSearch: own });
    if (!saved) return fresh;
    if (!own) return saved; // fonts: the saved ones at once
    const wait = e.request.mode !== 'navigate' && Date.now() < slowUntil ? 0 : WAIT;
    const late = new Promise(ok => setTimeout(ok, wait));
    const res = await Promise.race([fresh.catch(() => null), late]);
    if (res) return res.status < 500 ? res : saved;
    slowUntil = Date.now() + 15e3;
    return saved;
  })());
});
