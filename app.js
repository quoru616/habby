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
  clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  up: '<svg viewBox="0 0 24 24"><path d="M6 15l6-6 6 6"/></svg>',
  down: '<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>',
  prev: '<svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>',
  next: '<svg viewBox="0 0 24 24"><path d="M9 18l6-6-6-6"/></svg>',
  cal: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>',
  repeat: '<svg viewBox="0 0 24 24"><path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z"/></svg>',
  more: '<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
  arrow: '→',
};
// Edit this list freely: one quote per line.
const QUOTES = [
  'Do it for your future self.',
  "It's not hard. It's just new.",
  "You don't have to feel ready. Just start.",
  'Show up. Even on the bad days.',
  'Small steps, every day.',
  'Discipline is remembering what you want.',
  'Slow progress is still progress.',
  'Make today count.',
  'Dream big. Start small. Act now.',
  'The best time to start was yesterday. The next best is now.',
  "You're one day closer to your goals.",
  'Done is better than perfect.',
  "Don't count the days. Make the days count.",
  'Be stronger than your excuses.',
  'Future you is watching.',
  'Little by little, a little becomes a lot.',
  'Stay hungry. Stay foolish.',
  "Work hard in silence. Let success make the noise.",
  'One day or day one. You decide.',
  'Consistency is the real talent.',
  'Your only competition is who you were yesterday.',
  'Move fast. Learn faster.',
  "Build the life you don't need a vacation from.",
  'Focus on the step in front of you, not the whole staircase.',
];
const HABIT_COLORS = ['#c9524b', '#5b74d6', '#a259b5', '#3c9a85', '#c77a42', '#c4577f', '#6f8a3a'];

// ---------- state ----------
let state = Store.load();
const ui = {
  tab: 'today',
  day: todayISO(),          // date shown on Today
  reviewDay: reviewISO(),   // date shown on Review
  calMonth: todayISO().slice(0, 7),
  calDay: todayISO(),
  habitDay: todayISO(),     // date shown on Habits
  habitEdit: false,
  goalAdd: null,            // which goal section has its "add" form open
  whyFor: null,             // which undone item on Review has its "Why not?" field open
  editEv: null,             // which calendar item is being edited
};
// A page left open overnight moves on to the new day; a date you picked yourself stays.
let shown = { day: todayISO(), review: reviewISO() };
function rollDay() {
  const now = { day: todayISO(), review: reviewISO() };
  if (now.day === shown.day && now.review === shown.review) return;
  if (ui.reviewDay === shown.review && document.activeElement?.tagName !== 'TEXTAREA') ui.reviewDay = now.review;
  for (const k of ['day', 'habitDay', 'calDay']) if (ui[k] === shown.day) ui[k] = now.day;
  if (ui.calMonth === shown.day.slice(0, 7)) ui.calMonth = ui.calDay.slice(0, 7);
  shown = now;
  renderKeep();
}

