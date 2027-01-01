// ---------- small helpers ----------
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; // local date, YYYY-MM-DD
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
const todayISO = () => iso(new Date());
const fmt = (s, opts = { weekday: 'long', day: 'numeric', month: 'long' }) => parse(s).toLocaleDateString('en-GB', opts);
const short = s => fmt(s, { day: 'numeric', month: 'short' });
// Before 03:00 the evening review is still about the day that just ended.
const reviewISO = () => new Date().getHours() < 3 ? addDays(todayISO(), -1) : todayISO();
const daysBetween = (a, b) => Math.round((parse(b) - parse(a)) / 86400000);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const ICON = {
  edit: '<svg viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>',
  del: '<svg viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12"/></svg>',
  photo: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M21 16l-5-5-8 8"/></svg>',
  heart: '<svg viewBox="0 0 24 24"><path pathLength="1" d="M12 20s-7.5-4.6-7.5-10.2A4.1 4.1 0 0 1 12 7.4a4.1 4.1 0 0 1 7.5 2.4C19.5 15.4 12 20 12 20z"/></svg>',
  nophoto: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M4 4l16 16"/></svg>',
  up: '<svg viewBox="0 0 24 24"><path d="M6 15l6-6 6 6"/></svg>',
  down: '<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>',
  prev: '<svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>',
  next: '<svg viewBox="0 0 24 24"><path d="M9 18l6-6-6-6"/></svg>',
  cal: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>',
  repeat: '<svg viewBox="0 0 24 24"><path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/></svg>',
  more: '<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/></svg>',
  pen: '<svg viewBox="0 0 24 24"><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
  arrow: '→',
};
// Edit this list freely: one quote per line, and after | who said it. Real lines from films and books; the owner found motivational ones cringe.
const QUOTES = [
  'Do it for your future self.',
  'Get busy living, or get busy dying. | The Shawshank Redemption',
  'We suffer more often in imagination than in reality. | Seneca',
  'Done is better than perfect. | Facebook office poster',
  'Just keep swimming. | Finding Nemo',
  "And now that you don't have to be perfect, you can be good. | John Steinbeck",
  "It's not hard. It's just new.",
  'The best way out is always through. | Robert Frost',
  'You solve one problem, and you solve the next one. | The Martian',
  'I am large, I contain multitudes. | Walt Whitman',
  "Don't panic. | The Hitchhiker's Guide to the Galaxy",
  'How we spend our days is, of course, how we spend our lives. | Annie Dillard',
  "What would you do if you weren't afraid? | Facebook office poster",
  'Forever is composed of nows. | Emily Dickinson',
  'Do. Or do not. There is no try. | Yoda',
  'I know of a cure for everything: salt water. | Isak Dinesen',
  'Life moves pretty fast. | Ferris Bueller',
  'Try again. Fail again. Fail better. | Samuel Beckett',
  "If you guys were the inventors of Facebook, you'd have invented Facebook. | The Social Network",
  'No need to hurry. No need to sparkle. | Virginia Woolf',
  'What stands in the way becomes the way. | Marcus Aurelius',
  "Nobody's perfect. | Some Like It Hot",
  "There is a crack in everything. That's how the light gets in. | Leonard Cohen",
  'Stay hungry. Stay foolish. | Whole Earth Catalog',
  'We are what we pretend to be. | Kurt Vonnegut',
  "Roads? Where we're going, we don't need roads. | Back to the Future",
  'Just keep going. No feeling is final. | Rilke',
  "The great isn't something accidental; it must be willed. | Vincent van Gogh",
  'After all, tomorrow is another day. | Gone with the Wind',
  'Nothing can be changed until it is faced. | James Baldwin',
  'It gets easier. But you gotta do it every day. | BoJack Horseman',
  'Not all those who wander are lost. | J. R. R. Tolkien',
  'Simplify, simplify. | Thoreau',
  'Carpe diem. Seize the day, boys. | Dead Poets Society',
  'Attention is the beginning of devotion. | Mary Oliver',
  "I'm not afraid of storms, for I'm learning how to sail my ship. | Little Women",
  "Joy's soul lies in the doing. | Shakespeare",
  'We are all in the gutter, but some of us are looking at the stars. | Oscar Wilde',
  'There is no road. The road is made by walking. | Antonio Machado',
  'I dwell in Possibility. | Emily Dickinson',
];
const HABIT_COLORS = ['#c9524b', '#5b74d6', '#a259b5', '#3c9a85', '#c77a42', '#c4577f', '#6f8a3a'];

const newHabitColor = () => HABIT_COLORS[state.habits.length % HABIT_COLORS.length];

// ---------- state ----------
let state = Store.open();
const ui = {
  tab: 'today',
  day: todayISO(),          // date shown on Today
  reviewDay: reviewISO(),   // date shown on Review
  calMonth: todayISO().slice(0, 7),
  calDay: todayISO(),
  habitDay: todayISO(),     // date shown on Habits
  habitEdit: false,
  goalAdd: false,           // the "add a goal" form is open
  goalOpen: null,           // which goal shows its sub-goals
  inboxOpen: null, inboxAll: false, // on a phone: the Inbox card that shows its buttons; all cards or the first ones
  fold: true, kept: null,   // Today: done tasks are folded away; `kept` = the one ticked a moment ago, still in its place
  editEv: null,             // which calendar item is being edited
  view: 'day',              // Planner on Today: day | week | month
  addTo: null,              // Planner week: the day whose "add" field is open
  stepFor: null,            // which goal has its "sub-goal" box open
  page: null,               // the open page of the Journal (null = the newest)
  year: null, by: 'mood',   // Year: which year (null = this one), coloured by stars or by what got done
  pauseAdd: false,          // the pause form on Habits is open
  peek: false,              // ill, but the plans are shown anyway
};
// A page left open overnight moves on to the new day; a date you picked yourself stays.
let shown = { day: todayISO(), review: reviewISO() };
function rollDay() {
  Design.sky();
  const now = { day: todayISO(), review: reviewISO() };
  if (now.day === shown.day && now.review === shown.review) return;
  if (ui.reviewDay === shown.review && document.activeElement?.tagName !== 'TEXTAREA') ui.reviewDay = now.review;
  for (const k of ['day', 'habitDay', 'calDay']) if (ui[k] === shown.day) ui[k] = now.day;
  if (ui.calMonth === shown.day.slice(0, 7)) ui.calMonth = ui.calDay.slice(0, 7);
  shown = now;
  Copies.add(now.day, state);
  renderKeep();
}

function save() {
  const log = state.habitLog[todayISO()];
  if (log) log.total = habitsOn(todayISO()).length; // a habit added, deleted or moved to other days changes today's plan
  state = Store.save(state);
}
// Another window of Habby saved something: show it here too.
addEventListener('storage', e => {
  if (e.key !== Store.KEY || !e.newValue) return;
  state = Store.open();
  renderKeep();
});
addEventListener('store-full', () => toast('This browser has no room left, so the last change is <b>not saved</b>. Delete a photo and try again.', 0));
// ---------- a small message at the bottom: Undo after a delete, a new version of the app ----------
function hideToast(t) { t.classList.add('leaving'); setTimeout(() => t.remove(), 320); } // it slides away, never blinks out
function hideToasts() { document.querySelectorAll('.toast:not(.update):not(.leaving)').forEach(hideToast); }
function toast(html, ms = 6000) {
  hideToasts();
  const t = Object.assign(document.createElement('div'), { className: 'toast', innerHTML: html });
  t.setAttribute('role', 'status');
  const wait = Math.max(0, settled - performance.now()); // after a big change of the page, not on top of it
  t.style.animationDelay = wait + 'ms';
  document.body.append(t);
  if (ms) setTimeout(() => hideToast(t), ms + wait);
  return t;
}
let lastDelete = null; // { before, after } JSON of the data around the last delete
// The site changed since this page loaded: offer a reload (no more Ctrl+Shift+R).
// Only the size half of the ETag ("time-size") is compared: GitHub's servers give the same file different times.
// shortcut: an update that keeps the size of all these files goes unnoticed; add a version number if that ever matters.
let shellTag = null;
async function checkVersion() {
  if (location.protocol === 'file:') return;
  try {
    const tags = await Promise.all(['index.html', 'app.js', 'style.css', 'designs.css', 'designs.js', 'sync.js', 'store.js'].map(f =>
      fetch(f, { method: 'HEAD', cache: 'no-store' }).then(r => r.headers.get('etag')?.split('-').pop())));
    const tag = tags.join('|');
    if (shellTag && tag !== shellTag && !document.querySelector('.toast.update'))
      toast(`A new version of Habby is ready <button class="toast-btn" data-act="reload">Reload</button>`, 0).classList.add('update');
    shellTag ??= tag;
  } catch {}
}
function commit() { save(); render(); }

// ---------- soft motion: rows slide, new content fades in, windows and menus come and go ----------
const GLIDE = 'cubic-bezier(.32, .72, 0, 1)'; // the curve of the bottom bar, used for everything that moves
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const move = (el, frames, duration = 380, more) => { if (!calm()) return el.animate(frames, { duration, easing: GLIDE, ...more }); };
// The same button after a redraw: same tag, same data-* attributes.
const sameAs = el => '#page ' + el.tagName + Object.entries(el.dataset).map(([k, v]) => `[data-${k.replace(/[A-Z]/g, c => '-' + c.toLowerCase())}="${CSS.escape(v)}"]`).join('');
// What the page shows. The same view redrawn = rows slide to their new places; another day or month = the changed parts fade in.
const viewKey = () => [[ui.tab, ui.view, ui.by, ui.page].join(), [ui.view === 'week' ? mondayOf(ui.day) : ui.view === 'month' ? ui.day.slice(0, 7) : ui.day, ui.habitDay, ui.reviewDay, ui.calMonth, ui.calDay, ui.year ?? todayISO().slice(0, 4)].join()];
const ROWS = '.card, .goal, .task, .subtasks li, .habits > .row, .inbox-item, .note-item, .list-row, .pl-note, .pl-task, .board figure';
const PARTS = '.card > *:not(.pl-head, .pl-bar, .cal-head, .yr-head, .journal-head, .card-head, .week, .bar), .pl-bar b, .cal-title, .yr-head b';
// Every row of the page with a name that survives a redraw, and where it is now.
function rowsOf(page) {
  const out = new Map(), nth = {};
  for (const el of page.querySelectorAll(ROWS)) {
    const at = el.dataset.goal ? el : el.matches('.card') && !el.closest('.lists') ? null : el.dataset.id ? el : el.querySelector('[data-act]');
    const id = at ? at.dataset.goal ?? at.dataset.id : (nth[el.className] = (nth[el.className] ?? 0) + 1); // a big card has no id: its class and number
    if (id) out.set([el.tagName, el.classList[0], id, at?.dataset.sub, at?.dataset.date && el.matches('.list-row') ? at.dataset.date : ''].join(), { el, box: el.getBoundingClientRect() });
  }
  return out;
}
let shownView = [];
// Called before a redraw; what it returns is called after it.
function motion(page) {
  const was = shownView, now = shownView = viewKey(), old = rowsOf(page);
  if (calm() || !old.size || now[0].split(',')[0] !== was[0]?.split(',')[0] || document.body.matches('.leaving, .melt')) return () => {};
  const same = now.join() === was.join(), pill = [...page.querySelectorAll('.seg [aria-pressed="true"]')].map(x => x.offsetLeft);
  const parts = same ? null : new Set([...page.querySelectorAll(PARTS)].map(x => x.outerHTML));
  return () => {
    page.querySelectorAll('.seg [aria-pressed="true"]').forEach((on, i) => {
      const dx = pill[i] - on.offsetLeft;
      if (dx) move(on, { translate: [dx + 'px', '0'] }, 450, { pseudoElement: '::before' });
    });
    if (!same) { // forward comes from the right, back from the left; another view only fades
      const dx = now[0] !== was[0] ? 0 : now[1] > was[1] ? 12 : -12;
      for (const x of page.querySelectorAll(PARTS)) {
        if (parts.has(x.outerHTML) || x.matches('.cal-grid') && now[1].split(',')[3] === was[1].split(',')[3]) continue; // another day picked in the same month: the month stays still
        move(x, { opacity: [0, 1], translate: [dx + 'px', '0'] }, 240);
      }
      return;
    }
    const rows = rowsOf(page), shift = new Map(), seen = b => b.bottom > 0 && b.top < innerHeight;
    for (const [key, { el, box }] of rows) {
      const from = old.get(key)?.box, up = shift.get(el.parentElement.closest(ROWS)) ?? [0, 0]; // it already rides with the card around it
      if (!from) { shift.set(el, up); if (seen(box)) move(el, { opacity: [0, 1], translate: ['0 8px', '0 0'] }); continue; }
      const d = [from.left - box.left, from.top - box.top], [x, y] = [d[0] - up[0], d[1] - up[1]];
      shift.set(el, d);
      if (Math.hypot(x, y) > 1 && (seen(box) || seen(from))) move(el, { translate: [`${x}px ${y}px`, '0 0'] });
    }
    // what was deleted or moved away fades where it stood
    for (const [key, { el, box }] of old) {
      if (rows.has(key) || el.matches('.card:not(.goal, .lists *)') || !seen(box) || el.parentElement.closest('.fading')) continue;
      Object.assign(el.style, { position: 'fixed', left: box.left + 'px', top: box.top + 'px', width: box.width + 'px', height: box.height + 'px', margin: 0 });
      el.classList.add('fading'); el.inert = true;
      document.body.append(el);
      move(el, { opacity: [1, 0], scale: [1, .97] }, 180, { fill: 'forwards' }).onfinish = () => el.remove();
    }
  };
}
// Windows rise in and sink away (style: .sync-dialog.shown).
function openSheet(dlg) {
  clearTimeout(dlg.timer);
  if (!dlg.open) dlg.showModal();
  dlg.offsetHeight; // the browser must see it down first, or it will not slide
  dlg.classList.add('shown');
}
function closeSheet(dlg, then) {
  if (!dlg.classList.contains('shown')) return; // already on its way out
  dlg.classList.remove('shown');
  dlg.timer = setTimeout(() => { dlg.close(); then?.(); }, 360);
}
document.querySelectorAll('dialog').forEach(dlg => {
  dlg.addEventListener('cancel', e => { if (e.target === dlg) { e.preventDefault(); closeSheet(dlg); } }); // Esc; a cancelled file picker inside sends "cancel" too
  dlg.addEventListener('close', () => dlg.classList.remove('shown'));
});
// Another look or light/dark: the old colours melt into the new ones.
function melt(change) {
  if (calm() || !document.startViewTransition) return change();
  document.startViewTransition(change).ready.catch(() => {}); // skipped by a second tap: the change itself still happens
}
// A big change of the page (ill, better again): the old view fades out and the new one fades in, instead of jumping.
let settled = 0; // when the page is calm again
function smooth() {
  const { classList: body, style } = document.body, page = document.getElementById('page');
  const swap = () => {
    render(); window.scrollTo(0, 0);
    body.remove('leaving'); page.classList.add('enter');
    clearTimeout(enterTimer); enterTimer = setTimeout(() => { page.classList.remove('enter'); body.remove('melt'); }, 1900); // long enough for the cup to draw itself
  };
  const fade = () => {
    clearTimeout(swapTimer); page.classList.remove('enter');
    style.setProperty('--from', '0px');
    body.add('melt', 'leaving'); swapTimer = setTimeout(swap, 260);
  };
  // one thing at a time: the sheet (or the message) leaves, the page changes, a new message comes
  const sheet = document.getElementById('sick-dialog'), wait = sheet.open ? 360 : document.querySelector('.toast.leaving') ? 320 : 0;
  settled = performance.now() + wait + 260 + 350;
  if (sheet.open) closeSheet(sheet, fade); else setTimeout(fade, wait);
}
// Data that arrived from the cloud (sync.js): show it without sending it back up.
function applyRemote(data) {
  state = Store.clean(data); Store.save(state, true);
  renderKeep();
}
// Redraw without disturbing someone who is typing: Review answers and "why not" get their text and cursor back
// (forms are kept by render itself).
function renderKeep() {
  if (editing || scrub) { missedRender = true; return; }
  const a = document.activeElement, keep = a?.matches?.('input, textarea') && a.closest('#page') && !a.closest('form') ? a : null;
  const sel = keep && sameAs(keep);
  const caret = keep && [keep.selectionStart, keep.selectionEnd], typed = keep?.value;
  render();
  const back = sel && document.querySelector(sel);
  if (back) { back.value = typed; back.focus(); try { back.setSelectionRange(...caret); } catch {} }
}

const dayTasks = date => (state.days[date] ??= { tasks: [] }).tasks;
const findTask = (date, id) => dayTasks(date).find(t => t.id === id);
const review = date => (state.reviews[date] ??= {});
// dayInfo[date] = { fav?: true, photo?: 480×360 JPEG data URL } — favourite days and a photo for the day
const dayInfo = date => state.dayInfo?.[date] ?? {};
const favBtn = date => `<button class="icon-btn fav-btn${dayInfo(date).fav ? ' on' : ''}${just('fav' + date)}" data-act="toggle-fav" data-date="${date}" title="${dayInfo(date).fav ? 'One of my favourite days' : 'Mark as a favourite day'}">${ICON.heart}</button>`;
// Ticks for calendar items, per day: eventLog[date][eventId] = { done?, why? } ("why" = reason it did not happen).
const evLog = (date, id) => ((state.eventLog ??= {})[date] ??= {})[id] ??= {};
const evDone = (date, id) => !!state.eventLog?.[date]?.[id]?.done;
// Birthdays are not something you do, so they get no tick.
const evCheck = (date, e) => date > todayISO() || e.yearly || e.holiday ? '' : `<label class="check ev-check${just('e' + date + e.id)}" title="Done">
  <input type="checkbox" data-act="toggle-ev" data-date="${date}" data-id="${e.id}" ${evDone(date, e.id) ? 'checked' : ''}></label>`;
const evWhy = (date, e) => {
  const why = !evDone(date, e.id) && state.eventLog?.[date]?.[e.id]?.why?.trim();
  return why ? `<span class="ev-why hand">${esc(why)}</span>` : '';
};
const newTask = title => ({ id: uid(), title, done: false, subtasks: [] });

// Repeating tasks: repeats = [{ id, title, from, every: 'weekly' | 'workdays' | 'monthly' }]. Each due day gets a real task
// (id `${r.id}-${date}`, so two devices adding it merge into one); days[date].repeated lists the rules already added,
// so a deleted copy does not come back. Same rule in bot/habby.js and the reminders logic.js.
function repeatOn(r, date) {
  if (date < r.from) return false;
  if (r.every === 'weekly') return dow(date) === dow(r.from);
  if (r.every === 'workdays') return dow(date) < 5;
  if (r.every !== 'monthly') return false;
  const last = new Date(Date.UTC(+date.slice(0, 4), +date.slice(5, 7), 0)).getUTCDate(); // the 31st → last day of short months
  return +date.slice(8) === Math.min(+r.from.slice(8), last);
}
// Tasks left undone on a past day go to the Inbox once (the day keeps them, marked inInbox, so its history stays true).
// The inbox id comes from the task id, so two devices doing this at once merge into one item. Repeating tasks come back
// by themselves, so they stay. Only from 14 Dec 2026 (when this started) and the last 14 days, so old weeks do not flood in.
const norm = s => s.trim().toLowerCase();
function sweepToInbox() {
  const today = todayISO(), from = addDays(today, -14) > '2026-12-14' ? addDays(today, -14) : '2026-12-14';
  let moved = 0;
  for (const [d, day] of Object.entries(state.days)) {
    if (d < from || d >= today) continue;
    // routine (calendar items like Studying, English, Math, TKD) and habits never go: only one-off day tasks
    const routine = new Set([...eventsOn(d).map(e => norm(e.title)), ...state.habits.map(h => norm(h.title))]);
    for (const t of day.tasks) if (!t.done && !t.rep && !t.inInbox && !routine.has(norm(t.title))) {
      t.inInbox = true;
      const subs = t.subtasks.filter(x => !x.done).map(x => ({ ...x }));
      (state.inbox ??= []).unshift({ id: 'u-' + t.id, text: t.title, created: today, from: d, ...(subs.length ? { subtasks: subs } : {}) });
      moved++;
    }
  }
  return moved;
}
function fillRepeats(date) {
  const day = state.days[date] ??= { tasks: [] }, due = (state.repeats ?? []).filter(r => repeatOn(r, date) && !day.repeated?.includes(r.id));
  due.forEach(r => { (day.repeated ??= []).push(r.id); day.tasks.push({ id: r.id + '-' + date, title: r.title, done: false, subtasks: [], rep: r.id }); });
  return due.length > 0;
}
const ordinal = n => n + ([, 'st', 'nd', 'rd'][n % 100 >> 3 ^ 1 && n % 10] || 'th');
const everyLabel = r => r.every === 'weekly' ? 'every ' + fmt(r.from, { weekday: 'long' }) : r.every === 'workdays' ? 'every workday' : `every month on the ${ordinal(+r.from.slice(8))}`;

// ---------- habits: a list for every day, or only some weekdays (h.days = [0..6], Mon = 0) ----------
// habitLog[date] = { done: [habit ids], total: how many habits were planned for that day when you last ticked it }
const habitOn = (h, date) => !h.days?.length || h.days.includes(dow(date));
const habitsOn = date => state.habits.filter(h => habitOn(h, date));
// Pauses (holidays, illness): pauses = [{ id, from, to, title?, sick?, at? }]. Such a day never counts as missed and Review does not ask why;
// what is ticked anyway still counts. The same rule is in bot/habby.js and the reminders logic.js.
const pauseOn = date => state.pauses?.find(p => p.from <= date && date <= p.to);
const paused = date => !!pauseOn(date);
// Ill: a pause with `sick` and no end yet (`to` = OPEN). Until "I'm better" the plans from that day on are hidden as well.
const OPEN = '9999-12-31';
const illness = () => state.pauses?.find(p => p.sick && p.to === OPEN);
// Ill again on the day it ended: the same illness goes on, so a day never gets a second row. (bot/habby.js does the same)
function sickAgain(list, today) {
  const old = list.filter(p => p.sick && p.to === today);
  return [...list.filter(p => !old.includes(p)), { id: old[0]?.id ?? uid(), from: old.map(p => p.from).sort()[0] ?? today, to: OPEN, sick: true, at: new Date().toISOString() }];
}
const resting = date => !ui.peek && illness()?.from <= date;
const WD = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const daysLabel = h => !h.days?.length || h.days.length === 7 ? 'every day' : h.days.map(i => WD[i]).join(', ');
const habitDay = date => state.habitLog[date] ?? { done: [], total: habitsOn(date).length };
const habitDone = (date, id) => habitDay(date).done.includes(id);
// habitLog[date].why[habitId] = reason a habit was skipped that day
// How many of the day's habits are ticked. Past days keep what was ticked (their total was fixed then),
// so changing a habit's weekdays never rewrites history; today and later ignore ticks of habits not planned.
function habitsDoneCount(date) {
  const log = state.habitLog[date];
  if (!log) return 0;
  if (date < todayISO()) return log.done.length;
  return log.done.filter(id => { const h = state.habits.find(x => x.id === id); return h && habitOn(h, date); }).length;
}
function habitsComplete(date) {
  const log = state.habitLog[date];
  return !!log && log.total > 0 && habitsDoneCount(date) >= log.total;
}
// A day counts for the streak from two thirds of its habits. One missed day is forgiven ("never miss twice"):
// two misses in a row end the streak. Paused days and days with no habits planned are skipped.
const habitsNeeded = total => Math.ceil(total * 2 / 3);
function habitsCount(date) {
  const log = state.habitLog[date];
  return !!log && log.total > 0 && habitsDoneCount(date) >= habitsNeeded(log.total);
}
function streak() {
  let d = todayISO(), n = 0, missed = 0;
  if (!habitsCount(d)) d = addDays(d, -1); // today still counts as "in progress"
  const first = Object.keys(state.habitLog).sort()[0];
  while (first && d >= first) {
    if (habitsCount(d)) { n++; missed = 0; }
    else if (habitsOn(d).length && !paused(d) && ++missed === 2) break;
    d = addDays(d, -1);
  }
  return n;
}
// How often a habit was done since a day, out of the days it was planned for. Today counts only once it is ticked.
// Habits made before `created` was saved are counted from the first day anything was ticked.
function habitCount(h, from) {
  const today = todayISO(), start = h.created ?? Object.keys(state.habitLog).sort()[0] ?? today;
  let done = 0, plan = 0;
  for (let d = from > start ? from : start; d <= today; d = addDays(d, 1)) {
    if (habitDone(d, h.id)) { done++; plan++; } else if (d < today && habitOn(h, d) && !paused(d)) plan++;
  }
  return { done, plan };
}

