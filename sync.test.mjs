// node sync.test.mjs: sync downloads the dashboard only when it changed, and still merges both sides.
import vm from 'node:vm';
import fs from 'node:fs';
import assert from 'node:assert/strict';

function device(cloud, stored = {}) {
  const ls = { ...stored }, out = { full: 0, asked: 0, onWrite: null };
  const localStorage = { getItem: k => ls[k] ?? null, setItem: (k, v) => (ls[k] = String(v)), removeItem: k => delete ls[k] };
  const el = new Proxy({ classList: { toggle() {} }, addEventListener() {}, querySelector: () => ({}) }, { set: () => true, get: (t, k) => t[k] });
  const from = () => {
    const q = { eq: (k, v) => ((q[k] = v), q), select: c => ((q.cols = c), q),
      insert: async r => { cloud.row = structuredClone(r); return {}; },
      update: v => ((q.v = v), q),
      maybeSingle: async () => {
        if (q.cols.includes('data')) out.full++;
        const r = cloud.row && structuredClone(cloud.row);
        if (r && !q.cols.includes('data')) delete r.data;
        return { data: r ?? null };
      },
      then: ok => { // the conditional update
        out.onWrite?.(); out.onWrite = null;
        if (cloud.row.updated_at !== q.updated_at) return ok({ data: [] });
        cloud.row = { ...cloud.row, ...structuredClone(q.v) };
        ok({ data: [{ updated_at: cloud.row.updated_at }] });
      } };
    return q;
  };
  const ctx = vm.createContext({ localStorage, structuredClone, console, clearTimeout() {}, setTimeout: () => 0, confirm: () => (out.asked++, true),
    CONFIG: {}, document: { getElementById: () => el } });
  vm.runInContext(fs.readFileSync(new URL('store.js', import.meta.url), 'utf8') + ';globalThis.Store=Store', ctx);
  ctx.applyRemote = d => ctx.Store.save(d, true);
  vm.runInContext(fs.readFileSync(new URL('sync.js', import.meta.url), 'utf8') + ';globalThis.Sync=Sync', ctx);
  ctx.Sync.user = { id: 'u' }; ctx.Sync.client = { from };
  const goals = () => ctx.Store.load().goals.map(g => g.id).sort().join();
  const add = id => { const d = ctx.Store.load(); d.goals.push({ id }); ctx.Store.save(d); };
  return Object.assign(out, { ls, goals, add, sync: () => ctx.Sync.sync() });
}
let n = 0;
const remote = (cloud, id) => { cloud.row.data.goals.push({ id }); cloud.row.updated_at = new Date(Date.now() + ++n * 1000).toISOString(); };
const cloudGoals = c => c.row.data.goals.map(g => g.id).sort().join();

const cloud = {}, a = device(cloud);
a.add('a'); await a.sync();
assert.equal(cloudGoals(cloud), 'a', 'first upload');
for (let i = 0; i < 5; i++) await a.sync();
assert.equal(a.full, 0, 'idle checks download nothing');
a.add('b'); await a.sync();
assert.equal(cloudGoals(cloud), 'a,b'); assert.equal(a.full, 0, 'own change: upload only');
remote(cloud, 'c'); await a.sync(); await a.sync();
assert.equal(a.goals(), 'a,b,c'); assert.equal(a.full, 1, 'remote change: one download');
a.add('d'); remote(cloud, 'e'); await a.sync();
assert.equal(a.goals(), 'a,b,c,d,e'); assert.equal(cloudGoals(cloud), 'a,b,c,d,e', 'both changed: merged');
a.add('f'); a.onWrite = () => remote(cloud, 'g'); await a.sync();
assert.equal(cloudGoals(cloud), 'a,b,c,d,e,f,g', 'someone saved between read and write');
assert.equal(a.goals(), 'a,b,c,d,e,f,g'); assert.equal(a.asked, 0);

const b = device(cloud); await b.sync();
assert.equal(b.goals(), 'a,b,c,d,e,f,g', 'new device gets everything');
delete b.ls['dashboard-cloud-base'];
const c = device(cloud, b.ls); await c.sync(); delete c.ls['dashboard-cloud-base']; await c.sync(); await c.sync();
assert.equal(c.full, 1, 'missing base: downloaded once per visit');
c.add('h'); await c.sync();
assert.equal(cloudGoals(cloud), 'a,b,c,d,e,f,g,h', 'missing base, own change still goes up');
console.log('sync OK');
