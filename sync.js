// Cloud sync with Supabase. Off until config.js is filled in.
// The app keeps working from localStorage; this file copies it to the cloud and back.
const Sync = {
  DIRTY: 'dashboard-dirty',     // set when this device has changes the cloud has not seen
  SEEN: 'dashboard-cloud-seen', // updated_at of the cloud copy this device last matched
  BASE: 'dashboard-cloud-base', // that cloud copy itself, for merging
  COUNT: 'dashboard-cloud-count', // how many things it held
  client: null, user: null, timer: null, busy: false, again: false, triedBase: false,
  replacing: false, // a backup was restored on purpose: this time the cloud may shrink

  async init() {
    const btn = document.getElementById('sync-btn');
    if (!CONFIG.supabaseUrl || !CONFIG.supabaseKey) { btn.hidden = true; return; }
    try {
      await new Promise((ok, fail) => {
        const s = document.createElement('script');
        s.src = 'vendor/supabase.js'; // our own copy: no other server has to answer for sync to work
        s.onload = ok; s.onerror = fail; document.head.append(s);
      });
    } catch { return this.status('Offline: changes are kept on this device', true); }
    this.client = supabase.createClient(CONFIG.supabaseUrl, CONFIG.supabaseKey, {
      // a request that hangs on a weak network ends after a minute, else sync would wait for it forever
      global: { fetch: (url, o = {}) => fetch(url, { ...o, signal: o.signal ?? AbortSignal.timeout?.(60e3) }) },
    });
    const { data } = await this.client.auth.getSession();
    this.user = data.session?.user || null;
    this.client.auth.onAuthStateChange((event, session) => {
      this.user = session?.user || null;
      this.paint();
      if (event === 'SIGNED_IN') this.pull();
    });
    this.paint();
    this.pull();
    addEventListener('online', () => this.pull());
    document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && this.pull());
    // A computer window can stay visible for hours, so also check on focus and once a minute.
    addEventListener('focus', () => this.pull());
    setInterval(() => document.visibilityState === 'visible' && this.pull(), 60e3);
  },

  // Called by Store.save on every local change.
  queue() {
    localStorage.setItem(this.DIRTY, String(Date.now()));
    if (!this.user) return;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.sync(), 1200);
  },
  push() { return this.sync(); },
  pull() { return this.sync(); },

  // The cloud copy this device last matched: the "base" for merging.
  base() { try { return JSON.parse(localStorage.getItem(this.BASE)); } catch { return null; } },
  setBase(data, updated_at) {
    localStorage.setItem(this.SEEN, updated_at);
    localStorage.setItem(this.COUNT, Store.count(data));
    // shortcut: a second full copy in localStorage; if the browser refuses (photos fill it), merging falls back to asking.
    try { localStorage.setItem(this.BASE, JSON.stringify(data)); } catch { localStorage.removeItem(this.BASE); }
  },

  // One step for both directions. Changes on this device and in the cloud (another device, the bot)
  // are merged part by part, so neither side's additions are lost.
  async sync() {
    if (!this.user) return;
    if (this.busy) { this.again = true; return; }
    this.busy = true;
    try {
      for (let tries = 0; tries < 3; tries++) {
        // The whole dashboard (with photos) is downloaded only when it changed: this runs every minute.
        const read = cols => this.client.from('dashboards').select(cols).eq('user_id', this.user.id).maybeSingle();
        const changed = r => Date.parse(r.updated_at) !== Date.parse(localStorage.getItem(this.SEEN) || '');
        let { data: row, error } = await read('updated_at');
        const noBase = row && !this.triedBase && !localStorage.getItem(this.BASE);
        if (!error && row && (changed(row) || noBase)) {
          ({ data: row, error } = await read('data, updated_at'));
          if (!error && !row) continue; // deleted in between
          // once per visit: a browser with full storage cannot keep the base and would download it every minute
          if (!error) this.triedBase = true;
        }
        if (error) return this.status('Not synced: ' + error.message, true);
        const mark = localStorage.getItem(this.DIRTY), local = Store.load();
        const updated_at = new Date().toISOString();
        if (!row) { // first device: upload what is here
          this.status('Saving…');
          const { error: e } = await this.client.from('dashboards').insert({ user_id: this.user.id, data: local, updated_at });
          if (e?.code === '23505') continue; // another device was first: merge with it
          if (e) return this.status('Not synced: ' + e.message, true);
          this.done(local, updated_at, mark);
          return this.status('Synced');
        }
        const cloudChanged = changed(row);
        if (!mark) {
          if (localStorage.getItem(this.DIRTY)) continue; // edited while we were reading
          if (cloudChanged) applyRemote(row.data);
          if (row.data && (cloudChanged || !localStorage.getItem(this.BASE))) this.setBase(row.data, row.updated_at);
          return this.status('Synced');
        }
        let next = local;
        if (cloudChanged) {
          const base = this.base();
          if (base) next = Store.merge(base, local, row.data);
          // No common copy: keep everything both sides have. Where they differ a new device gives way to the cloud.
          // shortcut: something deleted here just before can come back; better than losing something.
          else next = localStorage.getItem(this.SEEN) ? Store.merge({}, local, row.data) : Store.merge({}, row.data, local);
        }
        // More than half of everything is missing here: that is a fault, not an edit. Put it back instead of erasing the cloud.
        const had = +localStorage.getItem(this.COUNT) || Store.count(this.base());
        if (!this.replacing && had >= 20 && Store.count(next) < had / 2) {
          if (!row.data) ({ data: row, error } = await read('data, updated_at'));
          if (error) return this.status('Not synced: ' + error.message, true);
          if (!row) continue;
          next = Store.merge({}, next, row.data);
          toast('A lot was missing on this device, so Habby brought it back from the cloud.', 8000);
        }
        this.status('Saving…');
        // Only replaces the cloud copy we just read; if someone saved in between, read again and merge.
        const { data: saved, error: e } = await this.client.from('dashboards').update({ data: next, updated_at })
          .eq('user_id', this.user.id).eq('updated_at', row.updated_at).select('updated_at');
        if (e) return this.status('Not synced: ' + e.message, true);
        if (!saved?.length) continue;
        // Show the merged result; an edit made during the save is merged in on top and goes up next time.
        if (next !== local) applyRemote(localStorage.getItem(this.DIRTY) === mark ? next : Store.merge(local, Store.load(), next));
        this.done(next, saved[0].updated_at, mark);
        return this.status('Synced');
      }
      this.status('Not synced yet: busy, will retry', true);
    } finally {
      this.busy = false;
      if (this.again) { this.again = false; this.sync(); }
    }
  },

  done(data, updated_at, mark) {
    this.replacing = false;
    this.setBase(data, updated_at);
    // A change made while saving keeps its flag and goes up next time.
    if (localStorage.getItem(this.DIRTY) === mark) localStorage.removeItem(this.DIRTY);
    else this.queue();
  },

  // ---------- sign-in dialog ----------
  paint() {
    const btn = document.getElementById('sync-btn');
    btn.classList.toggle('on', !!this.user);
    btn.title = this.user ? 'Synced as ' + this.user.email : 'Sign in to sync';
    const dlg = document.getElementById('sync-dialog');
    dlg.querySelector('[data-in]').hidden = !!this.user;
    dlg.querySelector('[data-out]').hidden = !this.user;
    dlg.querySelector('[data-email]').textContent = this.user?.email || '';
  },

  status(text, bad = false) {
    const el = document.getElementById('sync-status');
    el.textContent = text;
    el.classList.toggle('bad', bad);
    document.getElementById('sync-btn').classList.toggle('bad', bad);
  },

  async auth(kind, form) {
    const email = form.email.value.trim(), password = form.password.value;
    if (!email || password.length < 6) return this.status('Email and a password of 6+ characters', true);
    this.status(kind === 'up' ? 'Creating account…' : 'Signing in…');
    const { data, error } = kind === 'up'
      ? await this.client.auth.signUp({ email, password })
      : await this.client.auth.signInWithPassword({ email, password });
    if (error) return this.status(error.message, true);
    if (kind === 'up' && !data.session) return this.status('Check your email to confirm, then sign in here.');
    form.password.value = '';
    closeSheet(document.getElementById('sync-dialog'));
  },
};

document.getElementById('sync-btn').addEventListener('click', () => openSheet(document.getElementById('sync-dialog')));
document.getElementById('sync-dialog').addEventListener('click', e => {
  const act = e.target.closest('[data-sync]')?.dataset.sync;
  // No close on backdrop click: picking a browser autofill suggestion can land there and close the form.
  if (act === 'close') closeSheet(e.currentTarget);
  if (act === 'out') Sync.client.auth.signOut();
});
document.getElementById('sync-dialog').addEventListener('submit', e => {
  e.preventDefault(); // Enter or a button: sign in / create account, never just close
  Sync.auth(e.submitter?.dataset.sync || 'in', e.target);
});
Sync.init();
