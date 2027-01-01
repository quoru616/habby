// Network first, so updates show at once. Offline, or when the network is too slow to answer, the saved copy opens.
// The app's own files travel together: an opening gets all of them new or all of them saved, so two versions never mix.
const CACHE = 'dashboard-v12';
const WAIT = 2500; // ms
const SHELL = ['./', 'index.html', 'style.css', 'designs.css', 'designs.js', 'app.js', 'store.js', 'config.js', 'sync.js', 'vendor/supabase.js', 'manifest.json', 'icons/icon-192.png'];
const shell = new Set(SHELL.map(f => new URL(f, self.location.href).pathname));
// GitHub Pages lets browsers reuse old copies for 10 min, so ask the server every time
const ask = url => fetch(url, { cache: 'no-cache' });
const sleep = ms => new Promise(ok => setTimeout(ok, ms));

self.addEventListener('install', e => {
  e.waitUntil(download().then(save));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
// Every file to its last byte, or nothing at all.
const download = () => Promise.all(SHELL.map(async f => {
  const res = await ask(f);
  if (!res.ok) throw new Error(`${f}: ${res.status}`);
  await res.clone().blob();
  return [f, res];
}));
const save = async files => { const c = await caches.open(CACHE); await Promise.all(files.map(([f, res]) => c.put(f, res))); };

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (url.hostname.endsWith('supabase.co')) return; // live data, never cached
  const own = url.origin === self.location.origin;
  if (own && shell.has(url.pathname)) return e.respondWith(openShell(e));
  const fresh = (own ? ask(e.request.url) : fetch(e.request)).then(async res => {
    if (res.ok) await (await caches.open(CACHE)).put(e.request, res.clone());
    return res;
  });
  e.waitUntil(fresh.catch(() => {})); // a late answer still updates the saved copy for next time
  e.respondWith((async () => {
    const saved = await caches.match(e.request);
    if (!saved) return fresh;
    if (!own) return saved; // fonts: the saved ones at once
    const res = await Promise.race([fresh.catch(() => null), sleep(WAIT)]);
    return res && res.status < 500 ? res : saved;
  })());
});
async function openShell(e) {
  const saved = () => caches.match(e.request, { ignoreSearch: true });
  if (e.request.mode === 'navigate' && await saved()) {
    let late = false;
    const update = download().then(async files => {
      if (late) await sleep(3000); // this page is already opening from the saved copy: let it finish first
      await save(files);
      return true;
    }).catch(() => true); // offline or an error on the server: the saved copy at once
    e.waitUntil(update);
    late = !await Promise.race([update, sleep(WAIT)]);
  }
  return await saved() ?? fetch(e.request);
}
