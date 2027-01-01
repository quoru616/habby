// All reading and saving of data goes through this file.
// localStorage is the working copy; sync.js copies it to Supabase when signed in.
const Store = {
  KEY: 'dashboard-data-v1',

  empty() {
    return { days: {}, events: [], goals: [], reviews: {}, habits: [], habitLog: {} };
  },

  // What this window last read or wrote. Another window of Habby may have saved since: save() checks it.
  last: undefined,
  open() { const data = this.load(); this.last = localStorage.getItem(this.KEY); return data; },

  load() {
    const raw = localStorage.getItem(this.KEY);
    if (!raw) return this.recover();
    // one-off safety copy of the data as it was before Habby version 3 (never overwritten).
    // Skipped when large: two copies could fill the browser's storage and block saving.
    try { if (raw.length < 800000 && !localStorage.getItem('dashboard-backup-v2')) localStorage.setItem('dashboard-backup-v2', raw); } catch {}
    try {
      return this.clean(JSON.parse(raw));
    } catch {
      // Keep the broken copy so nothing is lost silently.
      try { localStorage.setItem(this.KEY + '-broken-' + Date.now(), raw); } catch {}
      return this.recover();
    }
  },

  // The copy on this device is missing or broken: take the last one the cloud had. Without it forget what was
  // synced, so the whole dashboard is downloaded and an empty one is never taken for the newest.
  recover() {
    let data = null;
    try { data = this.clean(JSON.parse(localStorage.getItem('dashboard-cloud-base'))); } catch {}
    if (data) { try { localStorage.setItem(this.KEY, JSON.stringify(data)); } catch {} return data; }
    ['dashboard-cloud-base', 'dashboard-cloud-seen', 'dashboard-dirty', this.KEY].forEach(k => localStorage.removeItem(k));
    return this.empty();
  },

  // One damaged record must not blank a whole page: what cannot be read is dropped, missing parts are filled in.
  clean(data) {
    const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
    if (!isObj(data)) throw new Error('not a dashboard');
    const d = { ...this.empty(), ...data };
    const list = (o, k, text) => {
      if (o[k] === undefined && !text) return;
      o[k] = (Array.isArray(o[k]) ? o[k] : []).filter(isObj);
      if (text) o[k].forEach(x => { if (typeof x[text] !== 'string') x[text] = String(x[text] ?? ''); });
    };
    for (const k of ['events', 'goals', 'habits']) list(d, k, 'title');
    for (const k of ['notes', 'inbox', 'journal']) if (d[k] !== undefined) list(d, k, 'text');
    for (const k of ['repeats', 'pauses', 'lists', 'board']) list(d, k);
    d.goals.forEach(g => list(g, 'steps'));
    d.lists?.forEach(l => list(l, 'items', 'title'));
    for (const k of ['days', 'reviews', 'habitLog', 'eventLog', 'dayInfo', 'weeks', 'doing']) {
      if (d[k] === undefined) continue;
      if (!isObj(d[k])) d[k] = {};
      for (const x of Object.keys(d[k])) if (k === 'doing' ? !Array.isArray(d[k][x]) : !isObj(d[k][x])) delete d[k][x];
    }
    for (const day of Object.values(d.days)) { list(day, 'tasks', 'title'); day.tasks.forEach(t => list(t, 'subtasks', 'title')); }
    for (const log of Object.values(d.habitLog)) if (!Array.isArray(log.done)) log.done = [];
    return d;
  },

  // How many things are written down; sync uses it to notice that a lot has gone missing at once.
  count(d) {
    const lists = ['events', 'goals', 'habits', 'notes', 'inbox', 'journal', 'lists', 'board'];
    return lists.reduce((n, k) => n + (d?.[k]?.length ?? 0), 0) + Object.keys(d?.reviews ?? {}).length + Object.keys(d?.habitLog ?? {}).length
      + Object.values(d?.days ?? {}).reduce((n, x) => n + (x?.tasks?.length ?? 0), 0);
  },

  // Three-way merge for sync: base = the copy both sides last agreed on.
  // A side that did not change a part takes the other side's version; items with an id merge one by one;
  // lists of plain values (habit ids) merge as sets; a part both sides changed differently keeps `mine`.
  merge(base, mine, theirs) {
    // key order ignored: the database returns object keys in its own order
    const key = v => JSON.stringify(v, (k, x) => x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(k => [k, x[k]])) : x);
    const same = (a, b) => key(a) === key(b);
    const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
    const byId = v => Array.isArray(v) && v.every(x => isObj(x) && x.id != null);
    // lists of ids (habitLog done) merge as sets; other plain lists (habit weekdays) are one value
    const flat = v => Array.isArray(v) && v.every(x => typeof x === 'string');
    const m = (b, l, r) => {
      if (same(l, r)) return l;
      if (same(l, b)) return r;
      if (same(r, b)) return l;
      if (isObj(l) && isObj(r)) {
        const out = {}, bb = isObj(b) ? b : {};
        for (const k of new Set([...Object.keys(l), ...Object.keys(r)])) {
          const v = m(bb[k], l[k], r[k]);
          if (v !== undefined) out[k] = v;
        }
        return out;
      }
      if (byId(l) && byId(r)) {
        const bm = new Map((byId(b) ? b : []).map(x => [x.id, x]));
        const lm = new Map(l.map(x => [x.id, x])), rm = new Map(r.map(x => [x.id, x]));
        const ids = [...lm.keys(), ...[...rm.keys()].filter(id => !lm.has(id))];
        return ids.map(id => m(bm.get(id), lm.get(id), rm.get(id))).filter(x => x !== undefined);
      }
      if (flat(l) && flat(r)) {
        const bs = new Set(flat(b) ? b : []);
        const gone = x => bs.has(x) && (!l.includes(x) || !r.includes(x));
        return [...new Set([...l, ...r])].filter(x => !gone(x));
      }
      return l;
    };
    return m(base, mine, theirs);
  },

  // Returns what was saved: the same object, or a merged one when another window had saved something meanwhile.
  save(data, fromCloud = false) {
    const now = localStorage.getItem(this.KEY);
    if (!fromCloud && this.last !== undefined && now && now !== this.last) {
      try { data = this.clean(this.merge(JSON.parse(this.last), data, JSON.parse(now))); } catch {}
    }
    const json = JSON.stringify(data);
    this.full = false;
    try { localStorage.setItem(this.KEY, json); }
    catch {
      // Browser storage full (photos): drop the spare copies, which can be rebuilt, and try again.
      ['dashboard-cloud-base', 'dashboard-backup-v2'].forEach(k => localStorage.removeItem(k));
      try { localStorage.setItem(this.KEY, json); } catch { this.full = true; }
    }
    if (this.full) { dispatchEvent(new Event('store-full')); return data; } // kept in this window, the next save tries again
    this.last = json;
    if (!fromCloud && typeof Sync === 'object') Sync.queue();
    return data;
  },
};

// A copy of the whole dashboard for each of the last 14 days it was opened, kept on this device
// (IndexedDB: plenty of room, apart from localStorage). Profile → Backup brings one back.
const Copies = {
  KEEP: 14,
  async box(mode, job) {
    const db = await new Promise((ok, fail) => {
      const r = indexedDB.open('habby-copies', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('days');
      r.onsuccess = () => ok(r.result); r.onerror = () => fail(r.error);
    });
    try {
      return await new Promise((ok, fail) => {
        const t = db.transaction('days', mode), r = job(t.objectStore('days'));
        t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => fail(t.error);
      });
    } finally { db.close(); }
  },
  days() { return this.box('readonly', s => s.getAllKeys()); },
  get(day) { return this.box('readonly', s => s.get(day)); },
  // The first state of the day is kept, so a mistake made later today does not replace it.
  async add(day, data) {
    try {
      const have = await this.days();
      if (have.includes(day) || !Store.count(data)) return;
      await this.box('readwrite', s => {
        have.slice(0, Math.max(0, have.length + 1 - this.KEEP)).forEach(d => s.delete(d));
        return s.put(JSON.stringify(data), day);
      });
    } catch {} // private window: no copies, everything else works
  },
};