// Gym streak: sessions in a row, not days. A session is anything whose name fits: a calendar item, a habit or a task,
// ticked in any of those places. Rest days (and days removed with ×) are skipped; `ends` planned ones in a row left unticked end the run.
const gymSessions = () => sessions(x => norm(x.title) === 'gym', 1);
// Reading: the same, for names that start with "Read" ("Read", "Read 20 pages", "Reading"). Daily, so one missed day is forgiven.
const readSessions = () => sessions(x => /^read(ing)?\b/i.test(x.title.trim()), 2);
function sessions(fits, ends) {
  const habits = state.habits.filter(fits), today = todayISO();
  const days = [...state.events.filter(fits).map(e => e.date), ...Object.keys(state.habitLog), ...Object.keys(state.days)].sort();
  const list = [];
  let run = 0, best = 0, missed = 0, known = habits.length > 0 || state.events.some(fits), waiting = false;
  for (let d = days[0]; d && d <= today; d = addDays(d, 1)) {
    const ev = eventsOn(d).filter(fits);
    const done = ev.some(e => evDone(d, e.id)) || habits.some(h => habitDone(d, h.id)) || !!state.days[d]?.tasks.some(t => fits(t) && t.done);
    if (!done && !ev.length && !habits.some(h => habitOn(h, d))) continue;
    if (!done && paused(d)) continue;
    if (!done && d === today) { waiting = true; continue; } // still time to go
    missed = done ? 0 : missed + 1;
    if (done) run++; else if (missed >= ends) run = 0;
    best = Math.max(best, run);
    if (best) list.push({ date: d, done }); // nothing before the first session counts as missed
  }
  return { known: known || best > 0, run, best, list, waiting };
}

// How an event shows on a day, or null. Yearly: birthdays. Weekly: classes, gym. Workdays: Mon–Fri, and with
// `alt` one of those days each week is different (e.g. online study); that day moves one workday later every week.
const DAY = 864e5;
const dow = s => (new Date(s + 'T00:00:00Z').getUTCDay() + 6) % 7; // Mon = 0
function occurrence(e, date) {
  if (e.skip?.includes(date)) return null; // a repeating item removed from just this day
  if (e.date === date && !e.workdays) return e;
  if (e.date > date) return null;
  if (e.yearly) return e.date.slice(5) === date.slice(5) ? e : null;
  if (e.weekly) return (Date.parse(date) - Date.parse(e.date)) / DAY % 7 === 0 ? e : null;
  if (!e.workdays || dow(date) > 4) return null;
  if (e.alt && e.alt.from) {
    const monday = s => Date.parse(s) - dow(s) * DAY;
    const weeks = Math.round((monday(date) - monday(e.alt.from)) / (7 * DAY));
    if (weeks >= 0 && dow(date) === (dow(e.alt.from) + weeks) % 5) return { ...e, title: e.alt.title, isAlt: true };
  }
  return e;
}
function eventsOn(date) {
  return state.events.map(e => occurrence(e, date)).filter(Boolean)
    .sort((a, b) => (a.time || '99').localeCompare(b.time || '99'));
}
// Main holidays, worked out for any year. Shown in Calendar, Schedule and Coming up, nothing to tick or edit;
// each one also makes a chill day (fillHolidays).
const HOLIDAYS = { '01-01': 'New Year', '02-14': "Valentine's Day", '03-08': "Women's Day", '08-24': 'Independence Day',
  '10-31': 'Halloween', '12-06': 'St Nicholas Day', '12-25': 'Christmas', '12-31': "New Year's Eve" };
// Easter by the eastern (Orthodox) tradition. shortcut: +13 days from the Julian calendar is right for 1900–2099.
function easter(y) {
  const d = (19 * (y % 19) + 15) % 30, e = (2 * (y % 4) + 4 * (y % 7) - d + 34) % 7;
  return addDays(`${y}-03-22`, d + e + 13);
}
function holidaysOn(date) {
  const [y, m, d] = date.split('-').map(Number), sunday = dow(date) === 6 && Math.ceil(d / 7); // which Sunday of the month
  return [HOLIDAYS[date.slice(5)], date === easter(y) && 'Easter', m === 5 && sunday === 2 && "Mother's Day", m === 6 && sunday === 3 && "Father's Day"]
    .filter(Boolean).map(title => ({ id: 'holiday', title, holiday: true }));
}
// Holidays are chill days: each becomes a pause of its own (id "hol-<date>"), saved for last December to the end of next year, so the bot and
// Telegram respect it without knowing the holidays. Switched off in the calendar = an empty `to`, so it does not come back.
function fillHolidays() {
  const y = +todayISO().slice(0, 4), list = state.pauses ??= [];
  if (list.some(p => p.id === `hol-${y + 1}-01-01`)) return false;
  for (let d = `${y - 1}-12-01`; d <= `${y + 1}-12-31`; d = addDays(d, 1)) {
    const h = holidaysOn(d)[0];
    if (h && !list.some(p => p.id === 'hol-' + d)) list.push({ id: 'hol-' + d, from: d, to: d, title: h.title });
  }
  return true;
}
// Everything the calendar shows on a day. A holiday the owner has added by hand is not shown twice.
function shownOn(date) {
  const ev = eventsOn(date);
  return holidaysOn(date).filter(h => !ev.some(e => norm(e.title) === norm(h.title))).concat(ev);
}
const repeats = e => e.yearly ? 'every year' : e.weekly ? 'every week' : e.workdays ? 'every workday' : '';
const evColor = e => e.holiday ? 'c-red' : e.yearly ? 'c-pink' : e.isAlt ? 'c-purple' : e.weekly || e.workdays ? 'c-teal' : 'c-blue';

// How today is going, for the little character: nothing done yet, some, or everything.
function dayMood() {
  const d = todayISO(), p = dayProgress(d), habits = habitsOn(d);
  const all = p.total + habits.length, done = p.done + habits.filter(h => habitDone(d, h.id)).length;
  return all && done === all ? 'done' : done ? 'going' : 'hello';
}
function dayProgress(date) {
  const tasks = state.days[date]?.tasks ?? [];
  const done = tasks.filter(t => t.done).length;
  const subs = tasks.flatMap(t => t.subtasks);
  return {
    done, total: tasks.length, pct: tasks.length ? Math.round(done / tasks.length * 100) : 0,
    subDone: subs.filter(s => s.done).length, subTotal: subs.length,
  };
}

// Tag for a date relative to today: Today / Tomorrow / 9 Dec
function dateTag(d) {
  const diff = daysBetween(todayISO(), d);
  if (diff === 0) return '<span class="tag c-red">Today</span>';
  if (diff === 1) return '<span class="tag c-blue">Tomorrow</span>';
  return `<span class="tag">${short(d)}</span>`;
}

// ---------- shared pieces ----------
const cardHead = (title, right = '') => `<div class="card-head"><h2 class="eyebrow">${title}</h2>${right}</div>`;

// ---------- hand-drawn lines (the pen never leaves the paper) ----------
// A signature-like flourish: one loop, then a long easy tail.
function flourish(w = 170, h = 34) {
  return `<svg class="squiggle" viewBox="-4 -4 ${w + 8} ${h + 8}" style="width:${w}px;height:${h}px" aria-hidden="true">
    <path class="draw" pathLength="1" d="M2 26c10 2 22-2 28-10s4-14-2-14-8 10-2 18 18 10 34 6 30-12 48-12 30 8 46 4"/>
    <circle class="pen-end" cx="154" cy="18" r="3.5"/>
  </svg>`;
}
// Streak icons: a cherry flower (the app's icon) for days, a dumbbell for gym sessions, an open book for reading. Coloured once today's part is done, an outline while it waits.
const streakSeen = {}; // last shown number per icon, so it only moves when the streak grows
function grew(key, n) {
  const was = streakSeen[key];
  streakSeen[key] = n;
  return n > (was ?? n);
}
const FLOWER = [0, 72, 144, 216, 288].map(a => `<path class="petal" transform="rotate(${a})" d="M0 0C-5-3-7.5-9-3-14L0-11.8 3-14C7.5-9 5-3 0 0z"/>`).join('')
  + '<path class="stamen" d="M0 0L-2-4.5M0 0L3-3.5M0 0L4 2M0 0L0 4.5M0 0L-4 1"/><circle class="heart" r="1.6"/>';
const STREAK_ICON = {
  day: `<svg viewBox="-15 -15 30 30" aria-hidden="true">${FLOWER}</svg>`,
  read: `<svg class="book" viewBox="-15 -12 30 24" aria-hidden="true"><path class="cover" d="M-13.5-6.5V8.5C-9 7.3-3.5 7.6 0 10 3.5 7.6 9 7.3 13.5 8.5V-6.5"/>${['', ' transform="scale(-1 1)"'].map(t => `<g${t}><path class="page" d="M0-6.5C3-9.3 7.5-9.8 11.5-8.8V5.6C7.5 4.8 3 5.4 0 7.6z"/><path class="words" d="M3.2-3C5-4.2 7-4.5 8.8-4.3M3.2 1.4C5 .2 7-.1 8.8 .1"/></g>`).join('')}</svg>`,
  gym: `<svg class="bb" viewBox="-20 -13 40 26" aria-hidden="true"><path class="bar" d="M-18.5 0h37"/>${['', ' transform="scale(-1 1)"'].map(t => `<g${t}>${[[5.5, 8, 1.6], [7.6, 23, 4.2], [12.2, 17, 3.4], [16, 11, 2]].map(([x, h, w]) => `<rect x="${x}" y="${-h / 2}" width="${w}" height="${h}" rx="${w * .44}"/>`).join('')}<path class="shine" d="M9.7-7V7M13.9-4.5V4.5"/></g>`).join('')}</svg>`,
};
const dayWaiting = () => !paused(todayISO()) && habitsOn(todayISO()).length > 0 && !habitsCount(todayISO());
// Both streaks in one small line on Today.
function streakBadges() {
  const s = streak(), g = gymSessions();
  const badge = (key, n, waiting, text) => n ? `<a class="streak-badge${waiting ? '' : ' lit'}${grew(key, n) ? ' grew' : ''}" href="#habits" title="${waiting ? 'Waiting for today' : paused(todayISO()) ? 'Safe today' : 'Kept going'}">${STREAK_ICON[key]}${text}</a>` : '';
  return badge('day', s, dayWaiting(), `${s} ${s === 1 ? 'day' : 'days'}`) + badge('gym', g.run, g.waiting, `${g.run} gym`);
}
// All streaks side by side in one card on Habits, without explanations (they are in the tooltips); reading is only here, so Today does not grow.
function streakCard() {
  const s = streak(), g = gymSessions(), b = readSessions(), plan = habitsOn(todayISO()).length;
  const cell = (key, n, waiting, unit, rule) => `<div class="streak-cell${n && !waiting ? ' lit' : ''}${grew(key, n) ? ' grew' : ''}" title="${rule}">${STREAK_ICON[key]}<b class="streak-num">${n}</b><span class="muted small">${unit}</span></div>`;
  return `<section class="card streak">
    ${cardHead('Streaks', `<span class="row">${illness() ? '' : '<button class="link" data-act="sick-menu">I\'m sick</button>'}<button class="link" data-act="pause-add">${ui.pauseAdd ? 'Cancel' : 'Pause'}</button></span>`)}
    ${pauseRows()}
    <div class="streak-cells">
      ${cell('day', s, dayWaiting(), s === 1 ? 'day' : 'days', `${plan ? `From ${habitsNeeded(plan)} of ${plan} habits today. ` : ''}Two misses in a row end it`)}
      ${b.known ? cell('read', b.run, b.waiting, 'reading', 'Two misses in a row end it') : ''}
      ${g.known ? cell('gym', g.run, g.waiting, 'gym', 'One miss ends it') : ''}
    </div>
  </section>`;
}
// Pausing for a holiday or an illness: the form, and the pauses that are on, coming, or ended less than a month ago.
function pauseRows() {
  const today = todayISO(), list = (state.pauses ?? []).filter(p => !p.id.startsWith('hol-') && p.to >= addDays(today, -30)).sort((a, b) => a.from.localeCompare(b.from));
  return `${ui.pauseAdd ? `<form class="pause-form" data-form="pause">
      <div class="muted small">A trip or a break? These days will not break a streak, and nobody asks why. The main holidays are chill days already.</div>
      <div class="row">${datePicker({ name: 'from', value: today, clear: false })}<span class="muted">to</span>${datePicker({ name: 'to', value: today, clear: false, right: true })}</div>
      <button class="btn">Pause</button>
    </form>` : ''}${list.map(p => `<div class="row pause-row"><span class="grow">${p.sick ? 'Sick' : p.from <= today && today <= p.to ? 'Paused' : 'Pause'} ${p.to === OPEN ? `since ${short(p.from)}` : p.from === p.to ? short(p.from) : `${short(p.from)} – ${short(p.to)}`}</span>
      <button class="icon-btn danger" data-act="delete-pause" data-id="${p.id}" title="Delete this pause" aria-label="Delete this pause">${ICON.del}</button></div>`).join('')}`;
}
// One line above the day: ill with the plans open, a holiday, and on every other day a quote (the owner wants "nothing is a must"
// only on holidays, so a pause or the day you got better says nothing). Today has its quote in the banner already.
const holidayOff = d => state.pauses?.find(p => p.id.startsWith('hol-') && p.from <= d && d <= p.to);
function restNote(d, quote = '') {
  const p = holidayOff(d), ill = illness();
  if (ill?.from <= d) return `<div class="rest-note"><span class="grow hand">Sick since ${short(ill.from)}. Your streaks are safe.</span><button class="chip" data-act="peek">Hide my plans</button><button class="chip on" data-act="sick-off">I'm better</button></div>`;
  if (!p) return quote && `<div class="rest-note"><span class="hand">${quote}</span></div>`;
  return `<div class="rest-note"><span class="hand"><b>${esc(p.title)}, a chill day.</b> Nothing is a must, your streaks are safe.</span></div>`;
}
// Ill: instead of the plans. Only one-off calendar items stay (a dentist, a meeting), because they may need a call to cancel.
function restCard() {
  const today = todayISO(), items = Array.from({ length: 8 }, (_, i) => addDays(today, i))
    .flatMap(day => eventsOn(day).filter(e => !e.weekly && !e.workdays && !e.yearly).map(e => ({ ...e, day })));
  return `<section class="card rest">
    ${sketch('rest')}
    <h2 class="section-title">Rest and get well</h2>
    <p class="muted">Nothing to do now. Your streaks are safe, your plans are hidden and wait for you.</p>
    ${items.length ? `<div class="eyebrow coming-up">Still in the calendar</div>${items.map(e => `<a class="list-row" href="#calendar" data-act="cal-pick" data-date="${e.day}">
      <span class="dot ${evColor(e)}"></span><span class="grow">${esc(e.title)}${e.time ? ` <span class="muted small">${esc(e.time)}</span>` : ''}</span>${dateTag(e.day)}</a>`).join('')}` : ''}
    <div class="row rest-acts"><button class="btn" data-act="sick-off">I'm better</button><button class="btn ghost" data-act="peek">Show my plans</button></div>
  </section>`;
}
// Hand-drawn circle, a little uneven, for marking today in the calendar.
const handCircle = () => `<svg class="hand-circle" viewBox="0 0 44 38" aria-hidden="true"><path class="draw" pathLength="1" d="M25 5C12 3 3 11 4 20s12 15 22 13 15-11 13-19S27 3 15 8"/></svg>`;

// Every page has its own quote for the day: they stand 4 apart in the list, so no two pages show the same one.
function todayQuote(tab = 'today') {
  const today = todayISO();
  const [text, by] = QUOTES[(daysBetween(today.slice(0, 4) + '-01-01', today) + Object.keys(PAGES).indexOf(tab) * 4) % QUOTES.length].split(' | ');
  return `<span>${esc(text)}</span>` + (by ? ` <cite>${esc(by)}</cite>` : '');
}

// Adds a class to the checkbox you just clicked, so only it plays the "pop" animation.
const just = key => (ui.just === key ? ' just' : '');

function paintAvatar(el, name, photo) {
  el.textContent = photo ? '' : name.slice(0, 1).toUpperCase();
  el.style.backgroundImage = photo ? `url("${photo}")` : '';
}
function paintProfilePreview() {
  paintAvatar(document.getElementById('pf-avatar'), document.getElementById('pf-name').value || 'L', ui.pfPhoto);
  document.getElementById('pf-remove').hidden = !ui.pfPhoto;
}

// One-line drawings beside the page names: a clock, loops, an envelope, a sheet of the calendar, a star…
const SKETCH = {
  planner: 'M4 84C34 90 62 84 82 74A34 34 0 1 1 90 79M108 27V49L125 58',
  habits: 'M4 66c16 0 30-14 30-34s-15-18-15 0 14 34 32 34 30-14 30-34-15-18-15 0 14 34 32 34 30-14 30-34-15-18-15 0 14 34 32 34c10 0 16-4 22-10',
  inbox: 'M4 84C26 90 44 86 58 80V26H146V80H58L92 52M146 80L112 52M58 26L102 62L146 26',
  plan: 'M4 86C30 90 48 88 62 82V22H142V84H62V42H142M84 12V30M120 12V30M80 58h8M98 58h8M116 58h8M80 71h8M98 71h8',
  goals: 'M4 86C34 92 60 84 88 76L108 14L128 76L75 38H141L88 76',
  board: 'M4 86C28 92 46 90 58 84V18H150V84H58L84 48L102 70L118 54L150 84M130 30a6 6 0 1 1-.1 0',
  review: 'M4 86C34 94 62 92 84 84C58 70 58 32 94 14C84 40 102 68 134 64C124 80 104 90 84 84M138 20v18M129 29h18',
  journal: 'M4 82C34 66 62 68 88 84C114 68 142 66 168 82V26C142 12 114 14 88 30C62 14 34 12 4 26V82M88 30V84',
  rest: 'M4 86C24 92 40 90 56 82C48 70 46 56 47 42H113C114 58 110 74 98 84H62M113 50C134 44 136 70 107 71M66 32C58 24 74 18 66 8M90 32C82 24 98 18 90 8',
  year: 'M4 88C50 96 96 88 118 70S132 18 98 16 56 42 66 58 104 62 104 46 84 38 86 48',
  lists: 'M4 50l18 20 34-52c4 32 20 38 36 38s18-14 30-14 18 14 30 14 14-6 20-10',
};
const sketch = k => `<svg class="sketch" viewBox="0 0 178 96" aria-hidden="true"><path class="blob" d="M96 14c24-6 44 8 46 30s-10 40-34 42-42-10-44-32 10-34 32-40z"/><path class="draw" pathLength="1" d="${SKETCH[k]}"/></svg>`;
// name of each page: in Paper and Sky, and in Bloom
const TITLES = { habits: ['Habits', 'Your habits'], inbox: ['Inbox', 'Your inbox'], plan: ['Plan', 'The plan'], review: ['Review', 'Your review'],
  journal: ['Journal', 'Your journal'], year: ['Year in pixels', 'Your year'], lists: ['Lists', 'Your lists'], board: ['Vision board', 'Your board'] };

function renderTop() {
  const h = new Date().getHours();
  const hello = h < 5 ? 'Good night' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
  const name = state.profile?.name || 'L';
  const today = todayISO();
  const p = dayProgress(today);
  document.getElementById('top-hello').textContent = '';
  document.getElementById('greeting').textContent = `${hello}, ${name}`;
  document.getElementById('top-sub').textContent = fmt(today, { weekday: 'long', day: 'numeric', month: 'long' }) +
    (resting(today) ? ' · resting' : !p.total ? '' : p.done === p.total ? ' · all tasks done' : ` · ${p.total - p.done} of ${p.total} tasks left`);
  ['avatar', 'avatar-top'].forEach(id => paintAvatar(document.getElementById(id), name, state.profile?.photo));
  const sq = document.getElementById('top-squiggle');
  if (!sq.innerHTML) sq.innerHTML = flourish();
  // every page but Today: its name with a one-line drawing, which draws itself only when the page opens
  const g = document.getElementById('greeting'), art = document.getElementById('top-sketch');
  if (ui.tab !== 'today') g.textContent = TITLES[ui.tab][Design.fancy ? 1 : 0];
  if (art.dataset.tab !== ui.tab) { art.dataset.tab = ui.tab; art.innerHTML = ui.tab === 'today' ? '' : sketch(ui.tab); }
  // a small quote under the name; Today and Habits have theirs on the page, and an ill day needs no push
  document.getElementById('top-quote').innerHTML = ['today', 'habits'].includes(ui.tab) || resting(today) ? '' : todayQuote(ui.tab);
  document.querySelector('[data-act="sick-menu"]').classList.toggle('on', !!illness());
  document.querySelector('.pg-art')?.remove();
  if (Design.fancy) {
    Design.mark(g);
    document.querySelector('.top').insertAdjacentHTML('beforeend', Design.buddy(dayMood(), 'pg-art'));
  }
}

