// node sw.test.mjs: an opening gets all files new or all files saved, never a mix, whatever the network does
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert';
const base = 'https://x.io/habby/';
function open(net) { // net = { ver, slow: file => bool, down: file => bool }
  const on = {}, store = new Map(), key = r => new URL(r.url ?? r, base).href.split('?')[0];
  const cache = { put: async (r, res) => void store.set(key(r), await res.text()) };
  const fetch = async r => {
    const f = key(r).slice(base.length), ver = net.ver;
    if (net.down?.(f)) return new Response('', { status: 503 });
    if (net.slow?.(f)) await new Promise(ok => setTimeout(ok, 60));
    return new Response(ver);
  };
  const self = { location: new URL(base + 'sw.js'), addEventListener: (k, f) => { on[k] = f; }, skipWaiting() {}, clients: { claim() {} } };
  const caches = { open: async () => cache, keys: async () => [], match: async r => store.has(key(r)) ? new Response(store.get(key(r))) : undefined };
  const fast = (f, ms) => setTimeout(f, ms / 100); // 2.5 s becomes 25 ms, the slow network 60 ms, the pause before saving 30 ms
  vm.runInNewContext(readFileSync(new URL('sw.js', import.meta.url), 'utf8'), { self, caches, fetch, URL, Response, Set, Promise, setTimeout: fast });
  const get = async (f, mode) => { let out; on.fetch({ request: { url: base + f, method: 'GET', mode }, waitUntil() {}, respondWith: p => { out = p; } }); return (await out).text(); };
  return { install: () => new Promise(ok => on.install({ waitUntil: ok })), page: async () => [await get('', 'navigate'), await get('style.css'), await get('app.js?v=1')].join() };
}
const net = { ver: 'old' }, app = open(net);
await app.install();
net.ver = 'new';
net.slow = f => f === 'app.js';
assert.equal(await app.page(), 'old,old,old', 'one slow file: the whole saved copy');
await new Promise(ok => setTimeout(ok, 120));
net.ver = 'newer'; net.down = f => f === 'style.css';
assert.equal(await app.page(), 'new,new,new', 'the late answer was saved; one broken file keeps the saved copy');
net.slow = net.down = null;
assert.equal(await app.page(), 'newer,newer,newer', 'a good network shows the update at once');
console.log('sw ok');
