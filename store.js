// All reading and saving of data goes through this file.
// localStorage is the working copy; sync.js copies it to Supabase when signed in.
const Store = {
  KEY: 'dashboard-data-v1',

  empty() {
    return { days: {}, events: [], goals: [], reviews: {}, habits: [], habitLog: {} };
  },

  load() {
    const raw = localStorage.getItem(this.KEY);
    if (!raw) return this.empty();
    // one-off safety copy of the data as it was before Habby version 3 (never overwritten).
    // Skipped when large: two copies could fill the browser's storage and block saving.
    try { if (raw.length < 800000 && !localStorage.getItem('dashboard-backup-v2')) localStorage.setItem('dashboard-backup-v2', raw); } catch {}
    try {
      return { ...this.empty(), ...JSON.parse(raw) };
    } catch {
      // Keep the broken copy so nothing is lost silently.
      localStorage.setItem(this.KEY + '-broken-' + Date.now(), raw);
      return this.empty();
    }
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

  save(data, fromCloud = false) {
    const json = JSON.stringify(data);
    try { localStorage.setItem(this.KEY, json); }
    catch (err) {
      // Browser storage full (photos): drop the spare copies, which can be rebuilt, and try again.
      ['dashboard-cloud-base', 'dashboard-backup-v2'].forEach(k => localStorage.removeItem(k));
      localStorage.setItem(this.KEY, json);
    }
    if (!fromCloud && typeof Sync === 'object') Sync.queue();
  },
};