// ---------- Today ----------
const mondayOf = d => addDays(d, -dow(d));
const weekDays = d => Array.from({ length: 7 }, (_, i) => addDays(mondayOf(d), i));
function taskRow(t, d) {
  const sd = t.subtasks.filter(s => s.done).length, rule = t.rep && state.repeats?.find(r => r.id === t.rep);
  return `<div class="task"${ui.view === 'week' ? ` data-drag="task" data-id="${t.id}" data-from="${d}"` : ''}>
    <div class="row task-head" data-task="${t.id}" data-date="${d}">
      <label class="check grow ${t.done ? 'done' : ''}${just('t' + t.id)}">
        <input type="checkbox" data-act="toggle-task" data-id="${t.id}" data-date="${d}" ${t.done ? 'checked' : ''}>
        <span class="task-title" data-text="${t.id}">${esc(t.title)}</span>
      </label>
      ${rule ? `<span class="rep-mark" title="Repeats ${everyLabel(rule)}">${ICON.repeat}</span>` : ''}
      ${t.remind ? `<span class="remind-tag" title="Telegram reminder"><svg viewBox="0 0 24 24"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10.3 21a1.9 1.9 0 0 0 3.4 0"/></svg>${esc(t.remind)}</span>` : t.at ? `<time>${esc(t.at)}</time>` : ''}
      ${t.subtasks.length ? `<span class="tag ${sd === t.subtasks.length ? 'c-teal' : 'c-purple'}">${sd}/${t.subtasks.length}</span>` : ''}
      <button class="icon-btn task-more" data-act="task-menu" title="Subtask, repeat, rename, delete (or press and hold the task)" aria-label="Task actions">${ICON.more}</button>
    </div>
    ${t.subtasks.length ? `<ul class="subtasks">${t.subtasks.map(s => `
      <li>
        <label class="check grow ${s.done ? 'done' : ''}${just('s' + s.id)}">
          <input type="checkbox" data-act="toggle-sub" data-id="${t.id}" data-date="${d}" data-sub="${s.id}" ${s.done ? 'checked' : ''}>
          <span data-text="${s.id}">${esc(s.title)}</span>
        </label>
        <button class="icon-btn" data-act="rename-sub" data-id="${t.id}" data-sub="${s.id}" title="Rename">${ICON.edit}</button>
        <button class="icon-btn danger" data-act="delete-sub" data-id="${t.id}" data-sub="${s.id}" title="Delete">${ICON.del}</button>
      </li>`).join('')}</ul>` : ''}
    ${ui.subFor === t.id ? `<form class="add-sub" data-form="add-sub" data-id="${t.id}">
      <input type="text" name="title" placeholder="Subtask, then Enter" autocomplete="off">
    </form>` : ''}
  </div>`;
}
// The Planner's week (drag between days) and month. Its day is the line on Today, lineCard().
function plannerCard(d) {
  const v = ui.view, mon = mondayOf(d), name = v === 'day' ? fmt(d) : v === 'week' ? `${short(mon)} – ${short(addDays(mon, 6))}` : fmt(d, { month: 'long', year: 'numeric' });
  const now = v === 'month' ? d.slice(0, 7) === todayISO().slice(0, 7) : v === 'week' ? mon === mondayOf(todayISO()) : d === todayISO();
  return `<section class="card t-tasks planner">
    <div class="pl-head"><h2 class="pl-title">Planner</h2>${sketch('planner')}
      <div class="seg" role="group" aria-label="Planner view">${['day', 'week', 'month'].map(k => `<button data-act="pl-view" data-v="${k}" aria-pressed="${k === v}">${k[0].toUpperCase() + k.slice(1)}</button>`).join('')}</div></div>
    <div class="pl-bar">
      <button class="icon-btn" data-act="day" data-step="-1" title="Previous ${v}" aria-label="Previous ${v}">${ICON.prev}</button>
      <button class="icon-btn" data-act="day" data-step="1" title="Next ${v}" aria-label="Next ${v}">${ICON.next}</button>
      <b>${name}</b>${datePicker({ value: d, act: 'day-pick', clear: false, icon: true, right: true })}
      ${now ? '' : '<button class="btn ghost" data-act="day" data-step="0">Today</button>'}
    </div>
    ${v === 'week' ? plannerWeek(d) : plannerMonth(d)}
  </section>`;
}
function plannerWeek(d) {
  const inbox = state.inbox ?? [], today = todayISO();
  return `<div class="pl-tray" data-drop="inbox">
      ${inbox.slice(0, 8).map(n => `<button class="pl-note" data-act="go" data-to="inbox" data-drag="inbox" data-id="${n.id}" title="Drag it to a day">${esc(n.text)}</button>`).join('')}
      ${inbox.length > 8 ? `<a class="link" href="#inbox">All ${inbox.length} in Inbox</a>` : ''}
      <form data-form="add-inbox"><input type="text" name="title" placeholder="Thought for later" aria-label="Thought for later" autocomplete="off"></form>
    </div>
    <div class="pl-week">${weekDays(d).map(x => `<section class="pl-col${x === today ? ' now' : ''}${x < today ? ' past' : ''}" data-drop="day" data-date="${x}">
      <button class="pl-day" data-act="pl-open" data-date="${x}" title="Open ${fmt(x)}">${fmt(x, { weekday: 'short' })}<b>${x === today ? handCircle() : ''}${parse(x).getDate()}</b></button>
      ${shownOn(x).map(e => `<a class="pl-ev ${evColor(e)}${evDone(x, e.id) ? ' done' : ''}" href="#calendar" data-act="cal-pick" data-date="${x}" draggable="false">${e.time ? `<time>${esc(e.time)}</time>` : ''}<span>${esc(e.title)}</span></a>`).join('')}
      ${dayTasks(x).map(t => taskRow(t, x)).join('')}
      ${ui.addTo === x ? `<form data-form="add-task" data-id="${x}"><input type="text" name="title" placeholder="Task, then Enter" aria-label="New task for ${fmt(x)}" autocomplete="off"></form>`
        : `<button class="pl-add" data-act="pl-add" data-date="${x}" title="Add a task" aria-label="Add a task to ${fmt(x)}">${ICON.plus}</button>`}
    </section>`).join('')}</div>`;
}
function plannerMonth(d) {
  const m = d.slice(0, 7), last = new Date(+m.slice(0, 4), +m.slice(5), 0).getDate(), today = todayISO();
  const cells = [...Array(dow(m + '-01')).fill(null), ...Array.from({ length: last }, (_, i) => `${m}-${pad(i + 1)}`)];
  while (cells.length % 7) cells.push(null);
  return `<div class="cal-card pl-month"><div class="cal-grid">
      ${WD.map(w => `<div class="cal-dow">${w}</div>`).join('')}
      ${cells.map((x, i) => {
        if (!x) return '<span class="cal-day empty"></span>';
        // repeating tasks of days not opened yet are only shown here, they become real when their week comes
        const soon = x < today ? [] : (state.repeats ?? []).filter(r => repeatOn(r, x) && !state.days[x]?.repeated?.includes(r.id));
        const ev = shownOn(x), tasks = state.days[x]?.tasks ?? [];
        return `<button class="${['cal-day', x === today && 'today', x < today && 'past', i % 7 > 4 && 'weekend'].filter(Boolean).join(' ')}" data-act="pl-open" data-date="${x}" data-drop="day" aria-label="${fmt(x)}, ${ev.length + tasks.length + soon.length} planned">
          <span class="num">${x === today ? handCircle() : ''}${parse(x).getDate()}</span>
          ${ev.map(e => `<span class="cal-ev ${evColor(e)}${evDone(x, e.id) ? ' done' : ''}">${esc(e.title)}</span>`).join('')}
          ${tasks.map(t => `<span class="cal-ev c-purple pl-task${t.done ? ' done' : ''}" data-drag="task" data-id="${t.id}" data-from="${x}">${esc(t.title)}</span>`).join('')}
          ${soon.map(r => `<span class="cal-ev c-purple pl-task">${esc(r.title)}</span>`).join('')}
          <span class="cal-dots">${[...ev.map(evColor), ...[...tasks, ...soon].map(() => 'c-purple')].slice(0, 4).map(c => `<span class="dot ${c}"></span>`).join('')}</span>
        </button>`;
      }).join('')}
    </div></div>`;
}

// What stands big on Today's line: the one thing to do and the one after it, so nothing has to be kept in the head.
// Calendar items have no length, so one counts as "now" for 90 minutes; an unticked one is gone after that, a task stays.
function nowNext(d, time) {
  const min = t => +t.slice(0, 2) * 60 + +t.slice(3, 5), by = (a, b) => a.time.localeCompare(b.time);
  const tasks = (state.days[d]?.tasks ?? []).filter(t => !t.done).map(t => ({ kind: 'task', id: t.id, title: t.title, time: t.remind || t.at }));
  const timed = [...eventsOn(d).filter(e => e.time && !e.yearly && !evDone(d, e.id)).map(e => ({ kind: 'ev', id: e.id, title: e.title, time: e.time })), ...tasks.filter(t => t.time)].sort(by);
  const past = timed.filter(x => x.time <= time), soon = timed.find(x => x.time > time);
  const on = past.filter(x => min(time) - min(x.time) < 90).at(-1);
  const list = [on, ...past.filter(x => x !== on && x.kind === 'task'), ...tasks.filter(t => !t.time)].filter(Boolean);
  return { now: list[0], next: soon ?? list[1] };
}
// The day on one hand-drawn line: calendar items and tasks in time order, then tasks without a time. `drawLine` draws it.
// What the owner is doing at the moment is written at the "now" point (the Telegram bot writes the same lines, `busy`);
// nothing is counted. state.doing[date] = [{ id, at, text }]
function lineCard(d) {
  const today = todayISO(), time = new Date().toTimeString().slice(0, 5), now = d === today ? nowNext(d, time).now : null;
  const big = (kind, html, id) => now?.kind === kind && now.id === id ? `<div class="dl-big">${html}</div>` : html;
  const tasks = dayTasks(d), timed = t => t.remind || t.at, task = t => big('task', taskRow(t, d), t.id);
  const ev = e => big('ev', `<div class="list-row dl-ev${evDone(d, e.id) ? ' done' : ''}">${evCheck(d, e) || `<span class="dl-dot ${evColor(e)}"></span>`}
      <a class="grow" href="#calendar" data-act="cal-pick" data-date="${d}">${e.yearly ? '🎂 ' : ''}${esc(e.title)}</a>${e.time ? `<time>${esc(e.time)}</time>` : ''}</div>`, e.id);
  const all = shownOn(d), rows = [...all.filter(e => e.time).map(e => ({ time: e.time, html: ev(e) })), ...tasks.filter(timed).map(t => ({ time: timed(t), html: task(t) })),
    ...(state.doing?.[d] ?? []).map(x => ({ time: x.at, html: `<div class="list-row did"><span class="dl-dot"></span><span class="grow hand">${esc(x.text)}</span><time>${esc(x.at)}</time>
      <button class="icon-btn danger" data-act="delete-doing" data-date="${d}" data-id="${x.id}" title="Delete" aria-label="Delete">${ICON.del}</button></div>` }))].sort((a, b) => a.time.localeCompare(b.time));
  if (d === today) {
    const at = rows.findIndex(r => r.time > time);
    rows.splice(at < 0 ? rows.length : at, 0, { html: `<form class="dl-now" data-form="add-doing"><time>${time}</time><input type="text" name="title" class="hand" placeholder="What are you doing?" aria-label="What are you doing right now?" autocomplete="off"><button class="btn">Save</button></form>` });
  }
  const free = tasks.filter(t => !timed(t)), left = free.filter(t => !t.done || t.id === ui.kept), fin = free.filter(t => !left.includes(t)), soon = comingUp(d);
  return `<section class="t-tasks">
    <div class="strip"><button class="icon-btn" data-act="day" data-step="-7" title="Week before" aria-label="Week before">${ICON.prev}</button>
      ${weekDays(d).map(x => `<button class="${x === d ? 'on' : ''}${x === today ? ' now' : ''}" data-act="pl-open" data-date="${x}" aria-label="${fmt(x)}"${x === d ? ' aria-current="date"' : ''}><span>${fmt(x, { weekday: 'short' }).slice(0, 2)}</span><b>${x === d ? handCircle() : ''}${parse(x).getDate()}</b></button>`).join('')}
      <button class="icon-btn" data-act="day" data-step="7" title="Week after" aria-label="Week after">${ICON.next}</button></div>
    ${d === today ? '' : `<div class="row dl-day"><h2 class="section-title grow">${fmt(d)}</h2><button class="btn ghost" data-act="day" data-step="0">Today</button></div>`}
    <div class="dl"><svg aria-hidden="true"><path/><path class="ink"/><circle r="5.5"/></svg>
      ${all.filter(e => !e.time).map(ev).join('')}
      ${all.length || tasks.length ? '' : `<button class="dl-free" data-act="add"><span class="dl-dot"></span><span class="hand">A free day</span><span class="muted small">Enjoy it, or tap to add something.</span></button>`}
      ${rows.map(r => r.html).join('')}
      ${left.length && rows.some(r => r.time) ? '<div class="dl-label muted small">Any time</div>' : ''}
      ${left.map(task).join('')}
      ${fin.length ? `<button class="dl-fold muted small" data-act="fold" aria-expanded="${!ui.fold}">${ui.fold ? `${fin.length} done` : 'Hide what is done'}</button>${ui.fold ? '' : fin.map(task).join('')}` : ''}
      ${soon ? `<div class="list-row dl-next muted"><span class="dl-dot"></span><span class="grow">${fmt(soon.day, { weekday: 'long' })}: ${esc(soon.title)}</span>${soon.time ? `<time>${esc(soon.time)}</time>` : ''}</div>` : ''}
    </div>
    <div class="dl-more"><button class="link" data-act="add">Add something</button><button class="link" data-act="pl-view" data-v="week">Week</button><button class="link" data-act="pl-view" data-v="month">Month</button></div>
  </section>`;
}
// The next one-off thing of the coming week (no classes or workdays) or a planned task: the line runs on towards it.
function comingUp(d) {
  for (let i = 1; i <= 7; i++) {
    const day = addDays(d, i), e = shownOn(day).find(e => !e.weekly && !e.workdays) ?? state.days[day]?.tasks?.find(t => !t.done);
    if (e) return { day, title: e.title, time: e.time ?? e.remind };
  }
}
// One wobbly line from the first thing to the last, inked up to now. Measured from the page, so it is drawn after every redraw.
function drawLine() {
  const box = document.querySelector('.dl'), sky = document.querySelector('.sky'), strip = document.querySelector('.strip');
  if (sky) sky.style.height = strip ? strip.getBoundingClientRect().top + scrollY - 4 + 'px' : ''; // the hills end where the day begins
  if (!box) return;
  const top = box.getBoundingClientRect().top, mid = el => { const r = el.getBoundingClientRect(); return r.top + r.height / 2 - top; };
  const ys = [...box.querySelectorAll('.task-head .check > input, .ev-check > input, .dl-dot')].map(mid), nowEl = box.querySelector('.dl-now time');
  const x = 15, [line, ink, tip] = box.querySelector('svg').children, first = ys[0] ?? 40, last = ys.at(-1) ?? 40;
  let p = `M${x + 15} ${first - 40}C${x + 2} ${first - 54} ${x - 13} ${first - 42} ${x - 6} ${first - 32}S${x + 12} ${first - 36} ${x + 3} ${first - 42}S${x} ${first - 18} ${x} ${first}`;
  ys.slice(1).forEach((b, i) => { const a = ys[i], k = i % 2 ? -5 : 5; p += `C${x + k} ${a + (b - a) * .35} ${x - k} ${a + (b - a) * .65} ${x} ${b}`; });
  if (nowEl && mid(nowEl) > last) p += `C${x + 4} ${last + 12} ${x - 4} ${mid(nowEl) - 12} ${x} ${mid(nowEl)}`;
  p += 'c0 13 4 19 13 19';
  line.setAttribute('d', p); ink.setAttribute('d', p);
  const len = ink.getTotalLength(), to = nowEl ? mid(nowEl) : ui.day < todayISO() ? Infinity : -1;
  let n = to < 0 ? 46 : 60;
  if (to > 0) while (n < len && ink.getPointAtLength(n).y < to) n += 2;
  const at = ink.getPointAtLength(n);
  tip.style.display = nowEl ? '' : 'none';
  tip.setAttribute('cx', at.x); tip.setAttribute('cy', at.y);
  ink.style.strokeDasharray = `${n} ${len}`;
  if (!document.getElementById('page').matches('.enter')) return;
  move(ink, { strokeDasharray: [`0 ${len}`, `${n} ${len}`] }, 1500);
  move(tip, { opacity: [0, 0, 1], offset: [0, .8, 1] }, 1500);
}

// Calendar: a pencil line wanders through the days that are over, row after row, in uneven waves with a loop where nobody expects it (a tangle was too much for the owner, even waves were too tidy); the days it has
// passed turn grey, then today is scribbled round. The owner drew this by hand on 2027-01-01. It plays when Plan or another month opens.
let lived = {};
function drawLived() {
  const grid = document.querySelector('.cal-card:not(.pl-month) .cal-grid');
  if (!grid) return void (lived = {});
  const key = ui.calMonth + todayISO();
  if (lived.key !== key) lived = { key, at: performance.now() };
  grid.querySelector('.lived')?.remove();
  const small = innerWidth <= 760, rows = new Map(), paths = [];
  let seed = 1, t = 350; // set for every row, so a row is always drawn the same way
  const rnd = (a, b) => a + (b - a) * ((seed = seed * 16807 % 2147483647) / 2147483647);
  // a smooth curve through the points, as many short steps
  const curve = p => p.slice(0, -1).flatMap((b, i) => {
    const a = p[i - 1] ?? b, c = p[i + 1], d = p[i + 2] ?? c;
    return Array.from({ length: 14 }, (_, k) => { const s = k / 14; return [0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * s + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * s * s + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * s ** 3)); });
  });
  const add = (p, speed, cls) => {
    const sum = [0]; p.slice(1).forEach((q, i) => sum.push(sum[i] + Math.hypot(q[0] - p[i][0], q[1] - p[i][1])));
    const ms = sum.at(-1) / speed;
    paths.push(`<path class="${cls}" pathLength="1" style="--d:${t | 0}ms;--t:${ms | 0}ms" d="M${p.map(q => q.map(n => n.toFixed(1)).join(' ')).join('L')}"/>`);
    const began = t; t += ms + 60;
    return i => began + sum[i] / speed;
  };
  for (const d of grid.querySelectorAll('.cal-day:not(.empty)')) (rows.get(d.offsetTop) ?? rows.set(d.offsetTop, []).get(d.offsetTop)).push(d);
  const speed = small ? 1.05 : 2;
  for (const [top, days] of rows) {
    seed = (+ui.calMonth.replace('-', '') * 31 + days[0].dataset.date.slice(-2) * 977) % 99991 + 1; rnd(0, 1);
    const w = days[0].offsetWidth, r = Math.min(w, 84), y0 = top + 25, y1 = top + Math.min(days[0].offsetHeight - 7, small ? 96 : 122);
    const from = days[0].offsetLeft + 8, n = days.length, raw = [];
    // a wave whose length and height keep changing; where the pencil also leans sideways enough (lean), the wave closes into a loop, up or down
    const swing = (...of) => { const all = of.map(([f, size]) => [f * rnd(.85, 1.15) * 2 * Math.PI, size, rnd(0, 7)]); return u => all.reduce((s, [f, size, at]) => s + size * Math.sin(f * u + at), 0); };
    const late = swing([.23, .9], [.47, .5]), high = swing([.31, .2], [.63, .16]), lean = swing([.19, .3], [.43, .36]), drift = swing([.27, .16]), at = rnd(0, 6);
    for (let u = 0; u <= n; u += .004) {
      const edge = Math.min(1, u / .6, (n - u) / .6), q0 = at + 4.9 * u + late(u);
      const q = [Math.max(from - 2, Math.min(from + w * n - 14, from + (w * n - 16) * u / n + r * lean(u) * Math.cos(q0) * edge)), (y0 + y1) / 2 + (y1 - y0) / 2 * ((.62 + high(u)) * Math.sin(q0) + drift(u))];
      if (!raw.length || Math.hypot(q[0] - raw.at(-1)[0], q[1] - raw.at(-1)[1]) >= 2) raw.push(q);
    }
    const p = raw.map((_, i) => { const near = raw.slice(Math.max(0, i - Math.min(i, 7)), i + Math.min(i, 7) + 1); return [0, 1].map(j => near.reduce((s, q) => s + q[j], 0) / near.length); }); // no sharp corners, a hand rounds them
    const past = days.filter(d => d.classList.contains('past'));
    if (!past.length) continue;
    const stop = past.at(-1).offsetLeft + w - 7, cut = past.length < n ? p.findIndex(q => q[0] > stop) : -1, line = cut > 0 ? p.slice(0, cut) : p;
    const when = add(line, speed, '');
    for (const d of past) d.style.setProperty('--d', (when(Math.max(0, line.findIndex(q => q[0] > d.offsetLeft + w * .55))) | 0) + 'ms');
  }
  const num = grid.querySelector('.today .num');
  if (num) {
    const g = grid.getBoundingClientRect(), b = num.getBoundingClientRect(), cx = b.left - g.left + b.width / 2, cy = b.top - g.top + b.height / 2, R = small ? 17 : 20;
    const p = [[cx - R * 1.35, cy + R * .1]];
    for (let k = 0; k < 27; k++) { const q = -2.7 + k * .78, s = R * (1.16 - k * .008) * rnd(.86, 1.1); p.push([cx + s * Math.cos(q) * 1.08 + rnd(-1, 1), cy + s * Math.sin(q) + rnd(-1, 1)]); }
    add(curve(p), speed * .75, 'round');
  }
  if (!paths.length) return;
  const ago = performance.now() - lived.at;
  grid.classList.toggle('drawing', ago < t + 400);
  grid.style.setProperty('--ago', -Math.round(ago) + 'ms'); // a redraw in the middle goes on from where it was
  grid.insertAdjacentHTML('beforeend', `<svg class="lived" aria-hidden="true">${paths.join('')}</svg>`);
}

// Sub-goals: goal.steps = [{ id, title, done }]. With them the bar shows them, without them the linked habit.
function goalSteps(g) {
  const all = g.steps ?? [];
  return all.length ? { done: all.filter(s => s.done).length, plan: all.length } : null;
}
// A goal can lean on a habit: how many of this month's planned days it was done.
function goalHabit(g) {
  const h = state.habits.find(h => h.id === g.habit);
  return h ? habitCount(h, todayISO().slice(0, 8) + '01') : null;
}

function goalTag(g) {
  if (g.done) return '<span class="tag c-teal">Done</span>';
  if (!g.deadline) return '<span class="tag">No deadline</span>';
  const left = daysBetween(todayISO(), g.deadline);
  if (left < 0) return `<span class="tag c-red">${-left} days late</span>`;
  if (left === 0) return '<span class="tag c-red">Today</span>';
  return `<span class="tag ${left <= 14 ? 'c-orange' : 'c-purple'}">${left} days left</span>`;
}

function goalsMiniCard() {
  const active = state.goals.filter(g => !g.done).sort((a, b) => (a.deadline || '9999').localeCompare(b.deadline || '9999'));
  return `<section class="card t-goals">
    ${cardHead('Goals', `<a class="link" href="#goals">All goals ${ICON.arrow}</a>`)}
    ${active.length ? active.slice(0, 3).map(g => `<a class="goal-mini" href="#goals"><span class="row"><span class="grow">${esc(g.title)}</span><span class="muted small">${goalNext(g)}</span></span>${goalRoad(g)}</a>`).join('') : '<div class="empty">No goals yet. <a href="#goals">Add your first goal</a>.</div>'}
  </section>`;
}

function habitsMiniCard(d) {
  const list = habitsOn(d), done = list.filter(h => habitDone(d, h.id)).length;
  const streaks = streakBadges();
  return `<section class="card t-habits">
    ${cardHead('Habits', `<a class="link" href="#habits">Open ${ICON.arrow}</a>`)}
    ${list.length ? `<div class="pills">${list.map(h => `
        <button class="pill ${habitDone(d, h.id) ? 'done' : ''}${just('h' + h.id)}" style="--hc:${h.color}" data-act="toggle-habit" data-id="${h.id}" data-date="${d}"${d > todayISO() ? ' disabled title="You can tick it on the day"' : ''}>
          <span class="habit-fill"></span><span data-text="${h.id}">${esc(h.title)}</span></button>`).join('')}</div>`
      : `<div class="empty">${state.habits.length ? 'No habits planned for this day.' : 'No habits yet. <a href="#habits">Add your daily routine</a>.'}</div>`}
    ${list.length || streaks ? `<div class="muted small streak-line">${list.length ? `<span>${done} of ${list.length} done</span>` : ''}${streaks}</div>` : ''}
  </section>`;
}

// Tasks, habits and routine items of a day: done against planned.
function dayKinds(day) {
  const tasks = state.days[day]?.tasks ?? [], log = state.habitLog[day], today = todayISO();
  const rest = paused(day), routine = eventsOn(day).filter(e => !e.yearly && (!rest || evDone(day, e.id)));
  return [
    { done: tasks.filter(t => t.done).length, plan: tasks.filter(t => t.done || !rest).length },
    { done: habitsDoneCount(day), plan: rest ? habitsDoneCount(day) : log?.total ?? (day <= today ? habitsOn(day).length : 0) },
    { done: routine.filter(e => evDone(day, e.id)).length, plan: routine.length },
  ];
}

// What got done each day this week: tasks, habits and routine items, against what was planned.
function weekDoneCard(d) {
  const mon = mondayOf(d), today = todayISO();
  const days = Array.from({ length: 7 }, (_, i) => addDays(mon, i)).map(day => {
    const kinds = dayKinds(day);
    return { day, kinds, done: kinds.reduce((a, k) => a + k.done, 0), plan: kinds.reduce((a, k) => a + k.plan, 0) };
  });
  const max = Math.max(1, ...days.map(x => Math.max(x.plan, x.done)));
  const past = days.filter(x => x.day <= today), plan = past.reduce((a, x) => a + x.plan, 0), done = past.reduce((a, x) => a + x.done, 0);
  const names = ['Tasks', 'Habits', 'Routine'];
  const sum = k => past.reduce((a, x) => a + x.kinds[k].done, 0) + '/' + past.reduce((a, x) => a + x.kinds[k].plan, 0);
  return `<section class="card wd-card">
    ${cardHead('This week', `<span class="muted small">${plan ? Math.round(done / plan * 100) + '% done' : 'Nothing planned yet'}</span>`)}
    <div class="wd-plot">${days.map(x => `<button class="wd-col${x.day === today ? ' today' : ''}" data-act="open-review" data-date="${x.day}" title="${fmt(x.day, { weekday: 'long', day: 'numeric', month: 'short' })}: ${x.done} of ${x.plan} done">
      <span class="wd-plan" style="height:${x.plan / max * 100}%"></span>
      <span class="wd-stack">${x.kinds.map((k, i) => k.done ? `<i style="height:${k.done / max * 100}%;background:var(--s${i + 1})"></i>` : '').join('')}</span>
    </button>`).join('')}</div>
    <div class="wd-days">${days.map(x => `<span class="${x.day === today ? 'sel' : ''}">${fmt(x.day, { weekday: 'short' }).slice(0, 2)}</span>`).join('')}</div>
    <div class="wc-legend">${names.map((n, i) => `<div><span class="k"><i style="background:var(--s${i + 1})"></i>${n}</span><span class="v">${sum(i)}</span></div>`).join('')}</div>
  </section>`;
}

function renderToday() {
  const d = ui.day;
  if (resting(d)) return restCard();
  // the quote in the banner has a line drawn under it, so it is the first thing seen on Today
  const said = todayQuote(), quote = `<p class="hand day-quote${said.length > 80 ? ' long' : ''}">${said.replace('</span>', '<svg viewBox="0 0 200 10" preserveAspectRatio="none" aria-hidden="true"><path vector-effect="non-scaling-stroke" d="M2 6C30 2 52 8 84 5S146 3 198 6"/></svg></span>')}</p>`;
  if (ui.view !== 'day') return restNote(d, todayQuote()) + plannerCard(d); // the week and the month have the page to themselves
  // Old reviews had a focus for tomorrow; now the next day's advice comes from Claude's notes.
  const prev = review(addDays(d, -1)), focus = prev.focus?.trim(), note = prev.claude?.trim().split('\n')[0].replace(/^[•\-*\s]+/, '');
  return `${quote}${restNote(d)}
    ${focus || note ? `<a class="dl-claude" href="#review" data-act="review-yesterday">${focus ? `Today's focus: <b>${esc(focus)}</b>` : `From Claude: ${esc(note.length > 90 ? note.slice(0, 88) + '…' : note)}`} ${ICON.next}</a>` : ''}
    <div class="today-grid">
      ${lineCard(d)}
      <div class="stack">
        ${habitsMiniCard(d)}
        ${notesCard()}
        ${goalsMiniCard()}
      </div>
    </div>`;
}

// Notes to self stay in sight on Today (the owner writes them down so as not to keep them in their head).
function notesCard() {
  const notes = state.notes ?? [];
  if (!notes.length) return '';
  return `<section class="card t-notes">${cardHead('Notes to self', `<a class="link" href="#notes">${notes.length > 6 ? `All ${notes.length}` : 'Edit'}</a>`)}
    <ul>${notes.slice(0, 6).map(n => `<li class="hand">${esc(n.text)}</li>`).join('')}</ul></section>`;
}

// A line to write on by hand, with a pencil; Save and the rest of the form appear once there is text.
const handLine = (ph, label) => `<div class="row"><input type="text" name="title" class="grow hand" placeholder="${ph}" aria-label="${label}" required autocomplete="off"><button class="ha-go">Save</button><span class="ha-pen">${ICON.pen}</span></div>
        <svg class="ha-line" viewBox="0 0 600 7" preserveAspectRatio="none" aria-hidden="true">${['', ' class="ink" pathLength="1"'].map(k => `<path${k} d="M1 4C60 1.5 120 5.5 190 3.5S330 1.5 400 4s140 1 199-1"/>`).join('')}</svg>`;
// ---------- Habits ----------
function renderHabits() {
  const d = ui.habitDay;
  const today = todayISO();
  // the last seven days, so yesterday is always one tap away; an older day (picked in the graph) sits in the middle
  const end = d > addDays(today, -7) ? today : addDays(d, 3);
  const week = Array.from({ length: 7 }, (_, i) => addDays(end, i - 6)), month = addDays(today, -29);
  const list = habitsOn(d), off = state.habits.filter(h => !habitOn(h, d));
  return `${resting(d) ? '' : restNote(d, todayQuote('habits'))}<div class="grid">
    ${resting(d) ? restCard() : `<section class="card">
      ${cardHead(d === today ? 'Daily routine' : fmt(d), `
        <button class="link" data-act="habit-edit">${ui.habitEdit ? 'Done' : 'Edit'}</button>`)}
      <div class="week">${week.map(w => `
        <button class="wday${w === d ? ' sel' : ''}${habitsCount(w) ? ' full' : ''}" data-act="habit-day" data-date="${w}" aria-label="${fmt(w)}${habitsCount(w) ? ', counts for the streak' : ''}">
          <span>${fmt(w, { weekday: 'short' }).slice(0, 2)}</span><b>${parse(w).getDate()}</b></button>`).join('')}
      </div>
      <div class="habits">
        ${list.map(h => `<div class="row">
          <button class="habit ${habitDone(d, h.id) ? 'done' : ''}${just('h' + h.id)}" style="--hc:${h.color}" data-act="toggle-habit" data-id="${h.id}" data-date="${d}">
            <span class="habit-fill"></span>
            <span class="grow"><span data-text="${h.id}">${esc(h.title)}</span>${h.days?.length && h.days.length < 7 ? `<span class="habit-days">${daysLabel(h)}</span>` : ''}</span>
            <span class="habit-count" title="Done in the last 30 days">${(c => c.plan ? `${c.done} of ${c.plan}` : '')(habitCount(h, month))}</span>
            <span class="habit-check"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>
          </button>
          ${ui.habitEdit ? `
            <button class="icon-btn" data-act="rename-habit" data-id="${h.id}" title="Rename">${ICON.edit}</button>
            <button class="icon-btn danger" data-act="delete-habit" data-id="${h.id}" title="Delete">${ICON.del}</button>` : ''}
        </div>`).join('')}
      </div>
      ${state.habits.length ? '<div class="muted small habit-note">Numbers: days done in the last 30.</div>' : '<div class="empty">Add the things you want to do every day.</div>'}
      ${off.length ? `<div class="muted small habits-off">Not on ${d === today ? 'today' : fmt(d, { weekday: 'long' })}: ${off.map(h => `<button class="chip" data-act="habit-menu" data-id="${h.id}" title="Change, move or delete"><span data-text="${h.id}">${esc(h.title)}</span> · ${daysLabel(h)}</button>`).join(' ')}</div>` : ''}
      <form class="habit-add" data-form="add-habit" style="--hc:${newHabitColor()}">
        ${handLine('one more habit…', 'New habit')}
        <div class="ha-days"><div>${WD.map((w, k) => `<button type="button" data-act="ha-day" data-k="${k}" aria-pressed="true" aria-label="${w}">${w.slice(0, 2)}</button>`).join('')}</div></div>
      </form>
    </section>`}

    <div class="stack">
      ${streakCard()}
      ${habitGraph()}
    </div>
  </div>`;
}

// GitHub-style grid: one square per day, darker blue = more of the routine done.
function habitGraph() {
  const today = todayISO();
  const from = addDays(today, -89), start = mondayOf(from), weeks = daysBetween(start, mondayOf(today)) / 7 + 1;
  let cols = '', months = '', lastMonth = '';
  for (let w = 0; w < weeks; w++) {
    const monday = addDays(start, w * 7);
    const mon = fmt(monday, { month: 'short' });
    months += `<span>${mon !== lastMonth && (w || fmt(addDays(monday, 14), { month: 'short' }) === mon) ? mon : ''}</span>`; // a month that is almost over at the left edge would run into the next one
    lastMonth = mon;
    let cells = '';
    for (let i = 0; i < 7; i++) {
      const d = addDays(monday, i);
      if (d > today || d < from) { cells += '<span class="gcell future"></span>'; continue; }
      const log = state.habitLog[d];
      const ratio = log?.total ? habitsDoneCount(d) / log.total : 0;
      const lvl = ratio >= 1 ? 4 : ratio > 0.66 ? 3 : ratio > 0.33 ? 2 : ratio > 0 ? 1 : 0;
      cells += `<button class="gcell l${lvl}" data-act="habit-day" data-date="${d}" title="${fmt(d, { day: 'numeric', month: 'short' })}: ${log ? habitsDoneCount(d) + ' of ' + log.total : 'nothing'} done${paused(d) ? ', paused' : ''}"></button>`;
    }
    cols += `<div class="gcol">${cells}</div>`;
  }
  const fullDays = Object.keys(state.habitLog).filter(d => d >= from && habitsComplete(d)).length;
  return `<section class="card graph-card">
    ${cardHead('Last 90 days', `<span class="muted small">${fullDays} full ${fullDays === 1 ? 'day' : 'days'}</span>`)}
    <div class="graph" style="--n:${weeks}">
      <div class="gmonths">${months}</div>
      <div class="gdays"><span></span><span>Tue</span><span></span><span>Thu</span><span></span><span>Sat</span><span></span></div>
      <div class="gbody">${cols}</div>
    </div>
    <div class="glegend">Less <span class="gcell l0"></span><span class="gcell l1"></span><span class="gcell l2"></span><span class="gcell l3"></span><span class="gcell l4"></span> More</div>
  </section>`;
}

// Short burst of paper confetti when the whole routine is done.
function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = document.createElement('canvas');
  c.className = 'confetti';
  c.width = innerWidth; c.height = innerHeight;
  document.body.appendChild(c);
  const ctx = c.getContext('2d');
  const colors = state.habits.map(h => h.color).concat('#3451b2', '#e8c547');
  const bits = Array.from({ length: 140 }, () => ({
    x: innerWidth / 2, y: innerHeight * 0.45, vx: (Math.random() - 0.5) * 16, vy: -Math.random() * 15 - 4,
    r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.3, w: 6 + Math.random() * 6, color: colors[Math.floor(Math.random() * colors.length)],
  }));
  const t0 = performance.now();
  (function frame(now) {
    ctx.clearRect(0, 0, c.width, c.height);
    bits.forEach(b => {
      b.vy += 0.45; b.vx *= 0.99; b.x += b.vx; b.y += b.vy; b.r += b.vr;
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.r);
      ctx.fillStyle = b.color; ctx.fillRect(-b.w / 2, -b.w / 4, b.w, b.w / 2); ctx.restore();
    });
    if (now - t0 < 2200) requestAnimationFrame(frame); else c.remove();
  })(t0);
}

// ---------- Calendar ----------
// Days marked with a heart, newest first, with their photo if there is one.
function favDaysCard() {
  const favs = Object.keys(state.dayInfo ?? {}).filter(d => state.dayInfo[d].fav).sort().reverse();
  if (!favs.length) return '';
  return `<section class="card">
    ${cardHead('Favourite days', `<span class="fav-count">${ICON.heart}${favs.length}</span>`)}
    <div class="fav-days">${favs.map(d => `<button class="fav-day${dayInfo(d).photo ? ' has-photo' : ''}" data-act="cal-pick" data-date="${d}"${dayInfo(d).photo ? ` style="--photo:url('${dayInfo(d).photo}')"` : ''}>
      <b>${parse(d).getDate()}</b><span>${fmt(d, { month: 'short', year: 'numeric' })}</span>
    </button>`).join('')}</div>
  </section>`;
}

const KINDS = { event: 'Once', weekly: 'Every week', workdays: 'Every workday', birthday: 'Every year' };
const kindOf = e => e?.yearly ? 'birthday' : e?.weekly ? 'weekly' : e?.workdays ? 'workdays' : 'event';
const kindFlags = k => ({ yearly: k === 'birthday', weekly: k === 'weekly', workdays: k === 'workdays' });
const kindSelect = e => `<select name="kind" aria-label="How often">${Object.entries(KINDS).map(([k, v]) => `<option value="${k}" ${k === kindOf(e) ? 'selected' : ''}>${v}</option>`).join('')}</select>`;
// Edit a calendar item in place. A repeating one changes on all its days; the workday that differs each week changes only its name.
function eventForm(e) {
  return `<form class="form-row edit-event" data-form="edit-event" data-id="${e.id}"${e.isAlt ? ' data-alt="1"' : ''}>
    <input type="text" name="title" value="${esc(e.title)}" aria-label="Title" required autocomplete="off">
    ${e.isAlt ? '' : `${timePicker({ value: e.time || '' })}
    ${repeats(e) ? '' : datePicker({ name: 'date', value: e.date, clear: false })}
    ${kindSelect(e)}`}
    <button class="btn">Save</button><button class="btn ghost" type="button" data-act="edit-event">Cancel</button>
    ${repeats(e) ? `<span class="muted small edit-note">${e.isAlt ? 'Changes the name on every such day.' : `Changes it ${repeats(e)}, past days too.`}</span>` : ''}
  </form>`;
}

function renderCalendar() {
  const [y, m] = ui.calMonth.split('-').map(Number);
  const first = new Date(y, m - 1, 1);
  // Only this month's days; empty cells before the 1st so it lands on the right weekday.
  const cells = Array((first.getDay() + 6) % 7).fill(null);
  const daysInMonth = new Date(y, m, 0).getDate();
  for (let i = 1; i <= daysInMonth; i++) cells.push(iso(new Date(y, m - 1, i)));
  while (cells.length % 7) cells.push(null);
  const today = todayISO();
  const sel = ui.calDay;
  const selEvents = shownOn(sel);

  return `<div class="grid cal-layout">
    <section class="card cal-card">
      <div class="cal-head">
        <h2 class="cal-title">${first.toLocaleDateString('en-GB', { month: 'long' })} <span>${y}</span></h2>
        <div class="date-nav">
          <button class="icon-btn" data-act="cal-month" data-step="-1" title="Previous month">${ICON.prev}</button>
          ${ui.calMonth !== today.slice(0, 7) ? '<button class="btn ghost" data-act="cal-month" data-step="0">Today</button>' : ''}
          <button class="icon-btn" data-act="cal-month" data-step="1" title="Next month">${ICON.next}</button>
        </div>
      </div>
      <div class="cal-grid">
        ${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => `<div class="cal-dow">${d}</div>`).join('')}
        ${cells.map((d, i) => {
          if (!d) return '<span class="cal-day empty"></span>';
          const ev = shownOn(d);
          const info = dayInfo(d);
          const cls = ['cal-day', d === today && 'today', d === sel && 'selected', d < today && 'past', i % 7 > 4 && 'weekend', info.photo && 'has-photo'].filter(Boolean).join(' ');
          return `<button class="${cls}" data-act="cal-pick" data-date="${d}" ${info.photo ? `style="--photo:url('${info.photo}')"` : ''}>
            <span class="num">${parse(d).getDate()}</span>
            ${info.fav ? `<span class="cal-fav${just('fav' + d)}" title="Favourite day">${ICON.heart}</span>` : ''}
            ${ev.map((e, k) => `<span class="cal-ev ${evColor(e)}${evDone(d, e.id) ? ' done' : ''}${k > 2 ? ' extra' : ''}" title="${e.time ? esc(e.time) + ' ' : ''}${esc(e.title)}">${esc(e.title)}</span>`).join('')}
            ${ev.length > 3 ? `<span class="cal-more">+${ev.length - 3}</span>` : ''}
          </button>`;
        }).join('')}
      </div>
    </section>

    <div class="stack">
      <section class="card">
        ${dayInfo(sel).photo ? `<img class="day-photo" src="${dayInfo(sel).photo}" alt="">` : ''}
        <div class="day-big">
          <span class="day-num">${parse(sel).getDate()}</span>
          <span class="grow"><b class="day-name">${fmt(sel, { weekday: 'long' })}</b><br><span class="muted">${fmt(sel, { month: 'long', year: 'numeric' })}</span></span>
          ${favBtn(sel)}
          ${dayInfo(sel).photo
            ? `<button class="icon-btn" data-act="day-nophoto" data-date="${sel}" title="Remove the photo">${ICON.nophoto}</button>`
            : `<button class="icon-btn" data-act="day-photo" data-date="${sel}" title="Add a photo to this day">${ICON.photo}</button>`}
        </div>
        ${selEvents.length ? selEvents.map(e => ui.editEv === e.id ? eventForm(e) : `<div class="list-row">
            ${evCheck(sel, e)}
            <span class="time">${e.time ? esc(e.time) : 'all day'}</span>
            <span class="dot ${evColor(e)}"></span>
            <span class="grow">${esc(e.title)}${repeats(e) ? ` <span class="muted small">${repeats(e)}</span>` : ''}${evWhy(sel, e)}${e.holiday ? `<br><span class="muted small">${paused(sel) ? 'Streaks are safe' : 'Streaks count'}</span>` : ''}</span>
            ${e.holiday ? `<button class="switch" role="switch" data-act="chill" data-date="${sel}" aria-checked="${paused(sel)}">Chill day<i></i></button>` : `<button class="icon-btn" data-act="edit-event" data-id="${e.id}" title="Edit">${ICON.edit}</button>
            <button class="icon-btn danger" data-act="delete-event" data-id="${e.id}" data-date="${sel}" title="${repeats(e) ? 'Remove from this day only' : 'Delete'}">${ICON.del}</button>`}
          </div>`).join('') : '<div class="empty">Nothing planned for this day.</div>'}
        <form class="habit-add ev-add" data-form="add-event">
          ${handLine('add to this day…', 'Add to this day')}
          <div class="ha-more row">${timePicker()}${kindSelect()}</div>
        </form>
      </section>

      ${favDaysCard()}
    </div>
  </div>`;
}

// A date picker in the same style as the calendar. The chosen date goes into a hidden input,
// which fires "change" like a normal date field, so the existing handlers keep working.
function datePicker({ name = '', value = '', act = '', id = '', placeholder = 'Pick a date', clear = true, icon = false, right = false }) {
  return `<div class="dp${icon ? ' dp-icon' : ''}${right ? ' right' : ''}" data-month="${(value || todayISO()).slice(0, 7)}" data-clear="${clear ? 1 : ''}">
    <input type="hidden" ${name ? `name="${name}"` : ''} value="${value}" ${act ? `data-act="${act}"` : ''} ${id ? `data-id="${id}"` : ''}>
    <button type="button" class="${icon ? 'icon-btn' : 'tp-btn'}" data-act="dp-open" title="Pick a date">${ICON.cal}${icon ? '' :
      `<span class="dp-label" data-ph="${placeholder}">${value ? fmt(value, { day: 'numeric', month: 'short', year: 'numeric' }) : placeholder}</span>`}</button>
    <div class="dp-pop"></div>
  </div>`;
}
function dpDraw(dp) {
  const [y, m] = dp.dataset.month.split('-').map(Number);
  const val = dp.querySelector('input').value, today = todayISO();
  const first = new Date(y, m - 1, 1), n = new Date(y, m, 0).getDate();
  let cells = '<span></span>'.repeat((first.getDay() + 6) % 7);
  for (let i = 1; i <= n; i++) {
    const d = iso(new Date(y, m - 1, i));
    cells += `<button type="button" class="${d === val ? 'on' : ''}${d === today ? ' today' : ''}" data-act="dp-pick" data-date="${d}">${i}</button>`;
  }
  dp.querySelector('.dp-pop').innerHTML = `
    <div class="dp-head"><b>${first.toLocaleDateString('en-GB', { month: 'long' })} <span>${y}</span></b>
      <button type="button" class="icon-btn" data-act="dp-month" data-step="-1">${ICON.prev}</button>
      <button type="button" class="icon-btn" data-act="dp-month" data-step="1">${ICON.next}</button></div>
    <div class="dp-grid">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(x => `<i>${x}</i>`).join('')}${cells}</div>
    <div class="dp-foot">${dp.dataset.clear ? '<button type="button" data-act="dp-pick" data-date="">Clear</button>' : '<span></span>'}
      <button type="button" data-act="dp-pick" data-date="${today}">Today</button></div>`;
}

// A small time picker: tap an hour, then minutes. Keeps the value in a hidden "time" input.
function timePicker({ value = '', act = '', kind = '', id = '', ph = 'Any time' } = {}) {
  const [vh, vm] = value ? value.split(':') : [];
  const hours = Array.from({ length: 24 }, (_, i) => pad(i));
  const mins = Array.from({ length: 12 }, (_, i) => pad(i * 5));
  return `<div class="tp${value ? ' set' : ''}"${value ? ` data-h="${vh}" data-m="${vm}"` : ''}>
    <input type="hidden" name="time" value="${esc(value)}"${act ? ` data-act="${act}" data-kind="${kind}" data-id="${id}"` : ''}>
    <button type="button" class="tp-btn" data-act="tp-open"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg><span class="tp-label" data-ph="${ph}">${value || ph}</span></button>
    <div class="tp-pop">
      <div class="tp-cols">
        <div><div class="eyebrow">Hour</div><div class="tp-list">${hours.map(h => `<button type="button" data-act="tp-h" data-v="${h}">${h}</button>`).join('')}</div></div>
        <div><div class="eyebrow">Min</div><div class="tp-list">${mins.map(m => `<button type="button" data-act="tp-m" data-v="${m}">${m}</button>`).join('')}</div></div>
      </div>
      <button type="button" class="tp-clear" data-act="tp-clear">${ph === 'Any time' ? 'No time' : 'Clear'}</button>
    </div>
  </div>`;
}
function tpUpdate(tp) {
  const { h, m } = tp.dataset;
  tp.querySelector('input').value = h ? `${h}:${m || '00'}` : '';
  const label = tp.querySelector('.tp-label');
  label.textContent = h ? `${h}:${m || '00'}` : label.dataset.ph;
  tp.classList.toggle('set', !!h);
  tp.querySelectorAll('[data-act="tp-h"]').forEach(b => b.classList.toggle('on', b.dataset.v === h));
  tp.querySelectorAll('[data-act="tp-m"]').forEach(b => b.classList.toggle('on', b.dataset.v === (m || (h ? '00' : ''))));
}

// ---------- Goals ----------
// A goal is a road to its star: sub-goals are stops on it, a linked habit moves a dot along it.
function goalRoad(g) {
  const steps = goalSteps(g), bar = steps ?? (g.done ? null : goalHabit(g)), n = steps && bar.plan <= 9 ? bar.plan : 0, waves = Math.max(n, n ? 4 : 10), W = 288 / waves;
  let d = 'M6 20';
  for (let i = 0; i < waves; i++) { const a = 6 + i * W, y = i % 2 ? 28 : 12; d += `C${a + W * .35} ${y} ${a + W * .65} ${y} ${a + W} 20`; }
  const spot = f => { const k = f * waves, i = Math.min(waves - 1, Math.floor(k)), t = k - i, u = 3 * t * (1 - t); return [6 + W * (i + .35 * u * (1 - t) + .65 * u * t + t ** 3), 20 + (i % 2 ? 8 : -8) * u]; };
  const dot = (f, on) => { const [x, y] = spot(f); return `<circle class="${on ? 'y' : ''}" r="4.6" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}"/>`; };
  const share = g.done ? 1 : !bar?.plan ? 0 : bar.done >= bar.plan ? 1 : n ? Math.max(0, (bar.done - .5) / n) : bar.done / bar.plan;
  return `<svg class="road" viewBox="0 0 300 40" aria-hidden="true"><path d="${d}"/>${share ? `<path class="ink" pathLength="1" d="${d}" style="stroke-dasharray:${share} 1"/>` : ''}${n ? Array.from({ length: n }, (_, i) => dot(i / n, i < bar.done)).join('') : bar ? dot(share, 1) : ''}</svg>`;
}
function goalNext(g) {
  const steps = goalSteps(g), p = !steps && goalHabit(g);
  return g.done ? 'Done' : steps ? (s => s ? `Next: ${esc(s.title)}` : 'All sub-goals done')(g.steps.find(s => !s.done)) : p ? `${p.done} of ${p.plan} ${p.plan === 1 ? 'day' : 'days'} this month` : '';
}
function goalCard(g) {
  const open = ui.goalOpen === g.id || ui.stepFor === g.id, left = g.deadline && !g.done ? daysBetween(todayISO(), g.deadline) : 99;
  return `<section class="goal${g.photo ? ' card has-photo' : ''}${g.done ? ' full' : ''}" data-goal="${g.id}"${g.photo ? ` style="--photo:url('${g.photo}')"` : ''}>
    <div class="row">
      <button class="goal-open grow" data-act="goal-open" data-id="${g.id}" aria-expanded="${open}"><span class="task-title" data-text="${g.id}">${esc(g.title)}</span>${ICON.down}</button>
      <button class="icon-btn" data-act="goal-menu" data-id="${g.id}" title="Rename, photo, deadline, delete" aria-label="Goal actions">${ICON.more}</button>
    </div>
    <div class="goal-way">${goalRoad(g)}<button class="goal-star${just('g' + g.id)}" data-act="toggle-goal" data-id="${g.id}" aria-pressed="${!!g.done}" title="${g.done ? 'Not done yet' : 'I did it'}" aria-label="${g.done ? 'Not done yet' : 'Mark the goal as done'}">${STAR}</button></div>
    <div class="goal-foot"><span>${goalNext(g)}</span>${left <= 14 ? goalTag(g) : `<span>${g.deadline ? fmt(g.deadline, { day: 'numeric', month: 'long', ...(g.deadline.slice(0, 4) === todayISO().slice(0, 4) ? {} : { year: 'numeric' }) }) : ''}</span>`}</div>
    ${open ? `<div class="goal-in">${g.steps?.length ? `<ul class="subtasks goal-steps">${g.steps.map(s => `<li>
        <label class="check grow ${s.done ? 'done' : ''}${just('p' + s.id)}">
          <input type="checkbox" data-act="toggle-step" data-id="${g.id}" data-sub="${s.id}" ${s.done ? 'checked' : ''}>
          <span data-text="${s.id}">${esc(s.title)}</span>
        </label>
        <button class="icon-btn" data-act="rename-step" data-id="${g.id}" data-sub="${s.id}" title="Rename" aria-label="Rename the sub-goal">${ICON.edit}</button>
        <button class="icon-btn danger" data-act="delete-step" data-id="${g.id}" data-sub="${s.id}" title="Delete" aria-label="Delete the sub-goal">${ICON.del}</button>
      </li>`).join('')}</ul>` : ''}
      ${g.done ? '' : ui.stepFor === g.id ? `<form class="add-sub add-step" data-form="add-step" data-id="${g.id}">
          <input type="text" name="title" placeholder="Sub-goal, then Enter" aria-label="Sub-goal" autocomplete="off">
        </form>` : `<button class="link step-add" data-act="step-add" data-id="${g.id}">${ICON.plus}Add a sub-goal</button>`}
      ${!g.done && state.habits.length ? `<div class="goal-habit"><select data-act="goal-habit" data-id="${g.id}" aria-label="Habit for this goal">
          <option value="">Link a habit…</option>
          ${state.habits.map(h => `<option value="${h.id}" ${h.id === g.habit ? 'selected' : ''}>${esc(h.title)}</option>`).join('')}
        </select></div>` : ''}</div>` : ''}
  </section>`;
}