function save() { Store.save(state); }
// ---------- a small message at the bottom: Undo after a delete, a new version of the app ----------
function toast(html, ms = 6000) {
  document.querySelector('.toast:not(.update)')?.remove();
  const t = Object.assign(document.createElement('div'), { className: 'toast', innerHTML: html });
  t.setAttribute('role', 'status');
  document.body.append(t);
  if (ms) setTimeout(() => t.remove(), ms);
  return t;
}
let lastDelete = null; // { before, after } JSON of the data around the last delete
// The site changed since this page loaded: offer a reload (no more Ctrl+Shift+R).
let shellTag = null;
async function checkVersion() {
  if (location.protocol === 'file:') return;
  try {
    const tags = await Promise.all(['index.html', 'app.js', 'style.css', 'designs.css', 'designs.js', 'sync.js'].map(f =>
      fetch(f, { method: 'HEAD', cache: 'no-store' }).then(r => r.headers.get('etag') || r.headers.get('last-modified'))));
    const tag = tags.join('|');
    if (shellTag && tag !== shellTag && !document.querySelector('.toast.update'))
      toast(`A new version of Habby is ready <button class="toast-btn" data-act="reload">Reload</button>`, 0).classList.add('update');
    shellTag ??= tag;
  } catch {}
}
function commit() { save(); render(); }
// Data that arrived from the cloud (sync.js): show it without sending it back up.
function applyRemote(data) {
  state = { ...Store.empty(), ...data }; Store.save(state, true);
  renderKeep();
}
// Redraw without disturbing someone who is typing: Review answers and "why not" get their text and cursor back
// (forms are kept by render itself).
function renderKeep() {
  const a = document.activeElement, keep = a?.matches?.('input, textarea') && a.closest('#page') && !a.closest('form') ? a : null;
  const sel = keep && '#page ' + keep.tagName + Object.entries(keep.dataset).map(([k, v]) => `[data-${k.replace(/[A-Z]/g, c => '-' + c.toLowerCase())}="${CSS.escape(v)}"]`).join('');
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
const WD = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const daysLabel = h => !h.days?.length || h.days.length === 7 ? 'every day' : h.days.map(i => WD[i]).join(', ');
const habitDay = date => state.habitLog[date] ?? { done: [], total: habitsOn(date).length };
const habitDone = (date, id) => habitDay(date).done.includes(id);
// habitLog[date].why[habitId] = reason a habit was skipped that day
const habitWhy = (date, id) => state.habitLog[date]?.why?.[id] ?? '';
// How many of the day's habits are ticked. Past days keep what was ticked (their total was fixed then),
// so changing a habit's weekdays never rewrites history; today and later ignore ticks of habits not planned.
function habitsDoneCount(date) {
  const log = state.habitLog[date];
  if (!log) return 0;
  if (date < todayISO()) return log.done.length;
  return log.done.filter(id => { const h = state.habits.find(x => x.id === id); return !h || habitOn(h, date); }).length;
}
function habitsComplete(date) {
  const log = state.habitLog[date];
  return !!log && log.total > 0 && habitsDoneCount(date) >= log.total;
}
// Counts days with every planned habit done. One missed day is forgiven ("never miss twice"):
// two misses in a row end the streak. Days with no habits planned are skipped.
function streak() {
  let d = todayISO(), n = 0, missed = 0;
  if (!habitsComplete(d)) d = addDays(d, -1); // today still counts as "in progress"
  const first = Object.keys(state.habitLog).sort()[0];
  while (first && d >= first) {
    if (habitsComplete(d)) { n++; missed = 0; }
    else if (habitsOn(d).length && ++missed === 2) break;
    d = addDays(d, -1);
  }
  return n;
}

// Gym streak: sessions in a row, not days. A session is anything named exactly "Gym": a calendar item, a habit or a task,
// ticked in any of those places. Rest days (and days removed with ×) are skipped; a planned session left unticked ends the run.
function gymSessions() {
  const isGym = x => norm(x.title) === 'gym', habits = state.habits.filter(isGym), today = todayISO();
  const days = [...state.events.filter(isGym).map(e => e.date), ...Object.keys(state.habitLog), ...Object.keys(state.days)].sort();
  const list = [];
  let run = 0, best = 0, known = habits.length > 0 || state.events.some(isGym), waiting = false;
  for (let d = days[0]; d && d <= today; d = addDays(d, 1)) {
    const ev = eventsOn(d).filter(isGym);
    const done = ev.some(e => evDone(d, e.id)) || habits.some(h => habitDone(d, h.id)) || !!state.days[d]?.tasks.some(t => isGym(t) && t.done);
    if (!done && !ev.length && !habits.some(h => habitOn(h, d))) continue;
    if (!done && d === today) { waiting = true; continue; } // still time to go
    run = done ? run + 1 : 0;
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
// Main holidays, worked out for any year. Only shown (Calendar, Schedule, Coming up): never saved, nothing to tick or edit,
// so Review, the bot and Telegram do not see them.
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
// The day streak is a cherry branch (the app's icon): every day in a row opens one more flower, seven make it full bloom.
// While today is unfinished the next bud is pink and waits. The gym streak is a barbell: every session adds a pair of plates.
const streakSeen = {}; // last drawn number per drawing, so only a new flower or plate moves
function grew(key, n) {
  const was = streakSeen[key];
  streakSeen[key] = n;
  return n > (was ?? n);
}
const FLOWER = [0, 72, 144, 216, 288].map(a => `<path class="petal" transform="rotate(${a})" d="M0 0C-5-3-7.5-9-3-14L0-11.8 3-14C7.5-9 5-3 0 0z"/>`).join('')
  + '<path class="stamen" d="M0 0L-2-4.5M0 0L3-3.5M0 0L4 2M0 0L0 4.5M0 0L-4 1"/><circle class="heart" r="1.6"/>';
function branch(n, waiting) {
  const spots = [[52, 52, -20], [80, 82, 15], [98, 34, 8], [130, 66, -12], [146, 20, 25], [182, 50, 4], [206, 12, -16]]; // x, y, tilt
  const isNew = grew('branch', n);
  return `<svg class="branch" viewBox="0 0 224 100" aria-hidden="true">
    <path class="wood draw" pathLength="1" d="M4 92C26 88 40 78 58 71S52 58 52 52C52 60 54 68 62 70S78 74 80 82C78 74 82 66 92 62S98 44 98 34C98 46 98 56 108 57S128 58 130 66C128 58 134 50 144 45S148 30 146 20C148 32 150 42 158 40S180 42 182 50C180 40 186 32 192 26S203 18 206 12"/>
    ${spots.map(([x, y, a], i) => `<g transform="translate(${x} ${y}) rotate(${a})">${i < n
      ? `<g class="flower${isNew && i === Math.min(n, 7) - 1 ? ' grew' : ''}">${FLOWER}</g>`
      : `<path class="bud${i === n && waiting ? ' next' : ''}" d="M0 3C-5 1-4.5-5 0-8 4.5-5 5 1 0 3z"/>`}</g>`).join('')}
    ${n >= 7 ? [[70, 20], [120, 92], [168, 78]].map(([x, y], i) => `<path class="petal fall" style="animation-delay:${i * 1.3}s" d="M${x} ${y}c-5-1-7-5-4-8 5 0 7 4 4 8z"/>`).join('') : ''}
  </svg>`;
}
function barbell(n) {
  const isNew = grew('barbell', n), k = Math.min(n, 6), H = [48, 48, 40, 40, 30, 30];
  const plate = (i, side) => `<rect class="plate p${i >> 1}${isNew && i === k - 1 ? ' grew' : ''}" style="--from:${side * 26}px" x="${112 + side * (46 + i * 9) - 3.5}" y="${32 - H[i] / 2}" width="7" height="${H[i]}" rx="3"/>`;
  return `<svg class="barbell" viewBox="0 0 224 64" aria-hidden="true">
    <path class="wood draw" pathLength="1" d="M8 32.5C40 31 60 33 112 32S190 31.5 216 32"/><path class="wood" d="M70 25v14M154 25v14"/>
    ${Array.from({ length: k }, (_, i) => plate(i, -1) + plate(i, 1)).join('')}
  </svg>`;
}
// Both streaks in one small line on Today: coloured once today's part is done, only an outline while it waits.
function streakBadges() {
  const d = todayISO(), s = streak(), g = gymSessions(), wait = habitsOn(d).length > 0 && !habitsComplete(d);
  streakSeen.branch ??= s; streakSeen.barbell ??= g.run; // ticked here first: the drawings still grow when Habits is opened
  const badge = (key, n, waiting, svg, text) => n ? `<a class="streak-badge${waiting ? '' : ' lit'}${grew(key, n) ? ' grew' : ''}" href="#habits" title="${waiting ? 'Waiting for today' : 'Kept going'}">${svg}${text}</a>` : '';
  return badge('b-day', s, wait, `<svg viewBox="-15 -15 30 30" aria-hidden="true">${FLOWER}</svg>`, `${s} ${s === 1 ? 'day' : 'days'}`)
    + badge('b-gym', g.run, g.waiting, '<svg class="bb" viewBox="0 0 30 20" aria-hidden="true"><path d="M1 10h28"/><rect x="4" y="5" width="4" height="10" rx="1.5"/><rect x="9" y="2" width="4" height="16" rx="1.5"/><rect x="17" y="2" width="4" height="16" rx="1.5"/><rect x="22" y="5" width="4" height="10" rx="1.5"/></svg>', `${g.run} gym`);
}
function gymCard() {
  const g = gymSessions();
  if (!g.known) return '';
  return `<section class="card streak">
    ${cardHead('Gym', g.best > g.run ? `<span class="muted small">Best: ${g.best}</span>` : '')}
    <div class="row streak-row">
      <span class="streak-num">${g.run}</span>
      <span class="muted">${g.run === 1 ? 'session' : 'sessions'} in a row<br><span class="small">Rest days don't count. Missing a planned one starts it over.</span></span>
    </div>
    ${barbell(g.run)}
    ${g.list.length || g.waiting ? `<div class="gym-log"><span class="muted small">Last sessions</span>${g.list.slice(-7).map(x => `<a class="${x.done ? 'on' : ''}" href="#calendar" data-act="cal-pick" data-date="${x.date}" title="${short(x.date)}: ${x.done ? 'done' : 'missed. Open the day to tick it'}" aria-label="${short(x.date)}: ${x.done ? 'done' : 'missed'}"></a>`).join('')}${g.waiting ? `<a class="next" href="#calendar" data-act="cal-pick" data-date="${todayISO()}" title="Today" aria-label="Today: not ticked yet"></a>` : ''}</div>` : ''}
  </section>`;
}
// Hand-drawn circle, a little uneven, for marking today in the calendar.
const handCircle = () => `<svg class="hand-circle" viewBox="0 0 44 38" aria-hidden="true"><path class="draw" pathLength="1" d="M25 5C12 3 3 11 4 20s12 15 22 13 15-11 13-19S27 3 15 8"/></svg>`;

// Soft round blob with a line looping through it, used as a small illustration.
function doodle() {
  if (Design.fancy) return Design.buddy(dayMood(), 'doodle');
  return `<svg class="doodle" viewBox="0 0 220 140" aria-hidden="true">
    <path class="blob" d="M120 22c26-6 52 10 56 36s-10 52-38 56-54-8-58-34 14-52 40-58z"/>
    <path class="draw" pathLength="1" d="M4 112c30-4 44-22 58-44s10-40-6-38-14 30 6 40 46 6 64-12 20-44 2-40-10 34 14 44 50 0 64-18 12-34-2-30-2 26 16 34 30 2 18-12"/>
  </svg>`;
}

function dateNav(value, act) {
  return `<div class="date-nav">
    <button class="icon-btn" data-act="${act}" data-step="-1" title="Previous day">${ICON.prev}</button>
    ${datePicker({ value, act: act + '-pick', clear: false, right: true })}
    <button class="icon-btn" data-act="${act}" data-step="1" title="Next day">${ICON.next}</button>
    ${value !== todayISO() ? `<button class="btn ghost" data-act="${act}" data-step="0">Today</button>` : ''}
  </div>`;
}

function todayQuote(offset = 0) {
  const today = todayISO();
  return QUOTES[(daysBetween(today.slice(0, 4) + '-01-01', today) + offset) % QUOTES.length];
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

function renderTop() {
  const h = new Date().getHours();
  const hello = h < 5 ? 'Good night' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
  const name = state.profile?.name || 'L';
  const today = todayISO();
  const p = dayProgress(today);
  document.getElementById('top-hello').textContent = '';
  document.getElementById('greeting').textContent = `${hello}, ${name}`;
  document.getElementById('top-sub').textContent = fmt(today, { weekday: 'long', day: 'numeric', month: 'long' }) +
    (!p.total ? '' : p.done === p.total ? ' · all tasks done' : ` · ${p.total - p.done} of ${p.total} tasks left`);
  ['avatar', 'avatar-top'].forEach(id => paintAvatar(document.getElementById(id), name, state.profile?.photo));
  const sq = document.getElementById('top-squiggle');
  if (!sq.innerHTML) sq.innerHTML = flourish();
  document.querySelector('.pg-art')?.remove();
  if (Design.fancy) { // the other looks name each tab instead of greeting on all of them
    const g = document.getElementById('greeting');
    g.textContent = { habits: 'Your habits', inbox: 'Your inbox', plan: 'The plan', review: 'Your review' }[ui.tab] ?? g.textContent;
    Design.mark(g);
    document.querySelector('.top').insertAdjacentHTML('beforeend', Design.buddy(dayMood(), 'pg-art'));
  }
}

// ---------- Today ----------
function tasksCard(d) {
  const tasks = dayTasks(d), rule = t => t.rep && state.repeats?.find(r => r.id === t.rep);
  // Offer to copy the last day that had tasks (looks back two weeks).
  let copyFrom = null;
  if (!tasks.length && !state.days[d]?.noCopy) {
    for (let i = 1; i <= 14 && !copyFrom; i++) {
      const prev = addDays(d, -i);
      if (state.days[prev]?.tasks.length) copyFrom = prev;
    }
  }
  return `<section class="card">
    ${cardHead(d === todayISO() ? 'Today\'s tasks' : fmt(d), dateNav(d, 'day'))}
    <form class="add-task" data-form="add-task">
      <input type="text" name="title" class="grow" placeholder="Add a main task" autocomplete="off">
      <button class="btn">Add</button>
    </form>
    ${tasks.map(t => {
      const sd = t.subtasks.filter(s => s.done).length;
      return `<div class="task">
        <div class="row task-head" data-task="${t.id}">
          <label class="check grow ${t.done ? 'done' : ''}${just('t' + t.id)}">
            <input type="checkbox" data-act="toggle-task" data-id="${t.id}" ${t.done ? 'checked' : ''}>
            <span class="task-title">${esc(t.title)}</span>
          </label>
          ${rule(t) ? `<span class="rep-mark" title="Repeats ${everyLabel(rule(t))}">${ICON.repeat}</span>` : ''}
          ${t.remind ? `<span class="remind-tag" title="Telegram reminder"><svg viewBox="0 0 24 24"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10.3 21a1.9 1.9 0 0 0 3.4 0"/></svg>${esc(t.remind)}</span>` : ''}
          ${t.subtasks.length ? `<span class="tag ${sd === t.subtasks.length ? 'c-teal' : 'c-purple'}">${sd}/${t.subtasks.length}</span>` : ''}
          <button class="icon-btn task-more" data-act="task-menu" title="Timer, subtask, repeat, rename, delete (or press and hold the task)" aria-label="Task actions">${ICON.more}</button>
        </div>
        ${t.subtasks.length ? `<ul class="subtasks">${t.subtasks.map(s => `
          <li>
            <label class="check grow ${s.done ? 'done' : ''}${just('s' + s.id)}">
              <input type="checkbox" data-act="toggle-sub" data-id="${t.id}" data-sub="${s.id}" ${s.done ? 'checked' : ''}>
              <span>${esc(s.title)}</span>
            </label>
            <button class="icon-btn" data-act="rename-sub" data-id="${t.id}" data-sub="${s.id}" title="Rename">${ICON.edit}</button>
            <button class="icon-btn danger" data-act="delete-sub" data-id="${t.id}" data-sub="${s.id}" title="Delete">${ICON.del}</button>
          </li>`).join('')}</ul>` : ''}
        ${ui.subFor === t.id ? `<form class="add-sub" data-form="add-sub" data-id="${t.id}">
          <input type="text" name="title" placeholder="Subtask, then Enter" autocomplete="off">
        </form>` : ''}
      </div>`;
    }).join('')}
    ${!tasks.length ? '<div class="empty">No tasks for this day yet.</div>' : ''}
    ${state.inbox?.length ? `<a class="inbox-hint muted small" href="#inbox">${state.inbox.length} in Inbox · sort ${ICON.next}</a>` : ''}
    <div class="chips">
      ${copyFrom ? `<span class="chip chip-x"><button data-act="copy-day" data-from="${copyFrom}">Copy tasks from ${fmt(copyFrom, { weekday: 'short', day: 'numeric', month: 'short' })}</button><button data-act="no-copy" title="Hide" aria-label="Hide">✕</button></span>` : ''}
    </div>
  </section>`;
}

// The day in time order: calendar items and tasks that have a time (reminder or logged start), with a "now" line today.
function scheduleCard(d) {
  const rows = shownOn(d).map(e => ({ time: e.time, html: `<div class="list-row">
        ${evCheck(d, e)}
        <span class="dot ${evColor(e)}"></span>
        <span class="time">${e.time ? esc(e.time) : '—'}</span>
        <span class="grow">${e.yearly ? '🎂 ' : ''}${esc(e.title)}</span>
      </div>` })).concat(dayTasks(d).filter(t => t.remind || t.at).map(t => ({ time: t.remind || t.at, html: `<div class="list-row">
        <span class="dot c-purple"></span>
        <span class="time">${esc(t.remind || t.at)}</span>
        <span class="grow${t.done ? ' muted strike' : ''}">${esc(t.title)}</span>
      </div>` }))).sort((a, b) => (a.time || '99').localeCompare(b.time || '99'));
  const now = new Date().toTimeString().slice(0, 5), at = rows.findIndex(r => !r.time || r.time > now);
  if (d === todayISO() && rows.some(r => r.time)) rows.splice(at < 0 ? rows.length : at, 0, { html: `<div class="now-line"><span>${now}</span></div>` });
  return `<section class="card">
    ${cardHead('Schedule', `<a class="link" href="#calendar" data-act="cal-pick" data-date="${d}">Open ${ICON.arrow}</a>`)}
    ${rows.length ? rows.map(r => r.html).join('') : '<div class="empty">Nothing in the calendar for this day.</div>'}
    ${comingUp(d)}
  </section>`;
}

// The next few one-off things (no classes or workdays) and planned tasks, under the day's schedule.
function comingUp(d) {
  const items = [];
  for (let i = 1; i <= 7; i++) {
    const day = addDays(d, i);
    shownOn(day).filter(e => !e.weekly && !e.workdays).forEach(e => items.push({ day, title: (e.yearly ? '🎂 ' : '') + e.title, color: evColor(e), time: e.time }));
    (state.days[day]?.tasks ?? []).filter(t => !t.done).forEach(t => items.push({ day, title: t.title, color: 'c-purple' }));
  }
  return items.length ? `<div class="eyebrow coming-up">Coming up</div>${items.slice(0, 4).map(x => `<div class="list-row">
      <span class="dot ${x.color}"></span>
      <span class="grow">${esc(x.title)}${x.time ? ` <span class="muted small">${esc(x.time)}</span>` : ''}</span>
      ${dateTag(x.day)}
    </div>`).join('')}` : '';
}

// A goal can lean on a habit: how many of this month's planned days it was done.
function goalHabit(g) {
  const h = state.habits.find(h => h.id === g.habit), today = todayISO();
  if (!h) return null;
  let done = 0, plan = 0;
  for (let d = today.slice(0, 8) + '01'; d <= today; d = addDays(d, 1)) {
    if (habitDone(d, h.id)) { done++; plan++; } else if (habitOn(h, d)) plan++;
  }
  return { done, plan };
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
  return `<section class="card">
    ${cardHead('Goals', `<a class="link" href="#goals">All goals ${ICON.arrow}</a>`)}
    ${active.length ? active.slice(0, 3).map(g => `<div class="list-row">
        <span class="dot c-pink"></span><span class="grow">${esc(g.title)}</span>${goalTag(g)}
      </div>`).join('') : '<div class="empty">No goals yet. <a href="#goals">Add your first goal</a>.</div>'}
  </section>`;
}

function habitsMiniCard(d) {
  const list = habitsOn(d), done = list.filter(h => habitDone(d, h.id)).length;
  const streaks = streakBadges();
  return `<section class="card">
    ${cardHead('Habits', `<a class="link" href="#habits">Open ${ICON.arrow}</a>`)}
    ${list.length ? `<div class="pills">${list.map(h => `
        <button class="pill ${habitDone(d, h.id) ? 'done' : ''}${just('h' + h.id)}" style="--hc:${h.color}" data-act="toggle-habit" data-id="${h.id}" data-date="${d}">
          <span class="habit-fill"></span><span>${esc(h.title)}</span></button>`).join('')}</div>`
      : `<div class="empty">${state.habits.length ? 'No habits planned for this day.' : 'No habits yet. <a href="#habits">Add your daily routine</a>.'}</div>`}
    ${list.length || streaks ? `<div class="muted small streak-line">${list.length ? `<span>${done} of ${list.length} done</span>` : ''}${streaks}</div>` : ''}
  </section>`;
}

// What got done each day this week: tasks, habits and routine items, against what was planned.
function weekDoneCard(d) {
  const mon = addDays(d, -((parse(d).getDay() + 6) % 7)), today = todayISO();
  const days = Array.from({ length: 7 }, (_, i) => addDays(mon, i)).map(day => {
    const tasks = state.days[day]?.tasks ?? [], log = state.habitLog[day];
    const routine = eventsOn(day).filter(e => !e.yearly);
    const kinds = [
      { done: tasks.filter(t => t.done).length, plan: tasks.length },
      { done: habitsDoneCount(day), plan: log?.total ?? (day <= today ? habitsOn(day).length : 0) },
      { done: routine.filter(e => evDone(day, e.id)).length, plan: routine.length },
    ];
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
  // Old reviews had a focus for tomorrow; now the next day's advice comes from Claude's notes.
  const prev = review(addDays(d, -1)), focus = prev.focus?.trim(), note = prev.claude?.trim().split('\n')[0].replace(/^[•\-*\s]+/, '');
  return `
    <a class="hero" href="#review" data-act="review-yesterday">
      ${doodle()}
      <span class="eyebrow">Quote of the day</span>
      <span class="hand">${esc(todayQuote())}</span>
      <span class="hero-focus">${focus ? `Today's focus: <b>${esc(focus)}</b>` : note ? `From Claude: ${esc(note.length > 90 ? note.slice(0, 88) + '…' : note)}` : 'Yesterday\'s review'} ${ICON.next}</span>
    </a>
    <div class="today-grid">
      ${tasksCard(d)}
      <div class="stack today-a">
        ${habitsMiniCard(d)}
        ${scheduleCard(d)}
        ${goalsMiniCard()}
      </div>
    </div>`;
}

// ---------- Habits ----------
function renderHabits() {
  const d = ui.habitDay;
  const today = todayISO();
  const monday = addDays(d, -((parse(d).getDay() + 6) % 7));
  const week = Array.from({ length: 7 }, (_, i) => addDays(monday, i));
  const list = habitsOn(d), off = state.habits.filter(h => !habitOn(h, d));
  const s = streak();
  return `<div class="grid">
    <section class="card">
      ${cardHead(d === today ? 'Daily routine' : fmt(d), `
        <button class="link" style="background:none;border:0;cursor:pointer" data-act="habit-edit">${ui.habitEdit ? 'Done' : 'Edit'}</button>`)}
      <div class="week">${week.map(w => `
        <button class="wday${w === d ? ' sel' : ''}${habitsComplete(w) ? ' full' : ''}${w > today ? ' future' : ''}" data-act="habit-day" data-date="${w}">
          <span>${fmt(w, { weekday: 'short' }).slice(0, 2)}</span><b>${parse(w).getDate()}</b></button>`).join('')}
      </div>
      <div class="habits">
        ${list.map(h => `<div class="row">
          <button class="habit ${habitDone(d, h.id) ? 'done' : ''}${just('h' + h.id)}" style="--hc:${h.color}" data-act="toggle-habit" data-id="${h.id}" data-date="${d}">
            <span class="habit-fill"></span>
            <span class="grow">${esc(h.title)}${h.timed ? `<span class="habit-timed" title="Takes time: log minutes in Review">${ICON.clock}</span>` : ''}${h.days?.length && h.days.length < 7 ? `<span class="habit-days">${daysLabel(h)}</span>` : ''}</span>
            <span class="habit-check"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>
          </button>
          ${ui.habitEdit ? `
            <button class="icon-btn" data-act="rename-habit" data-id="${h.id}" title="Rename">${ICON.edit}</button>
            <button class="icon-btn danger" data-act="delete-habit" data-id="${h.id}" title="Delete">${ICON.del}</button>` : ''}
        </div>`).join('')}
      </div>
      ${!state.habits.length ? '<div class="empty">Add the things you want to do every day.</div>' : ''}
      ${off.length ? `<div class="muted small habits-off">Not on ${d === today ? 'today' : fmt(d, { weekday: 'long' })}: ${off.map(h => `<button class="chip" data-act="habit-menu" data-id="${h.id}" title="Change, move or delete">${esc(h.title)} · ${daysLabel(h)}</button>`).join(' ')}</div>` : ''}
      <form class="add-task" data-form="add-habit">
        <input type="text" name="title" class="grow" placeholder="New daily habit" autocomplete="off">
        <button class="btn">Add</button>
      </form>
    </section>

    <div class="stack">
      <section class="card streak">
        ${cardHead('Streak')}
        <div class="row streak-row">
          <span class="streak-num">${s}</span>
          <span class="muted">${s === 1 ? 'day' : 'days'} with every habit done<br><span class="small">One missed day is fine. Two in a row ends it.</span></span>
        </div>
        ${branch(s, habitsOn(today).length > 0 && !habitsComplete(today))}
      </section>
      ${gymCard()}
    </div>
  </div>
  ${habitGraph()}`;
}

// GitHub-style grid: one square per day, darker blue = more of the routine done.
function habitGraph() {
  const today = todayISO();
  const weeks = 26;
  const thisMonday = addDays(today, -((parse(today).getDay() + 6) % 7));
  const start = addDays(thisMonday, -7 * (weeks - 1));
  let cols = '', months = '', lastMonth = '';
  for (let w = 0; w < weeks; w++) {
    const monday = addDays(start, w * 7);
    const mon = fmt(monday, { month: 'short' });
    months += `<span>${mon !== lastMonth && (w || fmt(addDays(monday, 14), { month: 'short' }) === mon) ? mon : ''}</span>`; // a month that is almost over at the left edge would run into the next one
    lastMonth = mon;
    let cells = '';
    for (let i = 0; i < 7; i++) {
      const d = addDays(monday, i);
      if (d > today) { cells += '<span class="gcell future"></span>'; continue; }
      const log = state.habitLog[d];
      const ratio = log?.total ? habitsDoneCount(d) / log.total : 0;
      const lvl = ratio >= 1 ? 4 : ratio > 0.66 ? 3 : ratio > 0.33 ? 2 : ratio > 0 ? 1 : 0;
      cells += `<button class="gcell l${lvl}" data-act="habit-day" data-date="${d}" title="${fmt(d, { day: 'numeric', month: 'short' })}: ${log ? habitsDoneCount(d) + ' of ' + log.total : 'nothing'} done"></button>`;
    }
    cols += `<div class="gcol">${cells}</div>`;
  }
  const fullDays = Object.keys(state.habitLog).filter(habitsComplete).length;
  return `<section class="card graph-card">
    ${cardHead('Last 6 months', `<span class="muted small">${fullDays} full ${fullDays === 1 ? 'day' : 'days'}</span>`)}
    <div class="graph-scroll">
      <div class="graph">
        <div class="gmonths">${months}</div>
        <div class="gbody">
          <div class="gdays"><span></span><span>Tue</span><span></span><span>Thu</span><span></span><span>Sat</span><span></span></div>
          ${cols}
        </div>
      </div>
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
// What you logged on a past day, so you can look back and compare.
function calTimeLog(d) {
  const items = logItems(d).filter(i => i.spent), slots = activitySlots();
  if (!items.length) return '';
  return `<div class="cal-log">
    <div class="row"><span class="eyebrow grow">Time spent · ${fmtMin(items.reduce((s, i) => s + i.spent, 0))}</span>
      <button class="chip" data-act="open-review" data-date="${d}">Open review →</button></div>
    ${items.sort((a, b) => (a.at || '99').localeCompare(b.at || '99')).map(i => `<div class="list-row">
      <span class="time">${i.at || '—'}</span><span class="dot" style="background:${actColor(i, slots)}"></span>
      <span class="grow">${esc(i.title)}</span><span class="muted">${fmtMin(i.spent)}</span></div>`).join('')}
  </div>`;
}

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

  const upcoming = [];
  for (let i = 0; i <= 30; i++) {
    const d = addDays(today, i);
    shownOn(d).filter(e => !e.weekly && !e.workdays).forEach(e => upcoming.push({ ...e, on: d }));
  }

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
          return `<button class="${cls}" data-act="cal-pick" data-date="${d}"${info.photo ? ` style="--photo:url('${info.photo}')"` : ''}>
            <span class="num">${d === today ? handCircle() : ''}${parse(d).getDate()}</span>
            ${info.fav ? `<span class="cal-fav${just('fav' + d)}" title="Favourite day">${ICON.heart}</span>` : ''}
            ${ev.map(e => `<span class="cal-ev ${evColor(e)}${evDone(d, e.id) ? ' done' : ''}" title="${e.time ? esc(e.time) + ' ' : ''}${esc(e.title)}">${esc(e.title)}</span>`).join('')}
            ${dayTotal(d) ? `<span class="cal-time">${fmtMin(dayTotal(d))}</span>` : ''}
            <span class="cal-dots">${ev.map(e => `<span class="dot ${evColor(e)}"></span>`).join('')}</span>
          </button>`;
        }).join('')}
      </div>
    </section>

    <div class="stack">
      <section class="card">
        ${dayInfo(sel).photo ? `<img class="day-photo" src="${dayInfo(sel).photo}" alt="">` : ''}
        <div class="day-big">
          <span class="day-num">${parse(sel).getDate()}</span>
          <span class="grow"><span class="eyebrow">${fmt(sel, { weekday: 'long' })}</span><br><span class="muted">${fmt(sel, { month: 'long', year: 'numeric' })}</span></span>
          ${favBtn(sel)}
          ${dayInfo(sel).photo
            ? `<button class="icon-btn" data-act="day-nophoto" data-date="${sel}" title="Remove the photo">${ICON.nophoto}</button>`
            : `<button class="icon-btn" data-act="day-photo" data-date="${sel}" title="Add a photo to this day">${ICON.photo}</button>`}
        </div>
        ${selEvents.length ? selEvents.map(e => ui.editEv === e.id ? eventForm(e) : `<div class="list-row">
            ${evCheck(sel, e)}
            <span class="time">${e.time ? esc(e.time) : 'all day'}</span>
            <span class="dot ${evColor(e)}"></span>
            <span class="grow">${esc(e.title)}${repeats(e) ? ` <span class="muted small">${repeats(e)}</span>` : ''}${evWhy(sel, e)}</span>
            ${e.holiday ? '<span class="muted small">holiday</span>' : `<button class="icon-btn" data-act="edit-event" data-id="${e.id}" title="Edit">${ICON.edit}</button>
            <button class="icon-btn danger" data-act="delete-event" data-id="${e.id}" data-date="${sel}" title="${repeats(e) ? 'Remove from this day only' : 'Delete'}">${ICON.del}</button>`}
          </div>`).join('') : '<div class="empty">Nothing planned for this day.</div>'}
        ${calTimeLog(sel)}
        <form class="form-row" data-form="add-event">
          <input type="text" name="title" placeholder="Add to the day" required autocomplete="off">
          ${timePicker()}
          ${kindSelect()}
          <button class="btn">Add</button>
        </form>
      </section>

      ${favDaysCard()}
      <section class="card">
        ${cardHead('Next 30 days')}
        ${upcoming.length ? upcoming.map(e => `<div class="list-row">
            <span class="dot ${evColor(e)}"></span>
            <span class="grow">${esc(e.title)}${e.time ? ` <span class="muted small">${esc(e.time)}</span>` : ''}</span>
            ${dateTag(e.on)}
          </div>`).join('') : '<div class="empty">No events coming up.</div>'}
      </section>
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
function goalCard(g) {
  const p = g.done ? null : goalHabit(g);
  return `<section class="card goal${g.photo ? ' has-photo' : ''}"${g.photo ? ` style="--photo:url('${g.photo}')"` : ''}>
    <div class="row">
      <label class="check grow ${g.done ? 'done' : ''}${just('g' + g.id)}">
        <input type="checkbox" data-act="toggle-goal" data-id="${g.id}" ${g.done ? 'checked' : ''}>
        <span class="task-title">${esc(g.title)}</span>
      </label>
      <button class="icon-btn" data-act="rename-goal" data-id="${g.id}" title="Rename">${ICON.edit}</button>
      ${g.photo ? `<button class="icon-btn" data-act="goal-nophoto" data-id="${g.id}" title="Remove background">${ICON.nophoto}</button>`
        : `<button class="icon-btn" data-act="goal-photo" data-id="${g.id}" title="Add a background photo">${ICON.photo}</button>`}
      ${datePicker({ value: g.deadline || '', act: 'goal-deadline', id: g.id, icon: true, right: true })}
      ${g.done ? '' : `<button class="icon-btn" data-act="move-goal" data-id="${g.id}" title="Move to ${horizon(g) === 'short' ? 'long' : 'short'}-term">⇅</button>`}
      <button class="icon-btn danger" data-act="delete-goal" data-id="${g.id}" title="Delete">${ICON.del}</button>
    </div>
    ${p ? `<div class="bar"><div data-anim="goal${g.id}" data-to="${p.plan ? Math.round(p.done / p.plan * 100) : 0}"></div></div>` : '<div style="height:12px"></div>'}
    ${!g.done && state.habits.length ? `<div class="goal-habit">
      <select data-act="goal-habit" data-id="${g.id}" aria-label="Habit for this goal">
        <option value="">Link a habit…</option>
        ${state.habits.map(h => `<option value="${h.id}" ${h.id === g.habit ? 'selected' : ''}>${esc(h.title)}</option>`).join('')}
      </select>
      ${p ? `<span>${p.done} of ${p.plan} ${p.plan === 1 ? 'day' : 'days'} this month</span>` : ''}</div>` : ''}
    <div class="goal-foot">
      <span>${g.deadline ? 'by ' + fmt(g.deadline, { day: 'numeric', month: 'short', year: 'numeric' }) : 'Anytime'}</span>
      ${goalTag(g)}
    </div>
  </section>`;
}

// Goals saved before horizons existed: within ~4 months counts as short-term.
const horizon = g => g.horizon || (g.deadline && daysBetween(todayISO(), g.deadline) <= 120 ? 'short' : 'long');
const HORIZONS = [
  { key: 'short', title: 'Short-term', sub: 'Weeks to a few months. Concrete and close.' },
  { key: 'long', title: 'Long-term', sub: 'A year and beyond. Who you are becoming.' },
];

// Plan: the calendar, then goals below it (they were two tabs).
function renderPlan() {
  return `${renderCalendar()}<h2 class="section-title page-section" id="sec-goals">Goals</h2>${renderGoals()}`;
}

function renderGoals() {
  const active = state.goals.filter(g => !g.done)
    .sort((a, b) => (a.deadline || '9999').localeCompare(b.deadline || '9999'));
  const done = state.goals.filter(g => g.done);
  return `
    <div class="goal-cols">${HORIZONS.map(h => {
      const list = active.filter(g => horizon(g) === h.key);
      return `<section class="goal-section">
        <div class="goal-section-head">
          <h2 class="section-title">${h.title}</h2><span class="muted small">${list.length}</span>
          <span class="section-sub muted">${h.sub}</span>
        </div>

        <div class="goals-grid">${list.map(goalCard).join('')}</div>
        ${ui.goalAdd === h.key ? `<form class="card goal-add" data-form="add-goal" data-horizon="${h.key}">
          <input type="text" name="title" placeholder="What do you want to achieve?" required autocomplete="off">
          <div class="row">
            ${datePicker({ name: 'deadline', placeholder: 'Deadline (optional)' })}
            <span class="grow"></span>
            <button type="button" class="btn ghost" data-act="goal-add" data-h="${h.key}">Cancel</button>
            <button class="btn">Add</button>
          </div>
        </form>` : `<button class="add-bar" data-act="goal-add" data-h="${h.key}">
          <svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>Add ${h.title.toLowerCase()} goal</button>`}
      </section>`;
    }).join('')}</div>
    ${done.length ? `<details><summary>Completed (${done.length})</summary><div class="goals-grid">${done.map(goalCard).join('')}</div></details>` : ''}`;
}

// ---------- Notes: advice from yourself, to reread when you forget ----------
// Inbox: anything dropped here (app or bot) without a day yet. Sort it later: a task for today/tomorrow, a note, or delete.
function renderInbox() {
  const items = state.inbox ?? [], tomorrow = addDays(todayISO(), 1);
  return `<section class="notes inbox">
    <div class="goal-section-head">
      <h2 class="section-title">Inbox</h2><span class="muted small">${items.length}</span>
      <button class="icon-btn inbox-search" data-act="search" title="Search everything" aria-label="Search everything">${ICON.search}</button>
      <span class="section-sub muted">Drop anything here, from the app or the bot. Sort it when you have a minute.</span>
    </div>
    <form class="form-row notes-add" data-form="add-inbox">
      <input type="text" name="title" placeholder="Anything on your mind…" required autocomplete="off">
      <button class="btn">Add</button>
    </form>
    ${items.length ? `<ol class="inbox-list">${items.map(n => `<li class="inbox-item${just('in' + n.id)}">
        <span class="inbox-text">${esc(n.text)}${n.from ? ` <span class="muted small">not done ${fmt(n.from, { weekday: 'short', day: 'numeric', month: 'short' })}</span>` : ''}${n.subtasks?.length ? ` <span class="tag">${n.subtasks.length} subtask${n.subtasks.length > 1 ? 's' : ''}</span>` : ''}</span>
        <span class="inbox-acts">
          <button class="chip" data-act="inbox-to" data-to="${todayISO()}" data-id="${n.id}">Today</button>
          <button class="chip" data-act="inbox-to" data-to="${tomorrow}" data-id="${n.id}">Tomorrow</button>
          ${datePicker({ act: 'inbox-date', id: n.id, icon: true, right: true, clear: false })}
          <button class="chip" data-act="inbox-note" data-id="${n.id}">Note</button>
          <button class="icon-btn" data-act="inbox-menu" data-id="${n.id}" title="Edit or delete" aria-label="Edit or delete">${ICON.more}</button>
        </span>
      </li>`).join('')}</ol>` : '<div class="empty">Empty. Nothing on your mind, or all sorted.</div>'}
  </section>
  ${renderNotes()}`;
}

function renderNotes() {
  const notes = state.notes ?? [];
  return `<section class="notes">
    <div class="goal-section-head">
      <h2 class="section-title">Notes to self</h2><span class="muted small">${notes.length}</span>
      <span class="section-sub muted">What you have learned about yourself. Write it down, come back when you forget.</span>
    </div>
    <form class="form-row notes-add" data-form="add-note">
      <input type="text" name="title" placeholder="Add a note to self" required autocomplete="off">
      <button class="btn">Add</button>
    </form>
    ${notes.length ? `<ol class="note-list">${notes.map(n => `<li class="note-item">
        <span class="note-text hand">${esc(n.text)}</span>
        <span class="note-date muted small">${fmt(n.created, { day: 'numeric', month: 'short' })}</span>
        <button class="icon-btn" data-act="rename-note" data-id="${n.id}" title="Edit">${ICON.edit}</button>
        <button class="icon-btn danger" data-act="delete-note" data-id="${n.id}" title="Delete">${ICON.del}</button>
      </li>`).join('')}</ol>` : '<div class="empty">Nothing yet. The first thing that bothers you goes here.</div>'}
  </section>`;
}

// ---------- time log: how long the things you did took ----------
// A done task keeps it on itself (spent: minutes, at: "HH:MM" start); a habit in habitLog[date].time[id].
const fmtMin = m => !m ? '0m' : [m >= 60 ? Math.floor(m / 60) + 'h' : '', m % 60 ? (m % 60) + 'm' : ''].filter(Boolean).join(' ');
const toMin = hhmm => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };

function logItems(date) {
  const tasks = (state.days[date]?.tasks ?? []).filter(t => t.done)
    .map(t => ({ kind: 'task', id: t.id, title: t.title, spent: t.spent || 0, at: t.at || '', color: 'var(--accent)' }));
  const times = state.habitLog[date]?.time ?? {};
  // only habits marked "takes time" ask for minutes (plus any that already have time logged)
  const habits = state.habits.filter(h => habitDone(date, h.id) && (h.timed || times[h.id]?.spent))
    .map(h => ({ kind: 'habit', id: h.id, title: h.title, spent: times[h.id]?.spent || 0, at: times[h.id]?.at || '', color: h.color }));
  return [...tasks, ...habits];
}
function logEntry(date, kind, id) {
  if (kind === 'task') return findTask(date, id);
  const log = state.habitLog[date] ??= { done: [], total: habitsOn(date).length };
  return (log.time ??= {})[id] ??= {};
}
// Each activity keeps one chart colour: slots go out in the order activities were first logged (max 6, then "Other").
function activitySlots() {
  const slots = {};
  let n = 0;
  [...new Set(Object.keys(state.days).concat(Object.keys(state.habitLog)))].sort().forEach(d => logItems(d).forEach(i => {
    const k = i.title.trim().toLowerCase();
    if (i.spent && !(k in slots)) slots[k] = n < 6 ? ++n : 0;
  }));
  return slots;
}
const slotColor = slot => slot ? `var(--s${slot})` : 'var(--s-other)';
// Colour of a logged item, the same everywhere (list, day strip, calendar, chart).
const actColor = (i, slots) => { const k = i.title.trim().toLowerCase(); return k in slots ? slotColor(slots[k]) : i.color; };
// Typed time → minutes: "40" = 40 min, "1:20", "1h 20m", "1.5h" (also год/хв). null = cannot read it.
function parseDuration(text) {
  const s = text.trim().toLowerCase().replace(',', '.');
  if (!s) return 0;
  let m = s.match(/^(\d+):(\d{1,2})$/);
  if (m) return Math.min(1440, +m[1] * 60 + +m[2]);
  if (/^\d+(\.\d+)?$/.test(s)) return Math.min(1440, Math.round(+s));
  const h = s.match(/(\d+(?:\.\d+)?)\s*(h|г)/), mi = s.match(/(\d+)\s*(m|х)/);
  return h || mi ? Math.min(1440, Math.round((h ? +h[1] * 60 : 0) + (mi ? +mi[1] : 0))) : null;
}
const dayTotal = date => logItems(date).reduce((s, i) => s + i.spent, 0);

// How the day's logged time splits between activities.
function dayStrip(items) {
  const slots = activitySlots(), spent = items.filter(i => i.spent);
  return spent.length ? `<div class="log-split">${spent.map(i => `<span style="flex:${i.spent};background:${actColor(i, slots)}" title="${esc(i.title)} · ${fmtMin(i.spent)}"></span>`).join('')}</div>` : '';
}

function timeLogCard(d) {
  const items = logItems(d), total = items.reduce((s, i) => s + i.spent, 0), slots = activitySlots();
  return `<section class="card timelog">
    ${cardHead('Where the time went', total ? `<span class="hand log-total">${fmtMin(total)}</span>` : '')}
    ${items.length ? items.map(i => `<div class="log-row${just('log' + i.id)}">
        <span class="log-dot" style="background:${actColor(i, slots)}"></span>
        <span class="grow log-title">${esc(i.title)}${i.kind === 'habit' ? ' <span class="muted small">habit</span>' : ''}</span>
        <input class="log-input hand" data-act="log-set" data-kind="${i.kind}" data-id="${i.id}" value="${i.spent ? fmtMin(i.spent) : ''}" placeholder="min" autocomplete="off" title="Type the time: 40, 1:20 or 1h 20m">
      </div>`).join('') + dayStrip(items)
    : '<div class="empty">Nothing ticked off on this day yet. Done tasks and habits that take time show up here, and you type how long each one took.</div>'}
  </section>`;
}

function weekChart(d) {
  const mon = addDays(d, -((parse(d).getDay() + 6) % 7));
  const days = [0, 1, 2, 3, 4, 5, 6].map(k => addDays(mon, k));
  const slots = activitySlots(), keyOf = i => i.title.trim().toLowerCase();
  const cols = days.map(day => {
    const items = logItems(day).filter(i => i.spent), by = {};
    items.forEach(i => { const sl = slots[keyOf(i)] ?? 0; by[sl] = (by[sl] || 0) + i.spent; });
    return { day, by, items, total: items.reduce((a, i) => a + i.spent, 0) };
  });
  const total = cols.reduce((s, c) => s + c.total, 0);
  if (!total) return ''; // nothing logged this week, nothing to show
  // average over the days of this week that have already started
  const lastDay = todayISO() < days[6] ? (todayISO() < mon ? mon : todayISO()) : days[6];
  const avg = Math.round(total / (daysBetween(mon, lastDay) + 1));
  const lastAvg = Math.round(days.reduce((s, day) => s + dayTotal(addDays(day, -7)), 0) / 7);
  const pct = lastAvg ? Math.round((avg - lastAvg) / lastAvg * 100) : null;
  const top = Math.ceil(Math.max(60, ...cols.map(c => c.total)) / 60) * 60; // scale up to whole hours
  const y = m => (1 - m / top) * 100;
  const legend = {};
  cols.forEach(c => c.items.forEach(i => { const sl = slots[keyOf(i)] ?? 0; (legend[sl] ??= { title: sl ? i.title : 'Other', min: 0 }).min += i.spent; }));
  const order = Object.keys(legend).map(Number).sort((a, b) => (a || 99) - (b || 99));
  const arrow = up => `<svg viewBox="0 0 24 24"><path d="${up ? 'M12 19V5M6 11l6-6 6 6' : 'M12 5v14M6 13l6 6 6-6'}"/></svg>`;

  return `<section class="card week-chart">
    ${cardHead('Time this week', `<span class="muted small">${fmt(mon, { day: 'numeric', month: 'short' })} – ${fmt(days[6], { day: 'numeric', month: 'short' })}</span>`)}
    <div class="wc-avg"><span><span class="eyebrow">Daily average</span><br><b>${fmtMin(avg)}</b></span>
      ${pct ? `<span class="wc-delta">${arrow(pct > 0)}${Math.abs(pct)}% ${pct > 0 ? 'more' : 'less'} than last week</span>` : ''}</div>
    <div class="wc-plot" role="img" aria-label="Logged time per day this week, daily average ${fmtMin(avg)}">
      <span class="wc-grid" style="top:0"></span><span class="wc-tick" style="top:0">${fmtMin(top)}</span>
      <span class="wc-grid mid" style="top:50%"></span><span class="wc-tick" style="top:50%">${fmtMin(top / 2)}</span>
      <span class="wc-tick" style="top:100%">0</span>
      ${avg ? `<span class="wc-avgline" style="top:${y(avg)}%"></span><span class="wc-tick wc-avgtick" style="top:${y(avg)}%">avg</span>` : ''}
      ${cols.map((c, ci) => `<button class="wc-col" data-act="rday-set" data-date="${c.day}"
          title="${fmt(c.day, { weekday: 'short', day: 'numeric', month: 'short' })}: ${fmtMin(c.total)}${c.items.map(i => '&#10;' + esc(i.title) + ' · ' + fmtMin(i.spent)).join('')}">
          ${order.filter(sl => c.by[sl]).map((sl, k) => `<span class="wc-seg" style="height:calc(${c.by[sl] / top * 100}% - 2px);background:${slotColor(sl)};animation-delay:${ci * 50 + k * 30}ms"></span>`).join('')}
        </button>`).join('')}
    </div>
    <div class="wc-days">${days.map(day => `<span class="${day === d ? 'sel' : ''}">${fmt(day, { weekday: 'narrow' })}</span>`).join('')}</div>
    <div class="wc-legend">${order.map(sl => `<div><span class="k"><i style="background:${slotColor(sl)}"></i>${esc(legend[sl].title)}</span><span class="v">${fmtMin(legend[sl].min)}</span></div>`).join('')}</div>
    <div class="wc-total"><span>Total time</span><b>${fmtMin(total)}</b></div>
  </section>`;
}

// ---------- Review ----------
// Rating of the day: 0.5 to 5 stars in half steps. Old 1-5 "mood" values still count.
const rating = r => r.rating ?? r.mood ?? 0;
const ratingWord = v => !v ? 'Not rated' : v <= 1 ? 'Rough' : v <= 2 ? 'Meh' : v <= 3 ? 'Okay' : v <= 4 ? 'Good' : 'Great';
const STAR = '<svg viewBox="0 0 24 24"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z"/></svg>';

// Simple rules for now; later Claude writes smarter advice into the "From Claude" box.
// The day's routine (calendar) and habits in one card. Done ones collapse into a line of chips
// (tap to untick); what did not happen gets a tick box and a "Why not?" that opens a line to write on.
function dayCheckCard(d) {
  if (d > todayISO()) return '';
  const ev = eventsOn(d).filter(e => !e.yearly), hs = habitsOn(d);
  if (!ev.length && !hs.length) return '';
  const items = [
    ...ev.map(e => ({ title: e.title, time: e.time, done: evDone(d, e.id), act: 'toggle-ev', id: e.id, why: state.eventLog?.[d]?.[e.id]?.why || '', whyAttr: 'data-why' })),
    ...hs.map(h => ({ title: h.title, done: habitDone(d, h.id), act: 'toggle-habit', id: h.id, why: habitWhy(d, h.id), whyAttr: 'data-hwhy', habit: true })),
  ];
  const done = items.filter(x => x.done), left = items.filter(x => !x.done);
  const whyOpen = x => x.why || ui.whyFor === x.id;
  return `<section class="card routine">
    ${cardHead('Your day', `<span class="muted small">${done.length} of ${items.length} done</span>`)}
    ${left.map(x => `<div class="routine-item">
      <div class="list-row">
        <label class="check ev-check${just((x.habit ? 'h' : 'e' + d) + x.id)}" title="Done">
          <input type="checkbox" data-act="${x.act}" data-date="${d}" data-id="${x.id}"></label>
        ${x.time ? `<span class="time">${esc(x.time)}</span>` : ''}
        <span class="grow">${esc(x.title)}${x.habit ? ' <span class="muted small">habit</span>' : ''}</span>
        ${whyOpen(x) ? '' : `<button class="why-btn hand" data-act="why-open" data-id="${x.id}">Why not?</button>`}
      </div>
      ${whyOpen(x) ? `<input class="why-input hand" ${x.whyAttr}="${x.id}" placeholder="Why not?" value="${esc(x.why)}" autocomplete="off">` : ''}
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

function renderReview() {
  const d = ui.reviewDay;
  const r = review(d);
  const field = (n, key, label, ph) => `<div class="q">
    <label for="f-${key}"><span class="q-n">${n}</span>${label}</label>
    <textarea id="f-${key}" class="lined hand" data-field="${key}" placeholder="${ph}">${esc(r[key])}</textarea></div>`;

  const v = rating(r);
  return `<div class="grid review-grid">
    <div class="stack">
    <section class="card rate-card">
      <div class="journal-head">
        <div>
          <div class="eyebrow">Evening review</div>
          <h2 class="journal-date">${fmt(d, { weekday: 'long', day: 'numeric', month: 'long' })}</h2>
        </div>
        <div class="row">${favBtn(d)}${dateNav(d, 'rday')}</div>
      </div>
      <label class="q-label"><span class="q-n">01</span>How did the day feel?</label>
      <div class="rate">
        <div class="stars" role="slider" tabindex="0" aria-label="Rate the day" aria-valuemin="0" aria-valuemax="5" aria-valuenow="${v}" data-rating="${v}">
          <div class="stars-row">${STAR.repeat(5)}</div>
          <div class="stars-fill" style="width:${v / 5 * 100}%"><div class="stars-row">${STAR.repeat(5)}</div></div>
        </div>
        <div class="rate-label"><span class="rate-num hand">${v || '–'}</span><span class="muted">/ 5 · <span class="rate-word">${ratingWord(v)}</span></span></div>
      </div>
      <div class="muted small">Press and slide across the stars. Halves count.</div>
    </section>
    ${dayCheckCard(d)}
    <section class="card journal">
      ${field('02', 'good', 'What went well?', 'write freely…')}
      ${field('03', 'wrong', 'What went wrong?', 'just what happened…')}
      ${field('04', 'change', 'What would you change?', 'be honest, not harsh…')}
      <label class="check ready-check${just('ready' + d)}">
        <input type="checkbox" data-act="review-ready" ${r.ready ? 'checked' : ''}>
        <span>I've written about my day. Claude can look at it.</span>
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
      ${timeLogCard(d)}
      ${weekDoneCard(d)}
      ${weekChart(d)}
    </div>
  </div>`;
}

// ---------- focus timer: on a task (today) or a habit that takes time; Stop adds the minutes to it ----------
// Kept per device in localStorage, so a reload or closed tab does not lose the running timer.
const FOCUS = 'habby-focus';
const focusNow = () => JSON.parse(localStorage.getItem(FOCUS) || 'null');
const clock = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
function renderFocus() {
  const f = focusNow();
  document.body.classList.toggle('focusing', !!f);
  let bar = document.querySelector('.focus-bar');
  if (!f) return bar?.remove();
  if (!bar) document.body.append(bar = Object.assign(document.createElement('div'), { className: 'focus-bar' }));
  bar.innerHTML = `<span class="focus-dot"></span><span class="focus-title">${esc(f.title)}</span>
    <b class="focus-time">${clock(Date.now() - f.start)}</b>
    <button class="toast-btn" data-act="focus-stop">Stop</button><button class="toast-btn" data-act="focus-cancel" title="Discard" aria-label="Discard timer">✕</button>`;
}
setInterval(() => { const f = focusNow(), el = document.querySelector('.focus-time'); if (f && el) el.textContent = clock(Date.now() - f.start); }, 1000);
addEventListener('storage', e => { if (e.key === FOCUS) renderFocus(); }); // another tab started or stopped it

// ---------- render ----------
const PAGES = { today: renderToday, habits: renderHabits, inbox: renderInbox, plan: renderPlan, review: renderReview };
// Old tab links still work: they open the page that now holds that part.
const MOVED = { notes: 'inbox', calendar: 'plan', goals: 'plan' };

function render() {
  const t = todayISO();
  if ([t, addDays(t, 1), ui.day].filter(d => d >= t).map(fillRepeats).includes(true) | sweepToInbox()) save();
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.tab === ui.tab));
  renderTop();
  document.body.dataset.tab = ui.tab; // lets the phone layout differ per tab
  // A half-written form (a task, an event…) is put back as it was, whatever caused the redraw.
  const page = document.getElementById('page'), active = document.activeElement, forms = () => [...page.querySelectorAll('form[data-form]')];
  const drafts = forms().filter(f => f.querySelector('input[type="text"]')?.value.trim()), key = f => JSON.stringify({ ...f.dataset });
  page.innerHTML = PAGES[ui.tab]();
  for (const f of drafts) {
    forms().find(x => key(x) === key(f))?.replaceWith(f);
    if (f.isConnected && f.contains(active)) active.focus({ preventScroll: true });
  }
  const quote = document.querySelector('.hero .hand');
  if (quote && Design.fancy) Design.mark(quote);
  // the habit graph is wider than a phone: start at the newest weeks, not the oldest
  document.querySelectorAll('.graph-scroll').forEach(el => { el.scrollLeft = el.scrollWidth; });
  runAnims();
  renderFocus();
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

function route() {
  const hash = location.hash.slice(1), tab = MOVED[hash] ?? hash;
  ui.tab = PAGES[tab] ? tab : 'today';
  if (ui.tab === 'habits') ui.habitDay = todayISO(); // always open on today, so a tick never lands on an old day
  render();
  const sec = document.getElementById('sec-' + hash);
  const page = document.getElementById('page');
  page.classList.add('enter');
  setTimeout(() => page.classList.remove('enter'), 700); // only animate on tab switch, not on every click
  if (sec) sec.scrollIntoView(); else window.scrollTo(0, 0);
}

// ---------- actions (buttons and checkboxes) ----------
function ask(label, current = '') {
  const v = prompt(label, current);
  return v === null ? null : v.trim();
}

const actions = {
  theme() {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    localStorage.setItem('theme', next);
    Design.apply();
  },
  looks(el) {
    closeHabitMenu();
    const r = el.getBoundingClientRect(), m = document.createElement('div');
    m.className = 'habit-menu';
    m.innerHTML = Design.LIST.map(l => `<button class="look" data-act="look" data-id="${l.id}" aria-pressed="${l.id === Design.id}"><i style="--a:${l.a};--b:${l.b}"></i>${l.name}</button>`).join('') +
      `<button class="look-dark" data-act="theme">${document.documentElement.dataset.theme === 'dark' ? 'Light mode' : 'Dark mode'}</button>`;
    document.body.append(m);
    m.style.left = Math.max(8, Math.min(r.left, innerWidth - m.offsetWidth - 8)) + 'px';
    m.style.top = r.bottom + 6 + 'px';
  },
  look(el) { Design.set(el.dataset.id); render(); },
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
    dlg.showModal();
    dlg.querySelector('input').select();
    showFound();
  },
  'search-close'() { document.getElementById('search-dialog').close(); },
  found(el) {
    const { to, date } = el.dataset;
    if (to === 'today') ui.day = date;
    if (to === 'review') ui.reviewDay = date;
    if (to === 'calendar') { ui.calDay = date; ui.calMonth = date.slice(0, 7); ui.editEv = null; }
    document.getElementById('search-dialog').close();
    if (location.hash === '#' + to) route(); else location.hash = to;
  },
  name() {
    ui.pfPhoto = state.profile?.photo || '';
    document.getElementById('pf-name').value = state.profile?.name || 'L';
    paintProfilePreview();
    document.getElementById('profile-dialog').showModal();
  },
  'pf-close'() { document.getElementById('profile-dialog').close(); },
  'pf-pick'() { document.getElementById('pf-file').click(); },
  'pf-remove'() { ui.pfPhoto = ''; paintProfilePreview(); },

  day(el) { ui.day = +el.dataset.step ? addDays(ui.day, +el.dataset.step) : todayISO(); render(); },
  rday(el) { ui.reviewDay = +el.dataset.step ? addDays(ui.reviewDay, +el.dataset.step) : todayISO(); render(); },
  // The focus card opens yesterday's review, where the focus was written.
  'review-yesterday'() { ui.reviewDay = addDays(ui.day, -1); location.hash = 'review'; return 'keep-default'; },

  'toggle-task'(el) {
    const t = findTask(ui.day, el.dataset.id);
    ui.just = 't' + t.id;
    t.done = !t.done;
    t.subtasks.forEach(s => (s.done = t.done)); // checking the main task checks all subtasks
    commit();
  },
  'toggle-sub'(el) {
    const t = findTask(ui.day, el.dataset.id);
    const s = t.subtasks.find(s => s.id === el.dataset.sub);
    s.done = !s.done;
    ui.just = 's' + s.id;
    t.done = t.subtasks.every(s => s.done); // main task is done when all subtasks are
    commit();
  },
  'rename-task'(el) {
    const t = findTask(ui.day, el.dataset.id);
    const v = ask('Rename task', t.title);
    if (v) { t.title = v; commit(); }
  },
  'rename-sub'(el) {
    const s = findTask(ui.day, el.dataset.id).subtasks.find(s => s.id === el.dataset.sub);
    const v = ask('Rename subtask', s.title);
    if (v) { s.title = v; commit(); }
  },
  'inbox-to'(el) { inboxTo(el.dataset.id, el.dataset.to); },
  'inbox-menu'(el) {
    const id = el.dataset.id;
    openMenu(el, `<button data-act="rename-inbox" data-id="${id}">${ICON.edit}Edit</button>
      <button class="danger" data-act="delete-inbox" data-id="${id}">${ICON.del}Delete</button>`);
  },
  'inbox-note'(el) {
    const n = state.inbox.find(n => n.id === el.dataset.id);
    (state.notes ??= []).unshift({ id: uid(), text: n.text, created: todayISO() });
    state.inbox = state.inbox.filter(x => x !== n);
    commit();
  },
  'rename-inbox'(el) {
    const n = state.inbox.find(n => n.id === el.dataset.id);
    const v = ask('Edit', n.text);
    if (v) { n.text = v; commit(); }
  },
  'delete-inbox'(el) {
    state.inbox = state.inbox.filter(n => n.id !== el.dataset.id);
    commit();
  },
  undo() {
    if (!lastDelete) return;
    // Bring back what the delete removed, keeping anything else that changed since (sync, other edits).
    state = { ...Store.empty(), ...Store.merge(JSON.parse(lastDelete.after), JSON.parse(lastDelete.before), state) };
    lastDelete = null;
    document.querySelector('.toast:not(.update)')?.remove();
    commit();
  },
  reload() { location.reload(); },
  'focus-start'(el) {
    const { kind, id, date } = el.dataset;
    const title = kind === 'task' ? findTask(date, id)?.title : state.habits.find(h => h.id === id)?.title;
    if (!title) return;
    localStorage.setItem(FOCUS, JSON.stringify({ kind, id, date, title, start: Date.now() }));
    renderFocus();
  },
  'focus-cancel'() { localStorage.removeItem(FOCUS); renderFocus(); },
  'focus-stop'() {
    const f = focusNow(), min = Math.round((Date.now() - (f?.start ?? Date.now())) / 60000);
    localStorage.removeItem(FOCUS);
    if (!f) return renderFocus();
    if (min < 1) { toast('Less than a minute, nothing logged', 2500); return renderFocus(); }
    const at = new Date(f.start).toTimeString().slice(0, 5);
    const item = f.kind === 'task' ? findTask(f.date, f.id)
      : f.date && state.habits.some(h => h.id === f.id) && (((state.habitLog[f.date] ??= { done: [], total: habitsOn(f.date).length }).time ??= {})[f.id] ??= {});
    if (!item) { toast('That item is gone, nothing logged', 2500); return renderFocus(); }
    item.spent = (item.spent || 0) + min;
    item.at ??= at;
    toast(`Logged ${fmtMin(min)} on ${esc(f.title)}`, 3500);
    commit();
  },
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
  'delete-repeat'(el) { // stops future copies; the tasks already made stay
    state.repeats = state.repeats.filter(r => r.id !== el.dataset.id);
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
  'no-copy'() { (state.days[ui.day] ??= { tasks: [] }).noCopy = true; commit(); },
  'copy-day'(el) {
    const copy = state.days[el.dataset.from].tasks.map(t => ({
      ...newTask(t.title),
      subtasks: t.subtasks.map(s => ({ id: uid(), title: s.title, done: false })),
    }));
    dayTasks(ui.day).push(...copy);
    commit();
  },

  'toggle-habit'(el) {
    const date = el.dataset.date, id = el.dataset.id;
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
  'rename-habit'(el) {
    const h = state.habits.find(h => h.id === el.dataset.id);
    const v = ask('Rename habit', h.title);
    if (v) { h.title = v; commit(); }
  },
  'habit-menu'(el) { openHabitMenu(el); }, // habits not planned on the shown day: open their menu with a tap
  // choose the weekdays of a habit; all seven (or none) = every day
  'habit-wday'(el) {
    const h = state.habits.find(h => h.id === el.dataset.id), k = +el.dataset.k;
    const days = new Set(h.days?.length ? h.days : [0, 1, 2, 3, 4, 5, 6]);
    if (days.has(k)) { if (days.size > 1) days.delete(k); } else days.add(k);
    if (days.size === 7) delete h.days; else h.days = [...days].sort();
    const log = state.habitLog[todayISO()]; // today's plan changed, so its total does too
    if (log) log.total = habitsOn(todayISO()).length;
    el.closest('.hm-days').querySelectorAll('button').forEach(b => b.classList.toggle('on', !h.days || h.days.includes(+b.dataset.k)));
    commit();
  },
  'habit-timed'(el) {
    const h = state.habits.find(h => h.id === el.dataset.id);
    if (h.timed) delete h.timed; else h.timed = true;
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
  'why-open'(el) {
    ui.whyFor = el.dataset.id; render();
    document.querySelector(`.why-input:is([data-why="${el.dataset.id}"], [data-hwhy="${el.dataset.id}"])`)?.focus();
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
  'rename-note'(el) {
    const n = state.notes.find(n => n.id === el.dataset.id);
    const v = ask('Edit note', n.text);
    if (v) { n.text = v; commit(); }
  },
  'delete-note'(el) {
    state.notes = state.notes.filter(n => n.id !== el.dataset.id);
    commit();
  },
  'goal-photo'(el) {
    ui.photoGoal = el.dataset.id;
    // the crop frame takes the banner's shape on this screen (photo cards are 190px tall)
    ui.photoRatio = Math.min(4, Math.max(1.6, el.closest('.goal').getBoundingClientRect().width / 190));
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
  'rename-goal'(el) {
    const g = state.goals.find(g => g.id === el.dataset.id);
    const v = ask('Rename goal', g.title);
    if (v) { g.title = v; commit(); }
  },
  'goal-add'(el) {
    ui.goalAdd = ui.goalAdd === el.dataset.h ? null : el.dataset.h;
    render();
    document.querySelector('.goal-add input[name="title"]')?.focus();
  },
  'move-goal'(el) {
    const g = state.goals.find(g => g.id === el.dataset.id);
    g.horizon = horizon(g) === 'short' ? 'long' : 'short';
    commit();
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
  const before = el.dataset.act.startsWith('delete-') ? JSON.stringify(state) : null;
  const result = fn(el);
  if (before && before !== JSON.stringify(state)) {
    lastDelete = { before, after: JSON.stringify(state) };
    const ev = el.dataset.act === 'delete-event' && state.events.find(x => x.id === el.dataset.id); // still there = only this day went
    toast(`${el.dataset.act === 'delete-repeat' ? 'Stopped repeating' : ev ? `Removed from ${fmt(el.dataset.date, { weekday: 'short', day: 'numeric', month: 'short' })}` : 'Deleted'} <button class="toast-btn" data-act="undo">Undo</button>${ev ? `<button class="toast-btn" data-act="delete-event-all" data-id="${ev.id}">Delete ${repeats(ev)}</button>` : ''}`);
  }
  if (el.tagName === 'BUTTON' && result !== 'keep-default') e.preventDefault();
});

// ---------- press and hold a habit: menu (rename, move, delete), or drag it up/down ----------
// Hold ~0.45 s: the habit lifts. Let go without moving = menu. Move while lifted = reorder (Habits tab list).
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
function moveTask(id, to) {
  const from = ui.day, t = findTask(from, id);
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
function closeHabitMenu() { document.querySelector('.habit-menu')?.remove(); }
function openHabitMenu(el) {
  closeHabitMenu();
  const id = el.dataset.id, i = state.habits.findIndex(h => h.id === id), r = el.getBoundingClientRect();
  const m = document.createElement('div');
  m.className = 'habit-menu';
  m.innerHTML = `<button data-act="rename-habit" data-id="${id}">${ICON.edit}Rename</button>
    ${state.habits[i].timed ? `<button data-act="focus-start" data-kind="habit" data-id="${id}" data-date="${todayISO()}">${ICON.play}Start focus timer</button>` : ''}
    <button data-act="habit-timed" data-id="${id}">${ICON.clock}${state.habits[i].timed ? "Doesn't take time" : 'Takes time (log minutes)'}</button>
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
}
function openTaskMenu(el) {
  closeHabitMenu();
  const id = el.dataset.task, t = findTask(ui.day, id), r = el.getBoundingClientRect();
  if (!t) return;
  const rule = t.rep && state.repeats?.find(x => x.id === t.rep), d = parse(ui.day), next = addDays(todayISO(), 1);
  const m = document.createElement('div');
  m.className = 'habit-menu';
  m.innerHTML = `${ui.day === todayISO() && !t.done ? `<button data-act="focus-start" data-kind="task" data-id="${id}" data-date="${ui.day}">${ICON.play}Start focus timer</button>` : ''}
    <button data-act="sub-add" data-id="${id}">${ICON.plus}Add subtask</button>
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
  if (press.row) { press.row.classList.remove('dragging'); press.row.style.transform = ''; }
  press = null;
}
document.addEventListener('pointerdown', e => {
  if (!e.target.closest('.habit-menu')) {
    // an hour picked without minutes counts too: save it when the menu is left
    const time = document.querySelector('.habit-menu .tp.open input');
    if (time?.value) time.dispatchEvent(new Event('change', { bubbles: true }));
    closeHabitMenu();
  }
  const el = e.target.closest('[data-act="toggle-habit"], .task-head[data-task]');
  if (!el || e.button || e.target.closest('button:not([data-act="toggle-habit"])')) return;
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
  const list = press.el.closest('.habits');
  if (!list) return; // Today's pills: menu only
  if (!press.row) {
    if (Math.abs(e.clientY - press.y) < 6) return;
    press.row = press.el.parentElement;
    press.row.classList.add('dragging');
  }
  const row = press.row, dy = () => e.clientY - press.startY;
  const top = () => row.getBoundingClientRect().top - dy();
  const prev = row.previousElementSibling, next = row.nextElementSibling;
  const mid = n => { const b = n.getBoundingClientRect(); return b.top + b.height / 2; };
  const before = top();
  if (prev && e.clientY < mid(prev)) list.insertBefore(row, prev);
  else if (next && e.clientY > mid(next)) list.insertBefore(next, row);
  press.startY += top() - before;
  row.style.transform = `translateY(${dy()}px)`;
});
document.addEventListener('pointerup', () => {
  if (!press) return;
  const { lifted, row, el } = press;
  endPress();
  if (!lifted) return;
  suppressClick = true; // the click that follows must not tick the habit
  if (row) {
    const order = [...row.parentElement.querySelectorAll('[data-act="toggle-habit"]')].map(b => b.dataset.id);
    state.habits.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
    commit();
  } else if (el.dataset.task) openTaskMenu(el);
  else openHabitMenu(el);
});
document.addEventListener('pointercancel', endPress);
let suppressClick = false;
document.addEventListener('click', e => {
  if (suppressClick) { suppressClick = false; e.stopPropagation(); e.preventDefault(); }
  if (e.target.closest('.habit-menu [data-act]:not(.keep)') && !e.target.closest('.dp, .tp')) setTimeout(closeHabitMenu);
}, true);
document.addEventListener('contextmenu', e => { if (e.target.closest('[data-act="toggle-habit"]')) e.preventDefault(); });

// Date pickers on Today and Review
document.addEventListener('change', e => {
  const act = e.target.dataset.act;
  if (act === 'goal-deadline') {
    state.goals.find(g => g.id === e.target.dataset.id).deadline = e.target.value || null;
    return commit();
  }
  if (act === 'goal-habit') {
    const g = state.goals.find(g => g.id === e.target.dataset.id);
    if (e.target.value) g.habit = e.target.value; else delete g.habit;
    return commit();
  }
  if (act === 'task-time') { closeHabitMenu(); return setTaskTime(ui.day, e.target.dataset.id, e.target.value); }
  if (act === 'log-set') {
    const m = parseDuration(e.target.value), entry = logEntry(ui.reviewDay, e.target.dataset.kind, e.target.dataset.id);
    if (m !== null) { entry.spent = m; ui.just = 'log' + e.target.dataset.id; }
    return commit(); // a value it cannot read just goes back to the saved one
  }
  if (!e.target.value) return;
  if (act === 'inbox-date') return inboxTo(e.target.dataset.id, e.target.value);
  if (act === 'task-date') { closeHabitMenu(); return moveTask(e.target.dataset.id, e.target.value); }
  if (act === 'day-pick') { ui.day = e.target.value; render(); }
  if (act === 'rday-pick') { ui.reviewDay = e.target.value; render(); }
});

// Review answers save as you type (no re-render, so the cursor stays put).
document.addEventListener('input', e => {
  if (e.target.dataset.hwhy) {
    const log = (state.habitLog[ui.reviewDay] ??= { done: [], total: habitsOn(ui.reviewDay).length });
    (log.why ??= {})[e.target.dataset.hwhy] = e.target.value; return save();
  }
  if (e.target.dataset.why) { evLog(ui.reviewDay, e.target.dataset.why).why = e.target.value; return save(); }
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
  card.querySelector('.rate-num').textContent = v || '–';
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
  'add-task'(f) { const v = f.title.value.trim(); if (v) dayTasks(ui.day).push(newTask(v)); },
  'add-sub'(f) {
    const v = f.title.value.trim();
    if (!v) return;
    const t = findTask(ui.day, f.dataset.id);
    t.subtasks.push({ id: uid(), title: v, done: false });
    t.done = false;
  },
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
    f.closest('dialog').close();
  },
  'add-habit'(f) {
    const v = f.title.value.trim();
    if (v) state.habits.push({ id: uid(), title: v, color: HABIT_COLORS[state.habits.length % HABIT_COLORS.length] });
  },
  'add-inbox'(f) {
    const v = f.title.value.trim();
    if (v) { const n = { id: uid(), text: v, created: todayISO() }; (state.inbox ??= []).unshift(n); ui.just = 'in' + n.id; }
  },
  'add-note'(f) {
    const v = f.title.value.trim();
    if (v) (state.notes ??= []).unshift({ id: uid(), text: v, created: todayISO() });
  },
  'add-goal'(f) {
    const v = f.title.value.trim();
    if (v) state.goals.push({ id: uid(), title: v, horizon: f.dataset.horizon, deadline: f.deadline.value || null, done: false, created: todayISO() });
    ui.goalAdd = null;
  },
};

// Escape closes the subtask box opened from a task's menu.
document.addEventListener('keydown', e => { if (e.key === 'Escape' && e.target.closest?.('.add-sub')) { ui.subFor = null; render(); } });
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
  again?.querySelector('input[name="title"]')?.focus();
});

// Link that opens the Habby bot chat with «розбери день» typed in (Telegram's ?text= deep link).
const botLink = d => window.CONFIG?.bot ? `https://t.me/${CONFIG.bot}?text=${encodeURIComponent(d === todayISO() ? 'розбери день' : 'розбери день ' + d)}` : '';
// ---------- search: every place where you wrote something ----------
function findAll(text) {
  const q = norm(text), out = [];
  if (q.length < 2) return out;
  const add = (kind, to, date, ...texts) => { const hit = texts.find(t => t && norm(t).includes(q)); if (hit) out.push({ kind, to, date, text: hit }); };
  for (const [d, day] of Object.entries(state.days)) for (const t of day.tasks) add('Task', 'today', d, t.title, ...t.subtasks.map(s => s.title));
  for (const [d, r] of Object.entries(state.reviews)) for (const k of ['good', 'wrong', 'change', 'claude']) add(k === 'claude' ? 'Claude' : 'Review', 'review', d, r[k]);
  for (const e of state.events) add('Calendar', 'calendar', e.date, e.title, e.alt?.title);
  for (const n of state.notes ?? []) add('Note', 'inbox', n.created, n.text);
  for (const n of state.inbox ?? []) add('Inbox', 'inbox', n.created, n.text);
  for (const g of state.goals) add('Goal', 'goals', g.deadline ?? g.created, g.title);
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
  document.getElementById('found').innerHTML = norm(text).length < 2 ? '' : all.length ? all.slice(0, 40).map(x => `<button type="button" class="list-row found" data-act="found" data-to="${x.to}" data-date="${x.date}">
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
    dlg.showModal();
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
      dlg.close(); URL.revokeObjectURL(url);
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
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    if (typeof data !== 'object' || !data.days || !Array.isArray(data.events) || !Array.isArray(data.goals)) throw new Error('not a dashboard backup');
    // First offer the gentle way: only bring back calendar items, goals, habits and notes that are gone now.
    const kinds = ['events', 'goals', 'habits', 'notes'];
    const missing = kinds.flatMap(k => (data[k] ?? []).filter(x => x?.id && !(state[k] ?? []).some(y => y.id === x.id)).map(x => [k, x]));
    if (missing.length && confirm(`Bring back ${missing.length} deleted item${missing.length > 1 ? 's' : ''} from this backup?\n\n${missing.slice(0, 12).map(([, x]) => '• ' + (x.title || x.text)).join('\n')}\n\nEverything you changed since stays as it is.`)) {
      missing.forEach(([k, x]) => (state[k] ??= []).push(x));
      toast(`Brought back ${missing.length} item${missing.length > 1 ? 's' : ''}`, 3500);
      return commit();
    }
    if (!confirm('Replace ALL current data with this backup? Changes made since the backup will be lost.')) return;
    state = { ...Store.empty(), ...data };
    commit();
  } catch (err) {
    alert('Could not read this file: ' + err.message);
  }
});

// Refresh the greeting once a minute (morning → afternoon etc.)
setInterval(() => { renderTop(); rollDay(); }, 60000);
addEventListener('focus', rollDay);
window.addEventListener('hashchange', route);
route();
checkVersion();
setInterval(checkVersion, 10 * 60e3);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { rollDay(); checkVersion(); } });
