// Cloud sync with Supabase. Off until config.js is filled in.
// The app keeps working from localStorage; this file copies it to the cloud and back.
const Sync = {
  DIRTY: 'dashboard-dirty',     // set when this device has changes the cloud has not seen
  SEEN: 'dashboard-cloud-seen', // updated_at of the cloud copy this device last matched
  client: null, user: null, timer: null, busy: false,

  async init() {
    const btn = document.getElementById('sync-btn');
    if (!CONFIG.supabaseUrl || !CONFIG.supabaseKey) { btn.hidden = true; return; }
    try {
      await new Promise((ok, fail) => {
        const s = document.createElement('script');
        s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
        s.onload = ok; s.onerror = fail; document.head.append(s);
      });
    } catch { return this.status('Offline: changes are kept on this device', true); }
    this.client = supabase.createClient(CONFIG.supabaseUrl, CONFIG.supabaseKey);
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
    this.timer = setTimeout(() => this.push(), 1200);
  },

  async push() {
    if (!this.user) return;
    const mark = localStorage.getItem(this.DIRTY);
    const updated_at = new Date().toISOString();
    this.status('Saving…');
    const { error } = await this.client.from('dashboards')
      .upsert({ user_id: this.user.id, data: Store.load(), updated_at });
    if (error) return this.status('Not synced: ' + error.message, true);
    localStorage.setItem(this.SEEN, updated_at);
    // A change made while saving keeps its flag and goes up next time.
    if (localStorage.getItem(this.DIRTY) === mark) localStorage.removeItem(this.DIRTY);
    else this.queue();
    this.status('Synced');
  },

  async pull() {
    if (!this.user || this.busy) return;
    this.busy = true;
    try {
      const { data: row, error } = await this.client.from('dashboards')
        .select('data, updated_at').eq('user_id', this.user.id).maybeSingle();
      if (error) return this.status('Not synced: ' + error.message, true);
      const dirty = !!localStorage.getItem(this.DIRTY);
      if (!row) return this.push(); // first device: upload what is here
      const seen = Date.parse(localStorage.getItem(this.SEEN) || '');
      const cloudChanged = Date.parse(row.updated_at) !== seen;
      if (!cloudChanged) return dirty ? this.push() : this.status('Synced');
      if (dirty && !confirm('This device and the cloud both have changes.\n\nOK: use the cloud version\nCancel: keep this device\'s version')) return this.push();
      applyRemote(row.data);
      localStorage.setItem(this.SEEN, row.updated_at);
      localStorage.removeItem(this.DIRTY);
      this.status('Synced');
    } finally { this.busy = false; }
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
    document.getElementById('sync-dialog').close();
  },
};

document.getElementById('sync-btn').addEventListener('click', () => document.getElementById('sync-dialog').showModal());
document.getElementById('sync-dialog').addEventListener('click', e => {
  const act = e.target.closest('[data-sync]')?.dataset.sync;
  // No close on backdrop click: picking a browser autofill suggestion can land there and close the form.
  if (act === 'close') e.currentTarget.close();
  if (act === 'out') Sync.client.auth.signOut();
});
document.getElementById('sync-dialog').addEventListener('submit', e => {
  e.preventDefault(); // Enter or a button: sign in / create account, never just close
  Sync.auth(e.submitter?.dataset.sync || 'in', e.target);
});
Sync.init();