// Plan: the calendar, then goals below it (they were two tabs).
function renderPlan() {
  return `${renderCalendar()}<h2 class="section-title page-section" id="sec-goals">Goals${sketch('goals')}</h2>${renderGoals()}`;
}

function renderGoals() {
  const active = state.goals.filter(g => !g.done).sort((a, b) => (a.deadline || '9999').localeCompare(b.deadline || '9999')), done = state.goals.filter(g => g.done);
  return `<div class="goals-grid">${active.map(goalCard).join('')}</div>
    ${ui.goalAdd ? `<form class="card goal-add" data-form="add-goal">
      <input type="text" name="title" placeholder="What do you want to achieve?" required autocomplete="off">
      <div class="row">
        ${datePicker({ name: 'deadline', placeholder: 'Deadline (optional)' })}
        <span class="grow"></span>
        <button type="button" class="btn ghost" data-act="goal-add">Cancel</button>
        <button class="btn">Add</button>
      </div>
    </form>` : `<button class="add-bar" data-act="goal-add">${ICON.plus}Add a goal</button>`}
    ${done.length ? `<details><summary>Completed (${done.length})</summary><div class="goals-grid">${done.map(goalCard).join('')}</div></details>` : ''}`;
}

// Vision board: photos and words that pull you forward. state.board = [{ id, photo | text }]
function renderBoard() {
  return `<form class="form-row board-add" data-form="add-words">
      <input type="text" name="title" placeholder="Words that pull you forward" aria-label="Words for the board" maxlength="140" autocomplete="off">
      <button class="btn">Add</button>
      <button class="btn ghost" type="button" data-act="board-photo">Add a photo</button>
    </form>
    ${state.board?.length ? `<div class="board">${state.board.map(b => `<figure>${b.photo ? `<img src="${b.photo}" alt="">` : `<figcaption data-text="${b.id}">${esc(b.text)}</figcaption>`}
      <button class="icon-btn" data-act="delete-board" data-id="${b.id}" title="Take off the board" aria-label="Take off the board">${ICON.del}</button></figure>`).join('')}</div>` : '<div class="empty">Empty for now. Add a photo of a place, a person or a thing you are working towards.</div>'}`;
}

