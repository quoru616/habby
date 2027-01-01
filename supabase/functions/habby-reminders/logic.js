// What to send to Telegram at a given Kyiv date and time. Pure: no network, so it can be tested.
export const TIMES = { morning: '08:00', evening: '21:30' }; // one evening message: habits, routine, review
export const EVENT_LEAD_MIN = 60;
export const SITE = 'https://quoru616.github.io/habby/';

export const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const toMin = t => +t.slice(0, 2) * 60 + +t.slice(3, 5);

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
export function eventsOn(data, date) {
  return (data.events ?? []).map(e => occurrence(e, date)).filter(Boolean)
    .sort((a, b) => (a.time || '99').localeCompare(b.time || '99'));
}

// Repeating tasks (same rule as the app and the bot). The app adds them to the day when it opens;
// until then the morning plan counts them in here.
function repeatOn(r, date) {
  if (date < r.from) return false;
  if (r.every === 'weekly') return dow(date) === dow(r.from);
  if (r.every === 'workdays') return dow(date) < 5;
  if (r.every !== 'monthly') return false;
  const last = new Date(Date.UTC(+date.slice(0, 4), +date.slice(5, 7), 0)).getUTCDate();
  return +date.slice(8) === Math.min(+r.from.slice(8), last);
}
export function tasksOn(data, date) {
  const day = data.days?.[date];
  return (day?.tasks ?? []).concat((data.repeats ?? []).filter(r => repeatOn(r, date) && !day?.repeated?.includes(r.id))
    .map(r => ({ id: r.id + '-' + date, title: r.title, done: false })));
}

// The pause a day is in (a holiday, a trip), and the illness that is still on: `sick` without an end yet also silences the plans.
const pauseOn = (data, date) => data?.pauses?.find(p => p.from <= date && date <= p.to);
const sickOn = (data, date) => data?.pauses?.find(p => p.sick && p.to === '9999-12-31' && p.from <= date);

// Messages the assistant on the PC wrote (bot/assistant.js) carry their own icon and are sent as they are, without the alarm clock.
export const ASSISTANT = { morning: '☀️', day: '💬', evening: '🌙' };
export const reminderHtml = text => /^(☀️|💬|🌙|Claude about )/u.test(text) ? esc(text) : `⏰ <b>${esc(text)}</b>`;

// force: 'morning' | 'evening' sends that message now (for testing).
// written: today's texts from the assistant; its morning or evening message replaces the plain one.
export function dashboardMessages(data, date, time, force = '', written = []) {
  const has = kind => written.some(t => t.startsWith(ASSISTANT[kind]));
  const out = [];
  const tasks = tasksOn(data, date);
  // habits planned for today: every day, or only the weekdays in h.days (Mon = 0)
  // a paused day (holiday, illness: pauses = [{ from, to }], set on Habits) asks about nothing
  const paused = pauseOn(data, date), sick = sickOn(data, date);
  const habits = paused ? [] : (data.habits ?? []).filter(h => !h.days?.length || h.days.includes(dow(date)));
  const doneHabits = data.habitLog?.[date]?.done ?? [];
  // ill: only one-off things (a dentist), because they may need a call to cancel
  const events = eventsOn(data, date).filter(e => !sick || !(e.weekly || e.workdays));

  if (sick && (time === TIMES.morning || force === 'morning')) {
    if (events.length) out.push('🍵 <b>Одужуй.</b> Плани сховано, але в календарі сьогодні є:\n' + events.map(e => `• ${e.time || 'весь день'} ${esc(e.title)}`).join('\n'));
  } else if ((time === TIMES.morning && !has('morning')) || force === 'morning') {
    const lines = ['☀️ <b>Доброго ранку!</b>'];
    if (paused) lines.push(`${paused.title ? esc(paused.title) + ': с' : 'С'}ьогодні чіл-день, нічого не обов'язково, стріки не згорять.`);
    const open = tasks.filter(t => !t.done);
    lines.push(open.length ? '\n<b>Задачі на сьогодні</b>\n' + open.map(t => `• ${esc(t.title)}${t.remind ? ` <i>(${t.remind})</i>` : ''}`).join('\n')
      : '\nЗадач на сьогодні ще немає. Напиши мені, що плануєш, і я додам.');
    if (events.length) lines.push('\n<b>Події</b>\n' + events.map(e => `• ${e.time || 'весь день'} ${esc(e.title)}`).join('\n'));
    if (habits.length) lines.push('\n<b>Звички</b>: ' + habits.map(h => esc(h.title)).join(', '));
    const inbox = data.inbox?.length ?? 0;
    if (inbox) lines.push(`\n📥 В Inbox ${inbox} ${inbox % 10 === 1 && inbox % 100 !== 11 ? 'запис' : [2, 3, 4].includes(inbox % 10) && ![12, 13, 14].includes(inbox % 100) ? 'записи' : 'записів'}. Візьмеш щось на сьогодні? <a href="${SITE}#inbox">Inbox</a>`);
    out.push(lines.join('\n'));
  }

  for (const e of events) {
    if (e.time && toMin(e.time) - EVENT_LEAD_MIN === toMin(time)) out.push(`📅 За годину: <b>${esc(e.title)}</b> о ${e.time}`);
  }

  // One evening message instead of two: what is not ticked yet, then the review nudge.
  if (!sick && ((time === TIMES.evening && !has('evening')) || force === 'evening')) {
    const lines = [];
    const left = habits.filter(h => !doneHabits.includes(h.id));
    if (left.length) lines.push(`Звички: ${left.map(h => '<b>' + esc(h.title) + '</b>').join(', ')}`);
    const log = data.eventLog?.[date] ?? {};
    const missed = paused ? [] : events.filter(e => !e.yearly && !log[e.id]?.done && !log[e.id]?.why?.trim());
    if (missed.length) lines.push(`Розпорядок: ${missed.map(e => '<b>' + esc(e.title) + '</b>').join(', ')}`);
    if (lines.length) lines.unshift('🌙 <b>Ще не відмічено</b>'), lines.push('Напиши «зробив …», а якщо ні, то чому, і я запишу.');
    const r = data.reviews?.[date] ?? {};
    if (!(r.rating ?? r.mood) && !r.note?.trim() && !r.good?.trim()) {
      const done = tasks.filter(t => t.done).length;
      lines.push(`${lines.length ? '\n' : ''}✍️ Час для Review. Сьогодні зроблено ${done} з ${tasks.length} задач. <a href="${SITE}#review">Відкрити Review</a>`);
    }
    if (lines.length) out.push(lines.join('\n'));
  }
  return out;
}

// What a due reminder says now: the task's current name, or null when the task is done or deleted since.
// Ill: tasks planned before the illness stay silent; what was set during it (medicine) still comes.
export function reminderText(data, r, date) {
  if (!r.task_id || !data?.days) return r.text;
  const sick = sickOn(data, date);
  if (sick && Date.parse(r.created_at) < Date.parse(sick.at)) return null;
  const t = Object.values(data.days).flatMap(d => d.tasks ?? []).find(t => t.id === r.task_id);
  return !t || t.done ? null : t.title;
}

// Kyiv wall-clock date and time for a moment.
export function kyivNow(d = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Kyiv', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(d).map(x => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}` };
}
