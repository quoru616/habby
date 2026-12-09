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
    try {
      return { ...this.empty(), ...JSON.parse(raw) };
    } catch {
      // Keep the broken copy so nothing is lost silently.
      localStorage.setItem(this.KEY + '-broken-' + Date.now(), raw);
      return this.empty();
    }
  },

  save(data, fromCloud = false) {
    localStorage.setItem(this.KEY, JSON.stringify(data));
    if (!fromCloud && typeof Sync === 'object') Sync.queue();
  },
};