// ---------- Journal, Year and Lists (under More) ----------
const PROMPTS = ["Three things I'm grateful for", 'What gave me energy this week?', 'What am I putting off, and why?', 'A letter to me in a year', 'What would make tomorrow easy?', 'Something I learned'];
const pageName = n => n.text.trim().split('\n')[0] || 'Empty page';
// Free pages, newest first: state.journal = [{ id, text, created }]
function renderJournal() {
  const all = state.journal ?? [], cur = all.find(n => n.id === ui.page) ?? all[0];
  return `<div class="row jr-tools"><button class="btn" data-act="page-new">New page</button><button class="btn ghost" data-act="page-new" data-ask="1">Give me a question</button></div>
    ${cur ? `<div class="jr">
      <nav aria-label="Pages">${all.map(n => `<button data-act="page-open" data-id="${n.id}" aria-pressed="${n === cur}"><b>${esc(pageName(n))}</b><span class="muted small">${short(n.created)}</span></button>`).join('')}</nav>
      <section class="card"><div class="card-head"><h2 class="grow">${fmt(cur.created)}</h2><button class="icon-btn danger" data-act="delete-page" data-id="${cur.id}" title="Delete this page" aria-label="Delete this page">${ICON.del}</button></div>
        <textarea class="lined hand" data-page="${cur.id}" placeholder="Write anything" aria-label="Page">${esc(cur.text)}</textarea></section>
    </div>` : '<section class="card"><div class="empty">A place to write freely. Start the first page, or ask for a question.</div></section>'}`;
}

// The year in pixels: a square per day, coloured by the stars of Review or by how much of the day got done.
function renderYear() {
  const today = todayISO(), y = ui.year ?? +today.slice(0, 4), mood = ui.by === 'mood', start = mondayOf(`${y}-01-01`);
  const days = Array.from({ length: daysBetween(`${y}-01-01`, `${y}-12-31`) + 1 }, (_, i) => addDays(`${y}-01-01`, i)), past = days.filter(d => d <= today);
  const share = d => { const k = dayKinds(d), plan = k.reduce((n, x) => n + x.plan, 0); return plan ? k.reduce((n, x) => n + x.done, 0) / plan : 0; };
  const level = d => mood ? Math.round(rating(state.reviews[d] ?? {})) : Math.min(5, Math.ceil(share(d) * 5));
  const stars = past.map(d => rating(state.reviews[d] ?? {})).filter(Boolean), col = d => Math.floor(daysBetween(start, d) / 7) + 1;
  const stats = [[past.filter(d => share(d) > 0).length, 'active days'], [stars.length ? (stars.reduce((a, b) => a + b, 0) / stars.length).toFixed(1) : '–', 'stars on average'], [streak(), 'days in a row now'], [past.filter(d => dayInfo(d).fav).length, 'favourite days']];
  return `<section class="card">
      <div class="yr-head"><div class="seg" role="group" aria-label="Colour by">${[['mood', 'Stars'], ['done', 'Done']].map(([k, n]) => `<button data-act="year-by" data-v="${k}" aria-pressed="${ui.by === k}">${n}</button>`).join('')}</div>
        <button class="icon-btn" data-act="year-go" data-year="${y - 1}" aria-label="Year before">${ICON.prev}</button><b>${y}</b><button class="icon-btn" data-act="year-go" data-year="${y + 1}" aria-label="Year after">${ICON.next}</button></div>
      <div class="yr-scroll"><div class="yr${mood ? ' by-stars' : ''}" style="--w:${col(`${y}-12-31`)}">
        ${Array.from({ length: 12 }, (_, m) => `${y}-${pad(m + 1)}-01`).map(d => `<span style="grid-column:${col(d)}/span 4">${fmt(d, { month: 'short' })}</span>`).join('')}
        ${days.map(d => { const at = `grid-column:${col(d)};grid-row:${dow(d) + 2}`;
          return d > today ? `<i class="future" style="${at}"></i>` : `<button class="l${level(d)}${d === today ? ' now' : ''}" style="${at}" data-act="open-review" data-date="${d}" title="${fmt(d)}" aria-label="${fmt(d)}"></button>`; }).join('')}
      </div></div>
      <div class="yr yr-key${mood ? ' by-stars' : ''}">${mood ? 'Rough' : 'Less'} ${[1, 2, 3, 4, 5].map(n => `<i class="l${n}"></i>`).join('')} ${mood ? 'Great' : 'More'}</div>
    </section>
    <div class="yr-stats">${stats.map(([n, t]) => `<section class="card"><b>${n}</b><span class="muted">${t}</span></section>`).join('')}</div>`;
}

// Lists without dates: state.lists = [{ id, title, items: [{ id, title, done }] }]
function renderLists() {
  const all = state.lists ?? [], ideas = ['Groceries', 'Books', 'Films', 'Wishes', 'Places', 'Packing'].filter(t => !all.some(l => l.title === t));
  return `<form class="form-row lists-add" data-form="add-list"><input type="text" name="title" placeholder="Name a new list" aria-label="Name a new list" autocomplete="off"><button class="btn">Add</button></form>
    ${ideas.length ? `<div class="chips">${ideas.map(t => `<button class="chip" data-act="list-idea" data-title="${t}">+ ${t}</button>`).join('')}</div>` : ''}
    <div class="lists">${all.map(l => `<section class="card">
      <div class="card-head"><h2 class="grow" data-text="${l.id}">${esc(l.title)}</h2><button class="icon-btn" data-act="list-menu" data-id="${l.id}" title="Rename, delete" aria-label="List actions">${ICON.more}</button></div>
      <ul class="subtasks">${[...l.items].sort((a, b) => !!a.done - !!b.done).map(x => `<li>
        <label class="check grow ${x.done ? 'done' : ''}${just('l' + x.id)}"><input type="checkbox" data-act="toggle-item" data-id="${l.id}" data-sub="${x.id}" ${x.done ? 'checked' : ''}><span>${esc(x.title)}</span></label>
        <button class="icon-btn danger" data-act="delete-item" data-id="${l.id}" data-sub="${x.id}" title="Delete" aria-label="Delete ${esc(x.title)}">${ICON.del}</button></li>`).join('')}</ul>
      <form class="add-item" data-form="add-item" data-id="${l.id}"><input type="text" name="title" placeholder="Add" aria-label="Add to ${esc(l.title)}" autocomplete="off"></form>
    </section>`).join('')}</div>`;
}

// ---------- Notes: advice from yourself, to reread when you forget ----------
// Inbox: anything dropped here (app or bot) without a day yet. Sort it later: a task for today/tomorrow, a note, or delete.
function renderInbox() {
  const items = state.inbox ?? [], tomorrow = addDays(todayISO(), 1);
  return `<section class="notes inbox">
    <div class="goal-section-head">
      <button class="icon-btn inbox-search" data-act="search" title="Search everything" aria-label="Search everything">${ICON.search}</button>
      <span class="section-sub muted">Drop anything here, from the app or the bot. Hold and drag to put what comes first on top.</span>
    </div>
    <form class="form-row notes-add" data-form="add-inbox">
      <input type="text" name="title" placeholder="Anything on your mind…" required autocomplete="off">
      <button class="btn">Add</button>
    </form>
    ${items.length ? `<ol class="inbox-list">${(ui.inboxAll ? items : items.slice(0, 9)).map(n => `<li class="inbox-item${ui.inboxOpen === n.id ? ' open' : ''}" data-id="${n.id}">
        <button class="inbox-text" data-act="inbox-open" data-id="${n.id}"><span><span class="inbox-title" data-text="${n.id}">${esc(n.text)}</span>${n.from ? ` <span class="muted small">not done ${fmt(n.from, { weekday: 'short', day: 'numeric', month: 'short' })}</span>` : ''}${n.subtasks?.length ? ` <span class="tag">${n.subtasks.length} subtask${n.subtasks.length > 1 ? 's' : ''}</span>` : ''}</span>${ICON.down}</button>
        <span class="inbox-acts">
          <button class="chip" data-act="inbox-to" data-to="${todayISO()}" data-id="${n.id}">Today</button>
          <button class="chip" data-act="inbox-to" data-to="${tomorrow}" data-id="${n.id}">Tomorrow</button>
          ${datePicker({ act: 'inbox-date', id: n.id, icon: true, right: true, clear: false })}
          <button class="chip" data-act="inbox-note" data-id="${n.id}">Note</button>
          <button class="icon-btn" data-act="inbox-menu" data-id="${n.id}" title="Edit or delete" aria-label="Edit or delete">${ICON.more}</button>
        </span>
      </li>`).join('')}</ol>${items.length > 9 ? `<button class="link show-all" data-act="inbox-all">${ui.inboxAll ? 'Show fewer' : `Show ${items.length - 9} more`}</button>` : ''}` : '<div class="empty">Empty. Nothing on your mind, or all sorted.</div>'}
  </section>
  ${renderNotes()}`;
}

function renderNotes() {
  const notes = state.notes ?? [];
  return `<section class="notes card" id="sec-notes">
    <div class="row"><h2 class="section-title grow">Notes to self</h2><button class="link" data-act="add" data-where="note">${ICON.plus}Add</button></div>
    ${notes.length ? `<ul class="note-list">${notes.map(n => `<li class="note-item"><button class="hand" data-act="note-menu" data-id="${n.id}"><span data-text="${n.id}">${esc(n.text)}</span></button></li>`).join('')}</ul>` : '<div class="empty">What you have learned about yourself. Write it down, come back when you forget.</div>'}
  </section>`;
}

// ---------- Review ----------
// Rating of the day: 0.5 to 5 stars in half steps. Old 1-5 "mood" values still count.
const rating = r => r.rating ?? r.mood ?? 0;
const ratingWord = v => !v ? 'How did the day feel?' : v <= 1 ? 'Rough' : v <= 2 ? 'Meh' : v <= 3 ? 'Okay' : v <= 4 ? 'Good' : 'Great';
const STAR = '<svg viewBox="0 0 24 24"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z"/></svg>';

// The day's routine (calendar) and habits in one card. Done ones collapse into a line of chips
// (tap to untick). What did not happen only has a tick box: nobody asks why (the owner's wish).
function dayCheckCard(d) {
  if (d > todayISO()) return '';
  const ev = eventsOn(d).filter(e => !e.yearly), hs = habitsOn(d);
  if (!ev.length && !hs.length) return '';
  const items = [
    ...ev.map(e => ({ title: e.title, time: e.time, done: evDone(d, e.id), act: 'toggle-ev', id: e.id })),
    ...hs.map(h => ({ title: h.title, done: habitDone(d, h.id), act: 'toggle-habit', id: h.id, habit: true })),
  ];
  const done = items.filter(x => x.done), left = resting(d) ? [] : items.filter(x => !x.done);
  if (resting(d) && !done.length) return '';
  const rest = paused(d);
  return `<section class="card routine">
    ${cardHead('Your day', `<span class="muted small">${rest ? `${done.length} done${holidayOff(d) ? ' · nothing is a must' : ''}` : `${done.length} of ${items.length} done`}</span>`)}
    ${left.map(x => `<div class="routine-item">
      <div class="list-row">
        <label class="check ev-check${just((x.habit ? 'h' : 'e' + d) + x.id)}" title="Done">
          <input type="checkbox" data-act="${x.act}" data-date="${d}" data-id="${x.id}"></label>
        ${x.time ? `<span class="time">${esc(x.time)}</span>` : ''}
        <span class="grow">${esc(x.title)}${x.habit ? ' <span class="muted small">habit</span>' : ''}</span>
      </div>
    </div>`).join('')}
    ${done.length ? `<div class="done-line"><span class="eyebrow">Done</span>${done.map(x => `<button class="chip on" data-act="${x.act}" data-date="${d}" data-id="${x.id}" title="Tap to untick">✓ ${esc(x.title)}</button>`).join('')}</div>` : ''}
  </section>`;
}

// Claude's Sunday review of the week (weeks[Monday].claude, written by the bot), shown on every day of that week.
function weekNote(d) {
  const mon = addDays(d, -((parse(d).getDay() + 6) % 7)), text = state.weeks?.[mon]?.claude?.trim();
  return text ? `<section class="card note">
    ${cardHead('The week from Claude', `<span class="muted small">${short(mon)} – ${short(addDays(mon, 6))}</span>`)}
    <div class="hand week-note">${esc(text).replace(/\n/g, '<br>')}</div>
  </section>` : '';
}

// Until 27 Dec 2026 Review asked these three; days that have answers still show them.
const OLD_QUESTIONS = [['good', 'What went well?'], ['wrong', 'What went wrong?'], ['change', 'What would you change?']];

// The stars of the last four weeks, one column per day. Tap a column to open that day.
function moodCard(d) {
  const days = Array.from({ length: 28 }, (_, i) => addDays(todayISO(), i - 27)).map(day => ({ day, v: rating(state.reviews[day] ?? {}) }));
  const rated = days.filter(x => x.v);
  if (rated.length < 3) return ''; // two days are not a picture yet
  const avg = rated.reduce((a, x) => a + x.v, 0) / rated.length;
  return `<section class="card mood-card">
    ${cardHead('How the days felt', `<span class="muted small">${avg.toFixed(1)} on average, ${rated.length} days</span>`)}
    <div class="mc-plot">
      <span class="mc-line" style="bottom:100%"><i>5</i></span><span class="mc-line avg" style="bottom:${avg / 5 * 100}%"><i>avg</i></span>
      ${days.map(x => { const label = `${fmt(x.day, { weekday: 'short', day: 'numeric', month: 'short' })}: ${x.v ? x.v + ' of 5' : 'not rated'}`;
        return `<button class="mc-col${x.day === d ? ' sel' : ''}" data-act="rday-set" data-date="${x.day}" title="${label}" aria-label="${label}">${x.v ? `<i style="height:${x.v / 5 * 100}%"></i>` : ''}</button>`; }).join('')}
    </div>
    <div class="mc-days muted"><span>${short(days[0].day)}</span><span>${short(days[13].day)}</span><span>Today</span></div>
  </section>`;
}

function renderReview() {
  const d = ui.reviewDay;
  const r = review(d);
  const field = (key, label, ph = '') => `<div class="q">
    <label for="f-${key}">${label}</label>
    <textarea id="f-${key}" class="lined hand" data-field="${key}" placeholder="${ph}">${esc(r[key])}</textarea></div>`;

  const v = rating(r);
  return `<div class="grid review-grid">
    <div class="stack">
    <section class="card rate-card">
      <div class="rate-day"><button class="icon-btn" data-act="rday" data-step="-1" title="Previous day" aria-label="Previous day">${ICON.prev}</button>
        <h2 class="journal-date">${fmt(d)}</h2><button class="icon-btn" data-act="rday" data-step="1" title="Next day" aria-label="Next day">${ICON.next}</button>
        <span class="grow"></span>${d === todayISO() ? '' : '<button class="link" data-act="rday" data-step="0">Today</button>'}${favBtn(d)}${datePicker({ value: d, act: 'rday-pick', clear: false, icon: true, right: true })}</div>
      <div class="stars" role="slider" tabindex="0" aria-label="How did the day feel?" aria-valuemin="0" aria-valuemax="5" aria-valuenow="${v}" data-rating="${v}">
        <div class="stars-row">${STAR.repeat(5)}</div>
        <div class="stars-fill" style="width:${v / 5 * 100}%"><div class="stars-row">${STAR.repeat(5)}</div></div>
      </div>
      <div class="rate-word hand">${ratingWord(v)}</div>
    </section>
    ${dayCheckCard(d)}
    <section class="card journal">
      ${field('note', 'What mattered today?', 'a word or a page, or nothing…')}
      ${OLD_QUESTIONS.filter(([key]) => r[key]?.trim()).map(([key, label]) => field(key, label)).join('')}
      <label class="check ready-check${just('ready' + d)}">
        <input type="checkbox" data-act="review-ready" ${r.ready ? 'checked' : ''}>
        <span>Claude, look at my day. <span class="muted">Works without writing too.</span></span>
      </label>
      ${r.ready && !r.claude?.trim() ? (botLink(d)
        ? `<div class="ready-hint hand">Claude will look at your day in a few minutes and send the advice to Telegram; it also shows up here. (Your PC needs the Habby bot running. Nothing after 10 min? <a href="${botLink(d)}" target="_blank" rel="noopener">Ask the bot yourself</a>.)</div>`
        : '<div class="ready-hint hand">Now write «розбери день» to your Habby bot in Telegram. The advice will appear below in Notes from Claude.</div>') : ''}
      <div class="muted small">Saved as you write.</div>
    </section>
    </div>

    <div class="stack">
      ${r.claude?.trim() ? `<section class="card note">
        ${cardHead('Notes from Claude')}
        <textarea class="lined hand" data-field="claude">${esc(r.claude)}</textarea>
      </section>` : ''}
      ${weekNote(d)}
      ${weekDoneCard(d)}
      ${moodCard(d)}
    </div>
  </div>`;
}

// ---------- render ----------
const PAGES = { today: renderToday, habits: renderHabits, inbox: renderInbox, plan: renderPlan, review: renderReview, journal: renderJournal, year: renderYear, lists: renderLists, board: renderBoard };
// Old tab links still work: they open the page that now holds that part.
const MOVED = { notes: 'inbox', calendar: 'plan', goals: 'plan' };

const MORE_ICON = {
  lists: '<svg viewBox="0 0 24 24"><path d="M9 6h11M9 12h11M9 18h11M4.5 6v.01M4.5 12v.01M4.5 18v.01"/></svg>',
  year: '<svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/></svg>',
  journal: '<svg viewBox="0 0 24 24"><path d="M5 4.5A1.500 1.500 0 0 1 6.500 3H19v18H6.500A1.500 1.500 0 0 1 5 19.500zM9 3v18M12.500 8H16"/></svg>',
  board: ICON.photo,
};
const MORE = { lists: 'Lists', year: 'Year', journal: 'Journal', board: 'Vision board' };

function markTab() {
  document.querySelectorAll('.tab').forEach((t, i) => {
    const on = t.dataset.tab === (ui.tab in MORE ? 'more' : ui.tab);
    t.classList.toggle('active', on);
    if (on && !glide) t.parentNode.style.setProperty('--tab', i); // the pill on the phone's bar slides here
  });
}

function render() {
  const t = todayISO();
  if ([t, addDays(t, 1), ui.day, ...(ui.view === 'week' ? weekDays(ui.day) : [])].filter(d => d >= t).map(fillRepeats).includes(true) | sweepToInbox() | fillHolidays()) save();
  markTab();
  renderTop();
  document.body.dataset.tab = ui.tab; // lets the phone layout differ per tab
  // A half-written form (a task, an event…) is put back as it was, whatever caused the redraw.
  const page = document.getElementById('page'), active = document.activeElement, forms = () => [...page.querySelectorAll('form[data-form]')];
  const drafts = forms().filter(f => f.dataset.form === 'pause' || f.querySelector('input[type="text"]')?.value.trim()), key = f => JSON.stringify({ ...f.dataset });
  const settle = motion(page);
  try { page.innerHTML = PAGES[ui.tab](); }
  catch (err) { // never a blank page: say so and offer a way out, the other pages still work
    console.error(err);
    page.innerHTML = `<section class="card"><h2>This page could not open</h2><p class="muted">Your data is safe, the other pages still work.</p>
      <div class="pf-btns"><button class="btn" data-act="reload">Reload</button><button class="btn ghost" data-act="export">Download a copy</button></div></section>`;
  }
  for (const f of drafts) {
    forms().find(x => key(x) === key(f))?.replaceWith(f);
    if (f.isConnected && f.contains(active)) active.focus({ preventScroll: true });
  }
  const yr = document.querySelector('.yr .now');
  if (yr) yr.closest('.yr-scroll').scrollLeft = yr.offsetLeft - 200;
  drawLine(); drawLived();
  settle();
  runAnims();
  ui.just = null;
}

