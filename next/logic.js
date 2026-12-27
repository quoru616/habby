// The rules of Habby (dates, repeats, streaks, holidays), taken as they are from ../app.js so both programs count the same.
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

let state = Store.load();
const evLog = (date, id) => ((state.eventLog ??= {})[date] ??= {})[id] ??= {};
const evDone = (date, id) => !!state.eventLog?.[date]?.[id]?.done;
function repeatOn(r, date) {
  if (date < r.from) return false;
  if (r.every === 'weekly') return dow(date) === dow(r.from);
  if (r.every === 'workdays') return dow(date) < 5;
  if (r.every !== 'monthly') return false;
  const last = new Date(Date.UTC(+date.slice(0, 4), +date.slice(5, 7), 0)).getUTCDate(); // the 31st → last day of short months
  return +date.slice(8) === Math.min(+r.from.slice(8), last);
}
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
// habitLog[date] = { done: [habit ids], total: how many habits were planned for that day when you last ticked it }
const habitOn = (h, date) => !h.days?.length || h.days.includes(dow(date));
const habitsOn = date => state.habits.filter(h => habitOn(h, date));
// Pauses (holidays, illness): pauses = [{ id, from, to }]. Such a day never counts as missed and Review does not ask why;
// what is ticked anyway still counts. The same rule is in bot/habby.js and the reminders logic.js.
const paused = date => !!state.pauses?.some(p => p.from <= date && date <= p.to);
const WD = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const daysLabel = h => !h.days?.length || h.days.length === 7 ? 'every day' : h.days.map(i => WD[i]).join(', ');
const habitDay = date => state.habitLog[date] ?? { done: [], total: habitsOn(date).length };
const habitDone = (date, id) => habitDay(date).done.includes(id);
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