// Each [data-anim] element remembers its last value and grows smoothly from it to data-to.
const animPrev = {};
function runAnims() {
  document.querySelectorAll('[data-anim]').forEach(el => {
    const key = el.dataset.anim, to = +el.dataset.to, from = animPrev[key] ?? 0;
    animPrev[key] = to;
    if (el.tagName === 'B') { // number counts up
      const t0 = performance.now();
      const step = now => {
        const k = Math.min(1, (now - t0) / 700);
        el.textContent = Math.round(from + (to - from) * (1 - (1 - k) ** 3)) + '%';
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      return;
    }
    el.style.setProperty('--p', from);
    requestAnimationFrame(() => requestAnimationFrame(() => el.style.setProperty('--p', to)));
  });
}

let swapTimer, enterTimer;
function route() {
  const hash = location.hash.slice(1), tab = MOVED[hash] ?? hash, shown = document.body.dataset.tab;
  ui.tab = PAGES[tab] ? tab : 'today';
  if (ui.tab === 'habits') ui.habitDay = todayISO(); // always open on today, so a tick never lands on an old day
  markTab(); // the pill sets off at once, while the old page fades
  clearTimeout(swapTimer);
  const swap = () => {
    render();
    const page = document.getElementById('page'), sec = document.getElementById('sec-' + hash);
    document.body.classList.remove('leaving');
    page.classList.add('enter'); drawLine(); // now the line draws itself
    clearTimeout(enterTimer);
    enterTimer = setTimeout(() => page.classList.remove('enter'), 1500); // only animate on tab switch, not on every click
    if (sec) sec.scrollIntoView(); else window.scrollTo(0, 0);
  };
  if (!shown || shown === ui.tab || matchMedia('(prefers-reduced-motion: reduce)').matches) return swap();
  const at = t => Object.keys(PAGES).indexOf(t);
  document.body.style.setProperty('--from', at(ui.tab) > at(shown) ? '14px' : '-14px'); // the new page comes from the side of its tab
  document.body.classList.remove('melt');
  document.body.classList.add('leaving');
  swapTimer = setTimeout(swap, 80);
}

// ---------- actions (buttons and checkboxes) ----------
// Rename in place: the text becomes a field. Enter or leaving it saves, Esc keeps the old text.
// `find` looks the item up when saving, because a sync may have replaced the data meanwhile.
let editing = false, missedRender = false; // a sync that arrives while you type is shown when you finish
function editText(id, key, find) {
  const text = document.querySelector(`[data-text="${id}"]`), item = find();
  if (!text || !item) return;
  const box = text.closest('button') ?? text, was = item[key];
  const f = Object.assign(document.createElement('textarea'), { className: 'inline-edit', rows: 1, value: was });
  f.setAttribute('aria-label', 'New text');
  const fit = () => { f.style.height = 'auto'; f.style.height = f.scrollHeight + 'px'; };
  const end = ok => {
    if (!editing) return;
    editing = false;
    const v = f.value.replace(/\s+/g, ' ').trim(), it = find();
    if (ok && v && v !== was && it) { it[key] = v; text.textContent = v; save(); }
    f.replaceWith(box); // not a redraw: it would swallow the click that ended the edit
    if (missedRender) { missedRender = false; render(); }
  };
  f.oninput = fit;
  f.onblur = () => end(true);
  f.onkeydown = e => {
    if (e.key !== 'Enter' && e.key !== 'Escape') return;
    e.preventDefault(); e.stopPropagation();
    end(e.key === 'Enter'); render();
  };
  editing = true;
  box.replaceWith(f);
  fit(); f.focus(); f.select();
}

let keptTimer;
const actions = {
  theme() {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('theme', next);
    melt(() => { document.documentElement.dataset.theme = next; Design.apply(); });
  },
  looks(el) {
    openMenu(el, Design.LIST.map(l => `<button class="look" data-act="look" data-id="${l.id}" aria-pressed="${l.id === Design.id}"><i style="--a:${l.a};--b:${l.b}"></i>${l.name}</button>`).join('') +
      `<button class="look-dark" data-act="theme">${document.documentElement.dataset.theme === 'dark' ? 'Light mode' : 'Dark mode'}</button>`);
  },
  look(el) { melt(() => { Design.set(el.dataset.id); render(); }); },
  export() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `dashboard-backup-${todayISO()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  },
  import() { document.getElementById('import-file').click(); },
  search() {
    const dlg = document.getElementById('search-dialog');
    openSheet(dlg);
    dlg.querySelector('input').select();
    showFound();
  },
  'search-close'() { closeSheet(document.getElementById('search-dialog')); },
  found(el) {
    const { to, date } = el.dataset;
    if (to === 'today') { ui.day = date; ui.view = 'day'; }
    if (to === 'journal') ui.page = el.dataset.id;
    if (to === 'review') ui.reviewDay = date;
    if (to === 'calendar') { ui.calDay = date; ui.calMonth = date.slice(0, 7); ui.editEv = null; }
    closeSheet(document.getElementById('search-dialog'));
    if (location.hash === '#' + to) route(); else location.hash = to;
  },
  name() {
    ui.pfPhoto = state.profile?.photo || '';
    document.getElementById('pf-name').value = state.profile?.name || 'L';
    paintProfilePreview();
    Copies.days().catch(() => []).then(days => {
      const el = document.getElementById('pf-days');
      el.hidden = !days.length;
      el.innerHTML = '<option value="">Earlier day…</option>' + days.reverse().map(d => `<option value="${d}">${fmt(d)}</option>`).join('');
    });
    openSheet(document.getElementById('profile-dialog'));
  },
  'pf-close'() { closeSheet(document.getElementById('profile-dialog')); },
  'pf-pick'() { document.getElementById('pf-file').click(); },
  'pf-remove'() { ui.pfPhoto = ''; paintProfilePreview(); },

  day(el) {
    const n = +el.dataset.step, d = parse(ui.day);
    ui.day = !n ? todayISO() : ui.view === 'month' ? iso(new Date(d.getFullYear(), d.getMonth() + n, 1)) : addDays(ui.day, ui.view === 'week' ? n * 7 : n);
    ui.addTo = null; render();
  },
  'pl-view'(el) { ui.view = el.dataset.v; ui.addTo = null; render(); },
  'pl-open'(el) { ui.day = el.dataset.date; ui.view = 'day'; render(); window.scrollTo(0, 0); },
  'pl-add'(el) { ui.addTo = el.dataset.date; render(); document.querySelector('.pl-col [data-form="add-task"] input')?.focus(); },
  go(el) { location.hash = el.dataset.to; },
  more(el) {
    openMenu(el, Object.entries(MORE).map(([k, n]) => `<button data-act="go" data-to="${k}">${MORE_ICON[k]}${n}</button>`).join(''));
    const m = document.querySelector('.habit-menu:not(.leaving)'), on = m.querySelector(`[data-to="${ui.tab}"]`);
    m.classList.add('more-menu');
    if (on) { m.classList.add('lit'); m.style.setProperty('--y', on.offsetTop + 'px'); } // the pill waits on the open page
  },
  rday(el) { ui.reviewDay = +el.dataset.step ? addDays(ui.reviewDay, +el.dataset.step) : todayISO(); render(); },
  // The focus card opens yesterday's review, where the focus was written.
  'review-yesterday'() { ui.reviewDay = addDays(ui.day, -1); location.hash = 'review'; return 'keep-default'; },

  'toggle-task'(el) {
    const t = findTask(el.dataset.date, el.dataset.id);
    ui.just = 't' + t.id;
    t.done = !t.done;
    t.subtasks.forEach(s => (s.done = t.done)); // checking the main task checks all subtasks
    if (ui.tab === 'today' && ui.view === 'day' && t.done) { ui.kept = t.id; clearTimeout(keptTimer); keptTimer = setTimeout(() => { ui.kept = null; renderKeep(); }, 1100); } // the tick is seen first, then the task folds away
    commit();
  },
  'toggle-sub'(el) {
    const t = findTask(el.dataset.date, el.dataset.id);
    const s = t.subtasks.find(s => s.id === el.dataset.sub);
    s.done = !s.done;
    ui.just = 's' + s.id;
    t.done = t.subtasks.every(s => s.done); // main task is done when all subtasks are
    commit();
  },
  'rename-task'(el) { const { id } = el.dataset, d = ui.day; editText(id, 'title', () => findTask(d, id)); },
  'rename-sub'(el) { const { id, sub } = el.dataset, d = ui.day; editText(sub, 'title', () => findTask(d, id)?.subtasks.find(s => s.id === sub)); },
  'delete-doing'(el) { const { date, id } = el.dataset; state.doing[date] = state.doing[date].filter(x => x.id !== id); commit(); },
  'inbox-to'(el) { inboxTo(el.dataset.id, el.dataset.to); },
  'inbox-menu'(el) {
    const id = el.dataset.id;
    openMenu(el, `${id === state.inbox[0].id ? '' : `<button data-act="inbox-first" data-id="${id}">${ICON.up}Do first</button>`}
      <button data-act="rename-inbox" data-id="${id}">${ICON.edit}Edit</button>
      <button class="danger" data-act="delete-inbox" data-id="${id}">${ICON.del}Delete</button>`);
  },
  'inbox-open'(el) { const { id } = el.dataset; ui.inboxOpen = ui.inboxOpen === id ? null : id; render(); },
  'inbox-all'() { ui.inboxAll = !ui.inboxAll; render(); },
  'note-menu'(el) {
    const id = el.dataset.id;
    openMenu(el, `<button data-act="rename-note" data-id="${id}">${ICON.edit}Edit</button><button class="danger" data-act="delete-note" data-id="${id}">${ICON.del}Delete</button>`);
  },
  // Add something (Today, Notes to self): one field, then where it goes
  add(el) {
    const dlg = document.getElementById('add-dialog'), today = todayISO(), day = ui.tab === 'today' && ui.day > today ? ui.day : today;
    const to = el.dataset.where ?? (ui.tab === 'inbox' ? 'inbox' : day), next = addDays(today, 1);
    const places = [[today, 'Today'], [next, 'Tomorrow'], ...(day > next ? [[day, fmt(day, { weekday: 'short', day: 'numeric', month: 'short' })]] : []), ['inbox', 'Inbox'], ['note', 'Note']];
    dlg.innerHTML = `<form class="card" data-form="quick" data-to="${to}"><input type="text" name="title" placeholder="What's on your mind?" aria-label="What's on your mind?" autocomplete="off">
      <div class="chips">${places.map(([k, n]) => `<button type="button" class="chip" data-act="add-to" data-to="${k}" aria-pressed="${k === to}">${n}</button>`).join('')}${datePicker({ act: 'add-date', placeholder: 'Pick a day', clear: false })}</div>
      <button class="btn">Add</button></form>`;
    openSheet(dlg);
    dlg.querySelector('input[name="title"]').focus();
  },
  'add-to'(el) {
    const f = el.closest('form');
    f.dataset.to = el.dataset.to;
    f.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', c === el));
    f.querySelector('.dp').classList.remove('set');
  },
  'ha-day'(el) { el.setAttribute('aria-pressed', el.getAttribute('aria-pressed') !== 'true'); el.closest('form').title.focus({ preventScroll: true }); },
  fold() { ui.fold = !ui.fold; render(); },
  'inbox-first'(el) {
    const n = state.inbox.find(n => n.id === el.dataset.id);
    state.inbox = [n, ...state.inbox.filter(x => x !== n)];
    commit();
  },
  'inbox-note'(el) {
    const n = state.inbox.find(n => n.id === el.dataset.id);
    (state.notes ??= []).unshift({ id: uid(), text: n.text, created: todayISO() });
    state.inbox = state.inbox.filter(x => x !== n);
    commit();
  },
  'rename-inbox'(el) { const { id } = el.dataset; editText(id, 'text', () => state.inbox.find(x => x.id === id)); },
  'delete-inbox'(el) {
    state.inbox = state.inbox.filter(n => n.id !== el.dataset.id);
    commit();
  },
  undo() {
    if (!lastDelete) return;
    const wasIll = !!illness();
    // Bring back what the delete removed, keeping anything else that changed since (sync, other edits).
    state = { ...Store.empty(), ...Store.merge(JSON.parse(lastDelete.after), JSON.parse(lastDelete.before), state) };
    lastDelete = null;
    hideToasts();
    if (!!illness() !== wasIll) { save(); smooth(); } else commit();
  },
  reload() { location.reload(); },
  'task-menu'(el) { openTaskMenu(el.closest('.task-head')); },
  'sub-add'(el) { ui.subFor = el.dataset.id; render(); document.querySelector(`.add-sub[data-id="${el.dataset.id}"] input`)?.focus(); },
  'repeat-task'(el) { // this task becomes the first of a repeating series
    const t = findTask(ui.day, el.dataset.id), r = { id: uid(), title: t.title, from: ui.day, every: el.dataset.every };
    (state.repeats ??= []).push(r);
    t.rep = r.id;
    (state.days[ui.day].repeated ??= []).push(r.id);
    toast(`Repeats ${everyLabel(r)}`, 2500);
    commit();
  },
  'move-task'(el) { moveTask(el.dataset.id, el.dataset.to); },
  'delete-repeat'(el) { // stops future copies; undone ones already made for later days (the Planner's week fills them) go too
    const { id } = el.dataset, from = ui.day > todayISO() ? ui.day : todayISO();
    state.repeats = state.repeats.filter(r => r.id !== id);
    for (const [d, day] of Object.entries(state.days)) if (d > from) day.tasks = day.tasks.filter(t => t.rep !== id || t.done);
    commit();
  },
  'delete-task'(el) {
    const t = findTask(ui.day, el.dataset.id);
    state.days[ui.day].tasks = dayTasks(ui.day).filter(x => x.id !== t.id);
    commit();
  },
  'delete-sub'(el) {
    const t = findTask(ui.day, el.dataset.id);
    t.subtasks = t.subtasks.filter(s => s.id !== el.dataset.sub);
    commit();
  },
  'toggle-habit'(el) {
    const date = el.dataset.date, id = el.dataset.id;
    if (date > todayISO()) return;
    const wasComplete = habitsComplete(date);
    const log = (state.habitLog[date] ??= { done: [], total: 0 });
    log.done = log.done.includes(id) ? log.done.filter(x => x !== id) : [...log.done, id];
    log.total = habitsOn(date).length;
    ui.just = 'h' + id;
    commit();
    if (!wasComplete && habitsComplete(date)) confetti();
  },
  'habit-day'(el) { ui.habitDay = el.dataset.date; render(); },
  'habit-edit'() { ui.habitEdit = !ui.habitEdit; render(); },
  'rename-habit'(el) { const { id } = el.dataset; editText(id, 'title', () => state.habits.find(x => x.id === id)); },
  'pause-add'() { ui.pauseAdd = !ui.pauseAdd; render(); },
  'sick-on'() {
    if (!illness()) state.pauses = sickAgain(state.pauses ?? [], todayISO());
    ui.peek = false; ui.pauseAdd = false;
    save(); smooth();
  },
  // the day you get better is still free: the plans are back, but nothing on it counts as missed
  'sick-off'() {
    state.pauses.forEach(p => { if (p.sick && p.to === OPEN) p.to = todayISO(); });
    ui.peek = false;
    save(); smooth();
    toast('Good to have you back. Today still does not count against you.', 5000);
  },
  peek() { ui.peek = !ui.peek; smooth(); },
  // asks first, in plain words, so nobody has to guess what the thermometer does
  'sick-menu'() {
    const dlg = document.getElementById('sick-dialog'), ill = illness();
    dlg.innerHTML = `<div class="card">${sketch('rest')}
      <h2 class="section-title" id="sick-title">${ill ? 'Feeling better?' : 'Feeling sick?'}</h2>
      ${ill ? `<p class="muted">Sick since ${short(ill.from)}. Your plans come back, and today still does not count against you.</p>`
        : `<ul class="sick-list"><li>Your plans are hidden until you are better.</li><li>No streak is lost.</li><li>One-off things like a dentist stay visible.</li></ul>`}
      <button class="btn" data-act="${ill ? 'sick-off' : 'sick-on'}">${ill ? "I'm better, show my plans" : "I'm sick, hide my plans"}</button>
      <button class="btn ghost" data-act="sick-close">${ill ? 'Not yet' : 'Not now'}</button></div>`;
    openSheet(dlg);
  },
  'sick-close'() { closeSheet(document.getElementById('sick-dialog')); },
  // the switch slides first, the page is redrawn after it
  chill(el) {
    const d = el.dataset.date, p = state.pauses.find(p => p.id === 'hol-' + d);
    if (!p) return;
    p.to = p.to ? '' : d;
    el.setAttribute('aria-checked', !!p.to);
    save(); setTimeout(render, 280);
  },
  'delete-pause'(el) { state.pauses = state.pauses.filter(p => p.id !== el.dataset.id); commit(); },
  'habit-menu'(el) { openHabitMenu(el); }, // habits not planned on the shown day: open their menu with a tap
  // choose the weekdays of a habit; all seven (or none) = every day
  'habit-wday'(el) {
    const h = state.habits.find(h => h.id === el.dataset.id), k = +el.dataset.k;
    const days = new Set(h.days?.length ? h.days : [0, 1, 2, 3, 4, 5, 6]);
    if (days.has(k)) { if (days.size > 1) days.delete(k); } else days.add(k);
    if (days.size === 7) delete h.days; else h.days = [...days].sort();
    el.closest('.hm-days').querySelectorAll('button').forEach(b => b.classList.toggle('on', !h.days || h.days.includes(+b.dataset.k)));
    commit();
  },
  'move-habit'(el) {
    const i = state.habits.findIndex(h => h.id === el.dataset.id), j = i + +el.dataset.step;
    if (j < 0 || j >= state.habits.length) return;
    [state.habits[i], state.habits[j]] = [state.habits[j], state.habits[i]];
    commit();
  },
  'delete-habit'(el) {
    const h = state.habits.find(h => h.id === el.dataset.id);
    state.habits = state.habits.filter(x => x.id !== h.id);
    const log = state.habitLog[todayISO()];
    if (log) log.done = log.done.filter(id => id !== h.id); // its tick must not stand in for another habit
    commit();
  },

  'dp-open'(el) {
    const dp = el.closest('.dp');
    document.querySelectorAll('.dp.open').forEach(x => x !== dp && x.classList.remove('open'));
    if (dp.classList.toggle('open')) dpDraw(dp);
    fitMenu(dp);
  },
  'dp-month'(el) {
    const dp = el.closest('.dp');
    const [y, m] = dp.dataset.month.split('-').map(Number);
    dp.dataset.month = iso(new Date(y, m - 1 + +el.dataset.step, 1)).slice(0, 7);
    dpDraw(dp);
  },
  'dp-pick'(el) {
    const dp = el.closest('.dp'), input = dp.querySelector('input'), v = el.dataset.date;
    input.value = v;
    const label = dp.querySelector('.dp-label');
    if (label) label.textContent = v ? fmt(v, { day: 'numeric', month: 'short', year: 'numeric' }) : label.dataset.ph;
    dp.classList.remove('open');
    input.dispatchEvent(new Event('change', { bubbles: true }));
  },
  'tp-open'(el) {
    const tp = el.closest('.tp');
    tp.classList.toggle('open');
    fitMenu(tp);
    // scroll the hour list near the current time so 9:00-22:00 are in reach
    const h = tp.dataset.h || pad(Math.max(new Date().getHours() - 2, 0));
    const btn = tp.querySelector(`[data-act="tp-h"][data-v="${h}"]`);
    btn.parentElement.scrollTop = btn.offsetTop - btn.parentElement.offsetTop - 4;
  },
  'tp-h'(el) { const tp = el.closest('.tp'); tp.dataset.h = el.dataset.v; tpUpdate(tp); },
  'tp-m'(el) {
    const tp = el.closest('.tp');
    if (!tp.dataset.h) tp.dataset.h = pad(new Date().getHours());
    tp.dataset.m = el.dataset.v; tpUpdate(tp); tp.classList.remove('open');
    tp.querySelector('input').dispatchEvent(new Event('change', { bubbles: true }));
  },
  'tp-clear'(el) {
    const tp = el.closest('.tp'); delete tp.dataset.h; delete tp.dataset.m; tpUpdate(tp); tp.classList.remove('open');
    tp.querySelector('input').dispatchEvent(new Event('change', { bubbles: true }));
  },
  'open-review'(el) { ui.reviewDay = el.dataset.date; location.hash = '#review'; },
  'rday-set'(el) { ui.reviewDay = el.dataset.date; render(); },

  'cal-month'(el) {
    const step = +el.dataset.step;
    if (!step) { ui.calMonth = todayISO().slice(0, 7); ui.calDay = todayISO(); }
    else {
      const [y, m] = ui.calMonth.split('-').map(Number);
      ui.calMonth = iso(new Date(y, m - 1 + step, 1)).slice(0, 7);
    }
    render();
  },
  'cal-pick'(el) {
    ui.editEv = null;
    ui.calDay = el.dataset.date;
    ui.calMonth = ui.calDay.slice(0, 7);
    if (el.tagName === 'A') return 'keep-default'; // link from Today: let the hash change open Calendar
    render();
  },
  'toggle-ev'(el) {
    const l = evLog(el.dataset.date, el.dataset.id);
    l.done = !l.done;
    ui.just = 'e' + el.dataset.date + el.dataset.id;
    commit();
  },
  'edit-event'(el) {
    ui.editEv = el.dataset.id ?? null; render();
    document.querySelector('.edit-event input[name="title"]')?.focus();
  },
  // A repeating item (class, workday, birthday) leaves only this day; the toast offers to delete the whole series.
  'delete-event'(el) {
    const e = state.events.find(e => e.id === el.dataset.id);
    if (repeats(e) && el.dataset.date) (e.skip ??= []).push(el.dataset.date);
    else state.events = state.events.filter(x => x.id !== e.id);
    commit();
  },
  'delete-event-all'(el) {
    state.events = state.events.filter(x => x.id !== el.dataset.id);
    commit();
  },

  'toggle-goal'(el) { const g = state.goals.find(g => g.id === el.dataset.id); g.done = !g.done; ui.just = 'g' + g.id; commit(); },
  'rename-note'(el) { const { id } = el.dataset; editText(id, 'text', () => state.notes.find(x => x.id === id)); },
  'delete-note'(el) {
    state.notes = state.notes.filter(n => n.id !== el.dataset.id);
    commit();
  },
  'step-add'(el) { ui.stepFor = ui.goalOpen = el.dataset.id; render(); document.querySelector('.add-step input')?.focus(); },
  'toggle-step'(el) {
    const s = state.goals.find(g => g.id === el.dataset.id).steps.find(s => s.id === el.dataset.sub);
    s.done = !s.done; ui.just = 'p' + s.id; commit();
  },
  'rename-step'(el) { const { id, sub } = el.dataset; editText(sub, 'title', () => state.goals.find(g => g.id === id)?.steps.find(s => s.id === sub)); },
  'delete-step'(el) {
    const g = state.goals.find(g => g.id === el.dataset.id);
    g.steps = g.steps.filter(s => s.id !== el.dataset.sub);
    commit();
  },
  'board-photo'() {
    if ((state.board ?? []).filter(b => b.photo).length >= 20) return toast('The board holds 20 photos. Take one off to add another.', 4000);
    document.getElementById('board-file').click();
  },
  'delete-board'(el) { state.board = state.board.filter(b => b.id !== el.dataset.id); commit(); },
  'page-new'(el) {
    const n = { id: uid(), text: el.dataset.ask ? PROMPTS[Math.floor(Math.random() * PROMPTS.length)] + '\n\n' : '', created: todayISO() };
    (state.journal ??= []).unshift(n); ui.page = n.id; commit();
    const t = document.querySelector('[data-page]');
    t.focus(); t.setSelectionRange(n.text.length, n.text.length);
  },
  'page-open'(el) { ui.page = el.dataset.id; render(); },
  'delete-page'(el) { state.journal = state.journal.filter(n => n.id !== el.dataset.id); commit(); },
  'year-by'(el) { ui.by = el.dataset.v; render(); },
  'year-go'(el) { ui.year = +el.dataset.year; render(); },
  'list-idea'(el) { (state.lists ??= []).unshift({ id: uid(), title: el.dataset.title, items: [] }); commit(); },
  'list-menu'(el) {
    const id = el.dataset.id;
    openMenu(el, `<button data-act="rename-list" data-id="${id}">${ICON.edit}Rename</button><button class="danger" data-act="delete-list" data-id="${id}">${ICON.del}Delete</button>`);
  },
  'rename-list'(el) { const { id } = el.dataset; editText(id, 'title', () => state.lists.find(l => l.id === id)); },
  'delete-list'(el) { state.lists = state.lists.filter(l => l.id !== el.dataset.id); commit(); },
  'toggle-item'(el) {
    const x = state.lists.find(l => l.id === el.dataset.id).items.find(x => x.id === el.dataset.sub);
    x.done = !x.done; ui.just = 'l' + x.id; commit();
  },
  'delete-item'(el) { const l = state.lists.find(l => l.id === el.dataset.id); l.items = l.items.filter(x => x.id !== el.dataset.sub); commit(); },
  'goal-photo'(el) {
    ui.photoGoal = el.dataset.id;
    // the crop frame takes the banner's shape on this screen (photo cards are 190px tall)
    ui.photoRatio = Math.min(4, Math.max(1.6, document.querySelector(`.goal[data-goal="${el.dataset.id}"]`).getBoundingClientRect().width / 190));
    document.getElementById('goal-file').click();
  },
  'toggle-fav'(el) {
    const i = ((state.dayInfo ??= {})[el.dataset.date] ??= {});
    if (i.fav) delete i.fav; else { i.fav = true; ui.just = 'fav' + el.dataset.date; }
    commit();
  },
  'day-photo'(el) { ui.photoDay = el.dataset.date; document.getElementById('day-file').click(); },
  'day-nophoto'(el) { delete state.dayInfo[el.dataset.date].photo; commit(); },
  'goal-nophoto'(el) { delete state.goals.find(g => g.id === el.dataset.id).photo; commit(); },
  'goal-menu'(el) {
    const id = el.dataset.id, g = state.goals.find(g => g.id === id);
    openMenu(el, `<button data-act="rename-goal" data-id="${id}">${ICON.edit}Rename</button>
      ${g.photo ? `<button data-act="goal-nophoto" data-id="${id}">${ICON.nophoto}Remove the photo</button>`
        : `<button data-act="goal-photo" data-id="${id}">${ICON.photo}Add a background photo</button>`}
      ${datePicker({ value: g.deadline || '', act: 'goal-deadline', id, placeholder: 'Set a deadline' })}
      <button class="danger" data-act="delete-goal" data-id="${id}">${ICON.del}Delete</button>`);
  },
  'rename-goal'(el) { const { id } = el.dataset; editText(id, 'title', () => state.goals.find(x => x.id === id)); },
  'goal-open'(el) { const { id } = el.dataset; ui.goalOpen = ui.goalOpen === id ? null : id; ui.stepFor = null; render(); },
  'goal-add'() {
    ui.goalAdd = !ui.goalAdd;
    render();
    document.querySelector('.goal-add input[name="title"]')?.focus();
  },
  'delete-goal'(el) {
    const g = state.goals.find(g => g.id === el.dataset.id);
    state.goals = state.goals.filter(x => x.id !== g.id);
    commit();
  },

  'review-ready'() {
    // the PC watcher (bot/watch.js) sees the tick within a minute and has Claude analyse the day
    const r = review(ui.reviewDay); r.ready = !r.ready; ui.just = 'ready' + ui.reviewDay; commit();
  },
};

document.addEventListener('click', e => {
  document.querySelectorAll('.tp.open, .dp.open').forEach(x => { if (!x.contains(e.target)) x.classList.remove('open'); });
  const el = e.target.closest('[data-act]');
  if (!el || el.tagName === 'INPUT' && el.type === 'date') return;
  const fn = actions[el.dataset.act];
  if (!fn) return;
  const before = el.dataset.act.startsWith('delete-') || ['inbox-note', 'sick-on'].includes(el.dataset.act) ? JSON.stringify(state) : null;
  const pressed = getComputedStyle(el).scale;
  const result = fn(el);
  // the redraw replaced the button under the finger: its twin finishes the way back up
  if (!el.isConnected && +pressed < 1) { const twin = document.querySelector(sameAs(el)); if (twin) move(twin, { scale: [pressed, 1] }, 300); }
  if (before && before !== JSON.stringify(state)) {
    lastDelete = { before, after: JSON.stringify(state) };
    const ev = el.dataset.act === 'delete-event' && state.events.find(x => x.id === el.dataset.id); // still there = only this day went
    toast(`${el.dataset.act === 'delete-repeat' ? 'Stopped repeating' : el.dataset.act === 'inbox-note' ? 'Moved to Notes' : el.dataset.act === 'sick-on' ? 'Plans hidden, streaks safe' : ev ? `Removed from ${fmt(el.dataset.date, { weekday: 'short', day: 'numeric', month: 'short' })}` : 'Deleted'} <button class="toast-btn" data-act="undo">Undo</button>${ev ? `<button class="toast-btn" data-act="delete-event-all" data-id="${ev.id}">Delete ${repeats(ev)}</button>` : ''}`);
  }
  if (el.tagName === 'BUTTON' && result !== 'keep-default') e.preventDefault();
});

document.getElementById('add-dialog').addEventListener('click', e => { if (e.target.id === 'add-dialog') closeSheet(e.target); });
document.getElementById('sick-dialog').addEventListener('click', e => { if (e.target.id === 'sick-dialog') actions['sick-close'](); });

// ---------- Planner: drag a task or a thought to another day ----------
// A mouse drags at once; a finger holds ~0.45 s first, so the page still scrolls. A hold without moving opens the task's menu.
let drag = null;
function startDrag(e) {
  const src = e.target.closest('[data-drag]');
  if (!src || e.button || e.target.closest('.task-more, form')) return !!src;
  drag = { src, x: e.clientX, y: e.clientY, touch: e.pointerType !== 'mouse' };
  drag.timer = setTimeout(() => { navigator.vibrate?.(12); liftDrag(); }, 450);
  return true;
}
function liftDrag() {
  const { src, x, y } = drag, r = src.getBoundingClientRect(), ghost = src.cloneNode(true);
  clearTimeout(drag.timer);
  ghost.className += ' pl-ghost';
  ghost.style.width = r.width + 'px';
  document.body.append(ghost);
  src.classList.add('pl-lifted');
  Object.assign(drag, { ghost, dx: x - r.left, dy: y - r.top });
  ghost.style.translate = `${r.left}px ${r.top}px`;
  document.addEventListener('touchmove', noScroll, { passive: false });
}
document.addEventListener('pointermove', e => {
  if (!drag) return;
  const far = Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 7;
  if (far) drag.moved = true;
  if (!drag.ghost) { if (!far) return; if (drag.touch) return endDrag(); liftDrag(); }
  drag.ghost.style.translate = `${e.clientX - drag.dx}px ${e.clientY - drag.dy}px`;
  const zone = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-drop]') ?? null;
  if (zone !== drag.zone) { drag.zone?.classList.remove('pl-over'); zone?.classList.add('pl-over'); drag.zone = zone; }
  const edge = drag.touch ? 90 : 30; // near the edge the page scrolls (the phone has its tab bar there)
  if (e.clientY < edge) scrollBy(0, -14); else if (e.clientY > innerHeight - edge) scrollBy(0, 14);
});
function endDrag() {
  const d = drag;
  drag = null;
  if (!d) return;
  clearTimeout(d.timer);
  document.removeEventListener('touchmove', noScroll);
  d.src.classList.remove('pl-lifted');
  if (d.ghost) { // it glides from under the finger: home, or to its new day (the redraw starts from where it is seen)
    const g = d.ghost.getBoundingClientRect(), r = d.src.getBoundingClientRect();
    d.ghost.remove();
    if (d.moved) move(d.src, { translate: [`${g.left - r.left}px ${g.top - r.top}px`, '0 0'] });
  }
  d.zone?.classList.remove('pl-over');
  return d;
}
document.addEventListener('pointerup', () => {
  const d = endDrag();
  if (!d?.ghost) return;
  suppressClick = true; // the click that follows must not tick the task
  setTimeout(() => { suppressClick = false; }, 80);
  const { drag: kind, id, from } = d.src.dataset, head = d.src.querySelector('.task-head');
  if (!d.moved) { if (head) openTaskMenu(head); return; }
  if (d.zone) dropOn(kind, id, from, d.zone.dataset.date);
});
document.addEventListener('pointercancel', endDrag);
// `to` is a date, or undefined for the Inbox.
function dropOn(kind, id, from, to) {
  const t = kind === 'task' && findTask(from, id);
  if (to === from) return; // the same day, or a thought dropped back on the Inbox
  if (to < todayISO() && !t?.done) return toast('That day is already over', 2500); // it would come straight back to the Inbox
  if (kind === 'inbox') return inboxTo(id, to);
  if (!t) return;
  if (to) return moveTask(id, to, from);
  state.days[from].tasks = dayTasks(from).filter(x => x !== t);
  state.inbox = (state.inbox ?? []).filter(n => n.id !== 'u-' + id);
  state.inbox.unshift({ id: uid(), text: t.title, created: todayISO(), ...(t.subtasks.length ? { subtasks: t.subtasks } : {}) });
  toast('Moved to Inbox', 2500);
  commit();
}

// ---------- press and hold a habit: menu (rename, move, delete), or drag it up/down (Inbox cards too) ----------
// Hold ~0.45 s: the habit lifts. Let go without moving = menu. Move while lifted = reorder (Habits tab list, Inbox).
let press = null;
const noScroll = e => e.preventDefault();
// A picker opened inside a menu makes it taller: keep it on screen.
function fitMenu(el) {
  const m = el.closest('.habit-menu');
  if (m) m.style.top = Math.max(8, Math.min(m.offsetTop, innerHeight - m.offsetHeight - 8)) + 'px';
}
function inboxTo(id, date) {
  const n = state.inbox.find(n => n.id === id);
  dayTasks(date).push({ ...newTask(n.text), subtasks: n.subtasks ?? [] });
  state.inbox = state.inbox.filter(x => x !== n);
  toast(`Added to ${dayName(date)}`, 2500);
  commit();
}
const dayName = d => d === todayISO() ? 'today' : d === addDays(todayISO(), 1) ? 'tomorrow' : fmt(d, { weekday: 'short', day: 'numeric', month: 'short' });
function moveTask(id, to, from = ui.day) {
  const t = findTask(from, id);
  if (!t || to === from) return;
  state.days[from].tasks = dayTasks(from).filter(x => x !== t);
  state.inbox = state.inbox?.filter(n => n.id !== 'u-' + id); // an old undone task also has a copy there
  delete t.inInbox;
  dayTasks(to).push(t);
  toast(`Moved to ${dayName(to)}`, 2500);
  commit();
  if (t.remind) saveReminder(to, t);
}
function setTaskTime(date, id, time) {
  const t = findTask(date, id);
  if (!t) return;
  if (time) t.remind = time; else delete t.remind;
  commit();
  saveReminder(date, t);
}
// The Telegram message itself is a row in `reminders`, sent by the Edge Function (the bot adds rows the same way).
async function saveReminder(date, t) {
  const when = t.remind && new Date(`${date}T${t.remind}:00`), at = t.remind;
  const failed = () => toast('Time saved here, but the Telegram reminder was not set. Try again when you are online and signed in.', 6000);
  if (!Sync.user) return failed();
  try {
    const db = () => Sync.client.from('reminders');
    let { error } = await db().delete().eq('task_id', t.id).is('sent_at', null);
    if (!error && when > new Date()) ({ error } = await db().insert({ text: t.title, remind_at: when.toISOString(), task_date: date, task_id: t.id }));
    if (error) return failed();
    if (at) toast(when > new Date() ? `Telegram will remind you ${dayName(date)} at ${at}` : 'That time has already passed, so there will be no reminder', 3500);
  } catch { failed(); }
}
function closeHabitMenu() {
  const m = document.querySelector('.habit-menu:not(.leaving)');
  if (!m) return;
  m.classList.add('leaving'); m.inert = true;
  setTimeout(() => m.remove(), 150);
}
function openHabitMenu(el) {
  closeHabitMenu();
  const id = el.dataset.id, i = state.habits.findIndex(h => h.id === id), r = el.getBoundingClientRect();
  const m = document.createElement('div');
  m.className = 'habit-menu';
  m.innerHTML = `<button data-act="rename-habit" data-id="${id}">${ICON.edit}Rename</button>
    <div class="hm-days" title="Which days this habit is for">${WD.map((w, k) => `<button class="keep${!state.habits[i].days?.length || state.habits[i].days.includes(k) ? ' on' : ''}" data-act="habit-wday" data-id="${id}" data-k="${k}">${w.slice(0, 2)}</button>`).join('')}</div>
    ${i > 0 ? `<button data-act="move-habit" data-id="${id}" data-step="-1">${ICON.up}Move up</button>` : ''}
    ${i < state.habits.length - 1 ? `<button data-act="move-habit" data-id="${id}" data-step="1">${ICON.down}Move down</button>` : ''}
    <button class="danger" data-act="delete-habit" data-id="${id}">${ICON.del}Delete</button>`;
  document.body.append(m);
  placeMenu(m, r, 12);
}
function openMenu(el, html) {
  closeHabitMenu();
  const m = Object.assign(document.createElement('div'), { className: 'habit-menu', innerHTML: html });
  document.body.append(m);
  placeMenu(m, el.getBoundingClientRect());
}
// Under the thing it belongs to, or above when there is no room; always fully on screen.
function placeMenu(m, r, dx = 0) {
  const h = m.offsetHeight, top = r.bottom + 6 + h < innerHeight ? r.bottom + 6 : r.top - h - 6;
  m.style.left = Math.min(Math.max(8, r.left + dx), innerWidth - m.offsetWidth - 8) + 'px';
  m.style.top = Math.max(8, Math.min(top, innerHeight - h - 8)) + 'px';
  m.style.transformOrigin = `${(r.left + r.right) / 2 - m.offsetLeft}px ${r.top + r.height / 2 - m.offsetTop}px`; // it grows out of the thing you pressed
}
function openTaskMenu(el) {
  closeHabitMenu();
  ui.day = el.dataset.date; // in the Planner's week the menu belongs to that task's day
  const id = el.dataset.task, t = findTask(ui.day, id), r = el.getBoundingClientRect();
  if (!t) return;
  const rule = t.rep && state.repeats?.find(x => x.id === t.rep), d = parse(ui.day), next = addDays(todayISO(), 1);
  const m = document.createElement('div');
  m.className = 'habit-menu';
  m.innerHTML = `<button data-act="sub-add" data-id="${id}">${ICON.plus}Add subtask</button>
    <button data-act="rename-task" data-id="${id}">${ICON.edit}Rename</button>
    ${t.done ? '' : `${ui.day === next ? '' : `<button data-act="move-task" data-id="${id}" data-to="${next}">${ICON.next}Move to tomorrow</button>`}
    ${datePicker({ act: 'task-date', id, placeholder: 'Move to another day', clear: false })}
    ${timePicker({ value: t.remind || '', act: 'task-time', id, ph: 'Set a time, remind me' })}`}
    ${rule ? `<button data-act="delete-repeat" data-id="${rule.id}">${ICON.repeat}Stop repeating (${everyLabel(rule)})</button>`
      : `<div class="hm-label">${ICON.repeat}Repeat</div><div class="hm-days hm-rep">
        <button data-act="repeat-task" data-id="${id}" data-every="weekly">Every ${fmt(ui.day, { weekday: 'short' })}</button>
        <button data-act="repeat-task" data-id="${id}" data-every="workdays">Workdays</button>
        <button data-act="repeat-task" data-id="${id}" data-every="monthly">Monthly, ${ordinal(d.getDate())}</button></div>`}
    <button class="danger" data-act="delete-task" data-id="${id}">${ICON.del}Delete</button>`;
  document.body.append(m);
  placeMenu(m, r, 24);
}
function endPress() {
  if (!press) return;
  clearTimeout(press.timer);
  document.removeEventListener('touchmove', noScroll);
  press.el.classList.remove('lifted');
  if (press.row) {
    press.row.classList.remove('dragging');
    move(press.row, { transform: [press.row.style.transform || 'none', 'none'] }); // settles into its place
    press.row.style.transform = '';
  }
  press = null;
}
document.addEventListener('pointerdown', e => {
  if (!e.target.closest('.habit-menu')) {
    // an hour picked without minutes counts too: save it when the menu is left
    const time = document.querySelector('.habit-menu:not(.leaving) .tp.open input');
    if (time?.value) time.dispatchEvent(new Event('change', { bubbles: true }));
    closeHabitMenu();
  }
  if (startDrag(e)) return;
  const el = e.target.closest('[data-act="toggle-habit"], .task-head[data-task], .inbox-item');
  if (!el || e.button || e.target.closest('button:not([data-act="toggle-habit"], [data-act="inbox-open"]), textarea, .dp')) return;
  press = { el, x: e.clientX, y: e.clientY, startY: e.clientY, lifted: false, row: null };
  press.timer = setTimeout(() => {
    press.lifted = true;
    el.classList.add('lifted');
    navigator.vibrate?.(12);
    document.addEventListener('touchmove', noScroll, { passive: false }); // the page must not scroll while dragging
  }, 450);
});
document.addEventListener('pointermove', e => {
  if (!press) return;
  if (!press.lifted) { if (Math.hypot(e.clientX - press.x, e.clientY - press.y) > 8) endPress(); return; } // a scroll, not a hold
  const list = press.el.closest('.habits, .inbox-list');
  if (!list) return; // Today's pills: menu only
  if (!press.row) {
    if (Math.hypot(e.clientX - press.x, e.clientY - press.y) < 6) return;
    press.row = press.el.closest('.row, .inbox-item');
    press.row.classList.add('dragging');
  }
  const row = press.row;
  if (row === press.el) return dragCard(e, list);
  const dy = () => e.clientY - press.startY;
  const top = () => row.getBoundingClientRect().top - dy();
  const prev = row.previousElementSibling, next = row.nextElementSibling;
  const mid = n => { const b = n.getBoundingClientRect(); return b.top + b.height / 2; };
  const before = top(), swap = prev && e.clientY < mid(prev) ? prev : next && e.clientY > mid(next) ? next : null, seat = swap?.getBoundingClientRect().top;
  if (swap) {
    list.insertBefore(...(swap === prev ? [row, prev] : [next, row]));
    move(swap, { translate: [`0 ${seat - swap.getBoundingClientRect().top}px`, '0 0'] }, 260);
  }
  press.startY += top() - before;
  row.style.transform = `translateY(${dy()}px)`;
});
// Inbox cards stand in columns: the card takes the place of the one under the finger.
function dragCard(e, list) {
  const { row } = press, was = new Map([...list.children].map(x => [x, x.getBoundingClientRect()]));
  const over = [...list.children].find(x => { const r = was.get(x); return x !== row && e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom; });
  const at = r => [r.left, r.top], [x0, y0] = at(was.get(row));
  if (over && over !== press.over) {
    if (row.compareDocumentPosition(over) & Node.DOCUMENT_POSITION_FOLLOWING) over.after(row); else over.before(row);
    const [x1, y1] = at(row.getBoundingClientRect());
    press.x += x1 - x0; press.startY += y1 - y0;
    for (const [x, r] of was) if (x !== row) { const [a, b] = at(x.getBoundingClientRect()); if (a !== r.left || b !== r.top) move(x, { translate: [`${r.left - a}px ${r.top - b}px`, '0 0'] }, 260); }
  }
  press.over = over; // not back and forth while the finger stays on the same card
  row.style.transform = `translate(${e.clientX - press.x}px, ${e.clientY - press.startY}px)`;
}
document.addEventListener('pointerup', () => {
  if (!press) return;
  const { lifted, row, el } = press;
  endPress();
  if (!lifted) return;
  suppressClick = true; // the click that follows must not tick the habit
  setTimeout(() => { suppressClick = false; }, 80); // after a drag there may be no click at all
  if (row && el === row) {
    const order = [...row.parentElement.children].map(li => li.dataset.id);
    state.inbox = [...order.map(id => state.inbox.find(n => n.id === id)).filter(Boolean), ...state.inbox.filter(n => !order.includes(n.id))]; // the ones not shown stay behind
    commit();
  } else if (row) {
    const order = [...row.parentElement.querySelectorAll('[data-act="toggle-habit"]')].map(b => b.dataset.id);
    state.habits.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
    commit();
  } else if (el.dataset.task) openTaskMenu(el);
  else if (el.matches('.inbox-item')) actions['inbox-menu'](el.querySelector('[data-act="inbox-menu"]'));
  else openHabitMenu(el);
});
document.addEventListener('pointercancel', endPress);
let suppressClick = false;
document.addEventListener('click', e => {
  if (suppressClick) { suppressClick = false; e.stopPropagation(); e.preventDefault(); }
  if (e.target.closest('.habit-menu [data-act]:not(.keep)') && !e.target.closest('.dp, .tp')) setTimeout(closeHabitMenu);
}, true);
document.addEventListener('contextmenu', e => { if (e.target.closest('[data-act="toggle-habit"], .inbox-item, [data-drag], .yr-scroll, .tabs, .more-menu')) e.preventDefault(); });

// ---------- the phone's bar and More: hold and slide, the pill follows the finger, letting go opens what is under it ----------
// Resting on More opens its menu, and the same finger can go on up into it. Letting go far from both opens nothing.
let glide = null;
const phone = matchMedia('(max-width: 760px)'), bar = document.querySelector('.tabs'), moreMenu = () => document.querySelector('.more-menu:not(.leaving)');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
function glideTo(x, y) {
  const m = moreMenu(), tabs = [...bar.children], b = bar.getBoundingClientRect(), last = tabs.length - 1;
  const inMenu = m && y < m.offsetTop + m.offsetHeight + 3 && y > m.offsetTop - 24 && x > m.offsetLeft - 24;
  const up = glide.held && glide.y - y > Math.abs(x - glide.x) / 4; // on the way up into the menu, even across Review
  const at = inMenu || up ? last : clamp((x - b.left) / b.width * tabs.length - .5, 0, last), tab = tabs[Math.round(at)];
  glide.nx = x; glide.ny = y;
  if (glide.bar) {
    bar.style.setProperty('--tab', at);
    tabs.forEach(t => t.classList.toggle('near', t === tab));
    if (tab !== glide.tab) { // moved on to another tab
      clearTimeout(glide.timer);
      if (tab.dataset.act !== 'more') { closeHabitMenu(); glide.held = glide.wasOpen = false; }
      else if (!glide.wasOpen) glide.timer = setTimeout(() => { if (!moreMenu()) actions.more(tab); Object.assign(glide, { held: true, x: glide.nx, y: glide.ny }); }, 250);
      glide.tab = tab;
    }
  }
  glide.to = inMenu ? [...m.children].findLast(i => y >= i.offsetTop + m.offsetTop) ?? m.firstElementChild : glide.bar && y > b.top - 60 ? tab : null;
  if (!m) return;
  if (inMenu) m.style.setProperty('--y', clamp(y - m.offsetTop - glide.to.offsetHeight / 2, m.firstElementChild.offsetTop, m.lastElementChild.offsetTop) + 'px');
  m.classList.toggle('lit', !!inMenu);
}
function endGlide(open) {
  const { to, held, wasOpen, timer } = glide;
  clearTimeout(timer);
  glide = null;
  bar.classList.remove('held');
  bar.querySelectorAll('.near').forEach(t => t.classList.remove('near'));
  const more = to?.dataset.act === 'more';
  if (!open || !to || more || to.matches('.active')) markTab(); // the pill goes home; otherwise the new page moves it
  if (open && to && !(more && (held || wasOpen))) to.click();
}
document.addEventListener('pointerdown', e => {
  const inBar = bar.contains(e.target);
  if (!phone.matches || !e.isPrimary || e.button || !(inBar || e.target.closest('.more-menu:not(.leaving)'))) return;
  glide = { bar: inBar, wasOpen: !!moreMenu() };
  if (inBar) bar.classList.add('held');
  glideTo(e.clientX, e.clientY);
}, true); // before the listener that closes an open menu
document.addEventListener('pointermove', e => { if (glide && e.isPrimary) glideTo(e.clientX, e.clientY); });
document.addEventListener('pointerup', e => {
  if (!glide || !e.isPrimary) return;
  endGlide(true);
  if (e.pointerType === 'mouse') { suppressClick = true; setTimeout(() => { suppressClick = false; }, 80); } // already opened here
});
document.addEventListener('pointercancel', () => { if (glide) endGlide(false); });
document.addEventListener('touchend', e => { if (phone.matches && e.cancelable && e.target.closest('.tabs, .more-menu')) e.preventDefault(); }, { passive: false }); // no second, native click

// ---------- Year: like the stars, press and slide at once; the day under the finger opens when you let go ----------
// The year scrolls when the finger comes near its edge, or by the row of months. Letting go far above or below cancels.
let scrub = null;
function scrubTo() {
  const { box, tip, x, y } = scrub, b = box.getBoundingClientRect(), px = Math.min(b.right - 4, Math.max(b.left + 4, x));
  let best = null, min = 50; // px from the nearest square that still count
  for (const el of box.querySelectorAll('button')) {
    const r = el.getBoundingClientRect(), d = Math.hypot(px - (r.left + r.right) / 2, y - (r.top + r.bottom) / 2);
    if (d < min) { min = d; best = el; }
  }
  if (best !== scrub.el) { scrub.el?.classList.remove('picked'); best?.classList.add('picked'); scrub.el = best; }
  tip.hidden = !best;
  if (!best) return;
  tip.textContent = fmt(best.dataset.date);
  const w = tip.offsetWidth / 2 + 8;
  tip.style.translate = `${Math.min(innerWidth - w, Math.max(w, x))}px ${Math.max(8, y - 88)}px`; // above the finger, not under it
}
function liftScrub() {
  scrub.tip = Object.assign(document.createElement('div'), { className: 'yr-tip' });
  document.body.append(scrub.tip);
  scrub.box.classList.add('scrubbing');
  scrubTo();
  const edge = () => { // the year is wider than a phone: it scrolls while the finger rests near its edge
    if (!scrub) return;
    const { box, x, moved } = scrub, b = box.getBoundingClientRect(), was = box.scrollLeft;
    if (moved) box.scrollLeft += x < b.left + 32 ? -5 : x > b.right - 32 ? 5 : 0;
    if (box.scrollLeft !== was) scrubTo();
    requestAnimationFrame(edge);
  };
  edge();
}
function endScrub() {
  const s = scrub;
  scrub = null;
  if (!s) return;
  s.box.classList.remove('scrubbing');
  s.el?.classList.remove('picked');
  s.tip.remove();
  if (missedRender) { missedRender = false; render(); }
  return s;
}
document.addEventListener('pointerdown', e => {
  const box = e.target.closest('.yr-scroll :is(button, i)')?.closest('.yr-scroll');
  if (!box || e.button || !e.isPrimary) return;
  scrub = { box, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY };
  liftScrub();
});
document.addEventListener('pointermove', e => {
  if (!scrub || !e.isPrimary) return;
  Object.assign(scrub, { x: e.clientX, y: e.clientY });
  if (Math.hypot(e.clientX - scrub.x0, e.clientY - scrub.y0) > 7) scrub.moved = true;
  scrubTo();
});
document.addEventListener('pointerup', e => {
  if (!e.isPrimary) return;
  const s = endScrub();
  if (!s) return;
  suppressClick = true; // the click that follows must not land on the page that opens
  setTimeout(() => { suppressClick = false; }, 80);
  if (s.el) actions['open-review'](s.el);
});
document.addEventListener('pointercancel', endScrub);

// Date pickers on Today and Review
document.addEventListener('change', e => {
  const act = e.target.dataset.act;
  if (act === 'goal-deadline') {
    closeHabitMenu();
    state.goals.find(g => g.id === e.target.dataset.id).deadline = e.target.value || null;
    return commit();
  }
  if (act === 'goal-habit') {
    const g = state.goals.find(g => g.id === e.target.dataset.id);
    if (e.target.value) g.habit = e.target.value; else delete g.habit;
    return commit();
  }
  if (act === 'task-time') { closeHabitMenu(); return setTaskTime(ui.day, e.target.dataset.id, e.target.value); }
  if (!e.target.value) return;
  if (act === 'add-date') {
    const f = e.target.closest('form');
    f.dataset.to = e.target.value;
    f.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', false));
    return f.querySelector('.dp').classList.add('set');
  }
  if (act === 'inbox-date') return inboxTo(e.target.dataset.id, e.target.value);
  if (act === 'task-date') { closeHabitMenu(); return moveTask(e.target.dataset.id, e.target.value); }
  if (act === 'day-pick') { ui.day = e.target.value; render(); }
  if (act === 'rday-pick') { ui.reviewDay = e.target.value; render(); }
});

// Review answers save as you type (no re-render, so the cursor stays put).
document.addEventListener('input', e => {
  if (e.target.dataset.page) { // a Journal page: its name in the list follows the first line
    const n = state.journal.find(n => n.id === e.target.dataset.page);
    if (!n) return;
    n.text = e.target.value;
    document.querySelector(`.jr nav [data-id="${n.id}"] b`).textContent = pageName(n);
    return save();
  }
  const key = e.target.dataset.field;
  if (!key) return;
  review(ui.reviewDay)[key] = e.target.value;
  save();
});

// ---------- star rating: press and slide, half steps ----------
function starValue(el, x) {
  const box = el.getBoundingClientRect();
  return Math.min(5, Math.max(0.5, Math.ceil((x - box.left) / box.width * 10) / 2));
}
function showStars(el, v) {
  el.dataset.rating = v;
  el.setAttribute('aria-valuenow', v);
  el.querySelector('.stars-fill').style.width = v / 5 * 100 + '%';
  const card = el.closest('.rate-card');
  card.querySelector('.rate-word').textContent = ratingWord(v);
}
function saveStars(el) {
  const r = review(ui.reviewDay);
  r.rating = +el.dataset.rating;
  delete r.mood;
  commit();
}
document.addEventListener('pointerdown', e => {
  const el = e.target.closest('.stars');
  if (!el) return;
  el.setPointerCapture(e.pointerId);
  el.classList.add('dragging');
  showStars(el, starValue(el, e.clientX));
});
document.addEventListener('pointermove', e => {
  const el = e.target.closest?.('.stars.dragging');
  if (el) showStars(el, starValue(el, e.clientX));
});
document.addEventListener('pointerup', e => {
  const el = document.querySelector('.stars.dragging');
  if (!el) return;
  el.classList.remove('dragging');
  saveStars(el);
});
document.addEventListener('keydown', e => {
  const el = e.target.closest?.('.stars');
  if (!el || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
  e.preventDefault();
  showStars(el, Math.min(5, Math.max(0.5, +el.dataset.rating + (e.key === 'ArrowRight' ? 0.5 : -0.5))));
  saveStars(el);
  document.querySelector('.stars')?.focus();
});

// ---------- forms ----------
const forms = {
  quick(f) {
    const v = f.title.value.trim(), to = f.dataset.to;
    if (!v) return;
    if (to === 'inbox') (state.inbox ??= []).unshift({ id: uid(), text: v, created: todayISO() });
    else if (to === 'note') (state.notes ??= []).unshift({ id: uid(), text: v, created: todayISO() });
    else dayTasks(to).push(newTask(v));
    closeSheet(f.closest('dialog'));
    if (!(ui.tab === 'today' && to === ui.day)) toast(`Added to ${to === 'inbox' ? 'Inbox' : to === 'note' ? 'Notes' : dayName(to)}`, 2500);
  },
  'add-task'(f) { const v = f.title.value.trim(); if (v) dayTasks(f.dataset.id ?? ui.day).push(newTask(v)); },
  'add-doing'(f) {
    const v = f.title.value.trim();
    if (v) ((state.doing ??= {})[todayISO()] ??= []).push({ id: uid(), at: new Date().toTimeString().slice(0, 5), text: v });
  },
  'add-sub'(f) {
    const v = f.title.value.trim();
    if (!v) return;
    const t = findTask(ui.day, f.dataset.id);
    t.subtasks.push({ id: uid(), title: v, done: false });
    t.done = false;
  },
  'add-step'(f) {
    const v = f.title.value.trim(), g = state.goals.find(g => g.id === f.dataset.id);
    if (v && g) (g.steps ??= []).push({ id: uid(), title: v, done: false });
  },
  'add-words'(f) { const v = f.title.value.trim(); if (v) (state.board ??= []).unshift({ id: uid(), text: v }); },
  'add-list'(f) { const v = f.title.value.trim(); if (v) (state.lists ??= []).unshift({ id: uid(), title: v, items: [] }); },
  'add-item'(f) { const v = f.title.value.trim(); if (v) state.lists.find(l => l.id === f.dataset.id)?.items.push({ id: uid(), title: v, done: false }); },
  'add-event'(f) {
    const v = f.title.value.trim();
    if (v) state.events.push({ id: uid(), date: ui.calDay, time: f.time.value || null, title: v, ...kindFlags(f.kind.value) });
  },
  'edit-event'(f) {
    const e = state.events.find(e => e.id === f.dataset.id), v = f.title.value.trim();
    if (!e || !v) return;
    ui.editEv = null;
    if (f.dataset.alt) { e.alt.title = v; return; }
    const kind = f.kind.value, was = kindOf(e);
    Object.assign(e, { title: v, time: f.time.value || null, ...kindFlags(kind) });
    if (kind === 'event') {
      e.date = was === 'event' ? f.date.value : ui.calDay; // "once" now means the day you are looking at
      ui.calDay = e.date; ui.calMonth = e.date.slice(0, 7);
    } else if (was === 'event' && f.date.value) e.date = f.date.value;
    if (kind !== was) delete e.skip;
  },
  profile(f) {
    const name = f.name.value.trim();
    if (!name) return;
    state.profile = { ...state.profile, name, photo: ui.pfPhoto || undefined };
    closeSheet(f.closest('dialog'));
  },
  'add-habit'(f) {
    const v = f.title.value.trim();
    const days = [...f.querySelectorAll('[aria-pressed="true"]')].map(b => +b.dataset.k);
    if (v) state.habits.push({ id: uid(), title: v, created: todayISO(), color: newHabitColor(), ...(days.length && days.length < 7 ? { days } : {}) });
  },
  pause(f) {
    const [from, to] = [f.from.value, f.to.value].sort();
    (state.pauses ??= []).push({ id: uid(), from, to });
    ui.pauseAdd = false;
  },
  'add-inbox'(f) {
    const v = f.title.value.trim();
    if (v) { const n = { id: uid(), text: v, created: todayISO() }; (state.inbox ??= []).unshift(n); }
  },
  'add-goal'(f) {
    const v = f.title.value.trim();
    if (v) state.goals.push({ id: uid(), title: v, deadline: f.deadline.value || null, done: false, created: todayISO() });
    ui.goalAdd = false;
  },
};

// Escape closes an open menu or picker, or the subtask box opened from a task's menu.
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  closeHabitMenu();
  document.querySelectorAll('.tp.open, .dp.open').forEach(x => x.classList.remove('open'));
  if (e.target.closest?.('.add-sub, .pl-col')) { ui.subFor = ui.stepFor = ui.addTo = null; render(); }
});
// An empty field sways and waits for you, in place of the browser's own orange warning.
document.addEventListener('invalid', e => {
  e.preventDefault();
  const f = e.target;
  if (f.form.querySelector(':invalid') !== f) return;
  f.focus();
  f.classList.remove('sway'); void f.offsetWidth; f.classList.add('sway');
}, true);
document.addEventListener('submit', e => {
  const f = e.target;
  const fn = forms[f.dataset.form];
  if (!fn) return;
  e.preventDefault();
  // Remember which input had focus so you can keep typing after adding.
  const focusKey = f.dataset.form + (f.dataset.id || '');
  fn(f);
  f.querySelectorAll('input[type="text"]').forEach(i => { i.value = ''; }); // sent, so no longer a draft
  commit();
  const again = [...document.querySelectorAll('form[data-form]')].find(x => x.dataset.form + (x.dataset.id || '') === focusKey);
  if (f.dataset.form !== 'quick') again?.querySelector('input[name="title"]')?.focus();
});

// Link that opens the Habby bot chat with «розбери день» typed in (Telegram's ?text= deep link).
const botLink = d => window.CONFIG?.bot ? `https://t.me/${CONFIG.bot}?text=${encodeURIComponent(d === todayISO() ? 'розбери день' : 'розбери день ' + d)}` : '';
// ---------- search: every place where you wrote something ----------
function findAll(text) {
  const q = norm(text), out = [];
  if (q.length < 2) return out;
  const add = (kind, to, date, ...texts) => { const hit = texts.find(t => t && norm(t).includes(q)); if (hit) out.push({ kind, to, date, text: hit }); };
  for (const [d, day] of Object.entries(state.days)) for (const t of day.tasks) add('Task', 'today', d, t.title, ...t.subtasks.map(s => s.title));
  for (const [d, r] of Object.entries(state.reviews)) for (const k of ['note', 'good', 'wrong', 'change', 'claude']) add(k === 'claude' ? 'Claude' : 'Review', 'review', d, r[k]);
  for (const e of state.events) add('Calendar', 'calendar', e.date, e.title, e.alt?.title);
  for (const n of state.notes ?? []) add('Note', 'inbox', n.created, n.text);
  for (const n of state.inbox ?? []) add('Inbox', 'inbox', n.created, n.text);
  for (const g of state.goals) add('Goal', 'goals', g.deadline ?? g.created, g.title, ...(g.steps ?? []).map(s => s.title));
  for (const n of state.journal ?? []) if (norm(n.text).includes(q)) out.push({ kind: 'Journal', to: 'journal', date: n.created, text: n.text, id: n.id });
  for (const l of state.lists ?? []) add('List', 'lists', '', l.title, ...l.items.map(x => x.title));
  for (const b of state.board ?? []) add('Vision board', 'board', '', b.text);
  for (const h of state.habits) add('Habit', 'habits', '', h.title);
  return out.sort((a, b) => (b.date || '9999').localeCompare(a.date || '9999'));
}
// The words around the hit, with the hit marked.
function snippet(text, q) {
  const i = text.toLowerCase().indexOf(q), from = i > 40 ? i - 30 : 0;
  if (i < 0) return esc(text.slice(0, 120));
  return `${from ? '…' : ''}${esc(text.slice(from, i))}<b>${esc(text.slice(i, i + q.length))}</b>${esc(text.slice(i + q.length, i + q.length + 70))}${text.length > i + q.length + 70 ? '…' : ''}`;
}
function showFound() {
  const text = document.querySelector('#search-dialog input').value, all = findAll(text);
  document.getElementById('found').innerHTML = norm(text).length < 2 ? '' : all.length ? all.slice(0, 40).map(x => `<button type="button" class="list-row found" data-act="found" data-to="${x.to}" data-date="${x.date}"${x.id ? ` data-id="${x.id}"` : ''}>
      <span class="grow">${snippet(x.text, norm(text))}</span>
      <span class="muted small">${x.kind}${x.date ? ' · ' + short(x.date) : ''}</span></button>`).join('') + (all.length > 40 ? `<div class="muted small">And ${all.length - 40} more. Type a longer word.</div>` : '')
    : '<div class="empty">Nothing found.</div>';
}
document.querySelector('#search-dialog input').addEventListener('input', showFound);
document.querySelector('#search-dialog form').addEventListener('submit', e => { e.preventDefault(); document.querySelector('.found')?.click(); });

// ---------- restore a backup ----------
// Choose which part of a picture to keep: the whole photo is shown, the frame marks what will be visible.
// Drag the frame to move it; the corner handle, slider or wheel changes its size.
// Resolves to a w×h JPEG data URL, or null if cancelled. Small enough to live inside the synced data.
function cropImage(file, w, h, q, round = false) {
  return new Promise(async (resolve, reject) => {
    let img;
    try { img = await createImageBitmap(file); } catch (err) { return reject(err); }
    const dlg = document.getElementById('crop-dialog'), box = dlg.querySelector('.crop-box'), pic = box.querySelector('img');
    const sel = box.querySelector('.crop-sel'), sizeEl = dlg.querySelector('input[type=range]');
    sel.classList.toggle('round', round);
    const url = URL.createObjectURL(file);
    pic.src = url;
    box.style.width = box.style.height = '';
    openSheet(dlg);
    // fit the whole photo into the dialog
    const s = Math.min(box.parentElement.clientWidth / img.width, Math.min(innerHeight * 0.6, 560) / img.height);
    const W = img.width * s, H = img.height * s, r = w / h;
    box.style.width = W + 'px'; box.style.height = H + 'px';
    const maxW = Math.min(W, H * r);
    let sw = maxW, sx = (W - sw) / 2, sy = (H - sw / r) / 2, finished = false;
    const paint = () => {
      sw = Math.min(maxW, Math.max(maxW * 0.15, sw));
      sx = Math.min(W - sw, Math.max(0, sx)); sy = Math.min(H - sw / r, Math.max(0, sy));
      Object.assign(sel.style, { left: sx + 'px', top: sy + 'px', width: sw + 'px', height: sw / r + 'px' });
      sizeEl.value = sw / maxW;
    };
    // resize around the frame's centre
    const resize = nw => { const cx = sx + sw / 2, cy = sy + sw / r / 2; sw = Math.min(maxW, Math.max(maxW * 0.15, nw)); sx = cx - sw / 2; sy = cy - sw / r / 2; paint(); };
    paint();

    let drag = null;
    sel.onpointerdown = e => {
      e.preventDefault();
      drag = { px: e.clientX, py: e.clientY, sx, sy, sw, corner: e.target.classList.contains('crop-handle') };
      sel.setPointerCapture(e.pointerId);
    };
    sel.onpointermove = e => {
      if (!drag) return;
      const dx = e.clientX - drag.px, dy = e.clientY - drag.py;
      if (drag.corner) { sw = Math.min(drag.sw + Math.max(dx, dy * r), W - drag.sx, (H - drag.sy) * r); sx = drag.sx; sy = drag.sy; }
      else { sx = drag.sx + dx; sy = drag.sy + dy; }
      paint();
    };
    sel.onpointerup = sel.onpointercancel = () => { drag = null; };
    box.onwheel = e => { e.preventDefault(); resize(sw * (e.deltaY < 0 ? 1 / 1.08 : 1.08)); };
    sizeEl.oninput = () => resize(+sizeEl.value * maxW);

    const done = ok => {
      if (finished) return;
      finished = true;
      closeSheet(dlg); URL.revokeObjectURL(url);
      if (!ok) return resolve(null);
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      c.getContext('2d').drawImage(img, sx / s, sy / s, sw / s, sw / r / s, 0, 0, w, h);
      resolve(c.toDataURL('image/jpeg', q));
    };
    dlg.querySelector('[data-crop="ok"]').onclick = () => done(true);
    dlg.querySelector('[data-crop="cancel"]').onclick = () => done(false);
    dlg.onclose = () => done(false); // Esc
  });
}
document.getElementById('goal-file').addEventListener('change', async e => {
  const file = e.target.files[0], id = ui.photoGoal;
  e.target.value = '';
  if (!file) return;
  try {
    const p = await cropImage(file, 1000, Math.round(1000 / (ui.photoRatio || 2.5)), 0.72);
    const g = state.goals.find(g => g.id === id); // looked up after the wait: a sync may have replaced state
    if (p && g) { g.photo = p; commit(); }
  }
  catch { alert('Could not read this picture. Try a JPG or PNG.'); }
});

// A photo for the vision board, whole (no cropping), about 50 KB.
// shortcut: like the day photos these live inside the one synced JSON, hence small and at most 20; Supabase Storage if that is not enough.
document.getElementById('board-file').addEventListener('change', async e => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  try {
    const img = await createImageBitmap(file), k = Math.min(1, 640 / Math.max(img.width, img.height));
    const c = Object.assign(document.createElement('canvas'), { width: Math.round(img.width * k), height: Math.round(img.height * k) });
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    (state.board ??= []).unshift({ id: uid(), photo: c.toDataURL('image/jpeg', .72) });
    commit();
  } catch { alert('Could not read this picture. Try a JPG or PNG.'); }
});

// A photo for a calendar day (a friend's birthday, a trip…). 480×360 keeps it ~20–40 KB.
// shortcut: photos live inside the one synced JSON, fine for dozens; move to Supabase Storage if it grows past a few MB.
document.getElementById('day-file').addEventListener('change', async e => {
  const file = e.target.files[0], d = ui.photoDay;
  e.target.value = '';
  if (!file || !d) return;
  try { const p = await cropImage(file, 480, 360, 0.72); if (p) { ((state.dayInfo ??= {})[d] ??= {}).photo = p; commit(); } }
  catch { alert('Could not read this picture. Try a JPG or PNG.'); }
});

// Profile photo: cropped to a small square so it stays light inside the synced data.
document.getElementById('pf-file').addEventListener('change', async e => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  try {
    const p = await cropImage(file, 192, 192, 0.85, true);
    if (p) { ui.pfPhoto = p; paintProfilePreview(); }
  } catch { alert('Could not read this picture. Try a JPG or PNG.'); }
});

document.getElementById('import-file').addEventListener('change', async e => {
  const file = e.target.files[0];
  e.target.value = '';
  if (file) restore(() => file.text());
});
document.getElementById('pf-days').addEventListener('change', e => {
  const day = e.target.value;
  e.target.value = '';
  if (day) restore(() => Copies.get(day));
});
async function restore(read) {
  try {
    const data = JSON.parse(await read());
    if (typeof data !== 'object' || !data.days || !Array.isArray(data.events) || !Array.isArray(data.goals)) throw new Error('not a dashboard backup');
    // First offer the gentle way: only bring back calendar items, goals, habits and notes that are gone now.
    const kinds = ['events', 'goals', 'habits', 'notes', 'journal', 'lists', 'board'];
    const missing = kinds.flatMap(k => (data[k] ?? []).filter(x => x?.id && !(state[k] ?? []).some(y => y.id === x.id)).map(x => [k, x]));
    if (missing.length && confirm(`Bring back ${missing.length} deleted item${missing.length > 1 ? 's' : ''} from this backup?\n\n${missing.slice(0, 12).map(([, x]) => '• ' + (x.title || x.text || 'Photo')).join('\n')}\n\nEverything you changed since stays as it is.`)) {
      missing.forEach(([k, x]) => (state[k] ??= []).push(x));
      toast(`Brought back ${missing.length} item${missing.length > 1 ? 's' : ''}`, 3500);
      return commit();
    }
    if (!confirm('Replace ALL current data with this backup? Changes made since the backup will be lost.')) return;
    state = Store.clean(data);
    Sync.replacing = true;
    commit();
  } catch (err) {
    alert('Could not read this copy: ' + err.message);
  }
}

// Refresh the greeting once a minute (morning → afternoon etc.)
setInterval(() => {
  renderTop(); rollDay();
  if (ui.tab === 'today' && document.querySelector('.dl-now') && !document.querySelector('.habit-menu, dialog[open]') && !drag && !press) renderKeep(); // the "now" point moves on
}, 60000);
addEventListener('resize', () => { drawLine(); drawLived(); });
document.fonts?.ready.then(() => { drawLine(); drawLived(); });
addEventListener('focus', rollDay);
window.addEventListener('hashchange', route);
document.addEventListener('touchstart', () => {}, { passive: true }); // without a touch listener iPhones ignore :active
route();
Copies.add(todayISO(), state);
checkVersion();
setInterval(checkVersion, 10 * 60e3);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { rollDay(); checkVersion(); } });
