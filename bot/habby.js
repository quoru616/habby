// Habby from the Telegram bot (Claude Code): read and change the dashboard in Supabase.
// Run in this folder with Bun (it reads .env here by itself):
//   bun habby.js today [YYYY-MM-DD]
//   bun habby.js day [YYYY-MM-DD]                              everything about a day + the 7 days before, to give advice
//   bun habby.js advise --text "advice" [--date] [--notify]    save advice into that day's Review ("Notes from Claude"); --notify also sends it to Telegram
//   bun habby.js pending                                       days ticked "ready" in Review that have no advice yet (used by watch.js)
//   bun habby.js week [YYYY-MM-DD]                             the whole week (Mon–Sun) around that day, for the Sunday review
//   bun habby.js advise --week --text "..." [--date] [--notify] save it as that week's review (shows in Habby → Review)
//   bun habby.js add "Title" [--date YYYY-MM-DD] [--remind HH:MM] [--every weekly|workdays|monthly]
//   bun habby.js repeats                                       list repeating tasks;  bun habby.js stop "Title"  stops one
//   bun habby.js remind "Text" --time HH:MM [--date YYYY-MM-DD]
//   bun habby.js done "Title" [--date YYYY-MM-DD]            task, habit or calendar item, matched by name
//   bun habby.js habit "Title" [--days mon,wed,fri | --days every]   add a habit or change its weekdays
//   bun habby.js note "Text"                                  a note to self (Notes, under the Inbox tab)
//   bun habby.js inbox "Text"                                 drop it in the Inbox (no day yet; sorted later in the app)
//   bun habby.js inbox                                        list what is in the Inbox
//   bun habby.js why "Event or habit" --text "reason" [--date]  why a calendar item or habit did not happen
//   bun habby.js sick | sick off                              ill: plans hidden, streaks safe, no reminders, until "sick off"
//   bun habby.js event "Title" --date YYYY-MM-DD [--time HH:MM] [--yearly | --weekly | --workdays [--alt "Other title" --alt-from YYYY-MM-DD]]
//   bun habby.js move "Event" --time HH:MM [--date YYYY-MM-DD]   (only that day)
//   bun habby.js move "Task or Inbox item" [--time HH:MM | --time off] [--to YYYY-MM-DD] [--date YYYY-MM-DD]   set its time, move it to another day
//   bun habby.js busy "Text" [--time HH:MM] [--date]          what the owner is busy with now (the day's log on Today; no durations)
//   bun habby.js voice <file>                                 a Telegram voice message → text, on this PC (see voice.js)
//   bun habby.js skip "Event" [--date YYYY-MM-DD] [--to YYYY-MM-DD]   (repeating event off those days)
//   bun habby.js review "Text" [--rating 1-5] [--date]          the answer to the evening question → that day's Review
//   bun habby.js sent                                         the last messages the bot wrote first, and what "yes" to them means
//   bun habby.js memory | remember "Fact" | forget <number|all>   what the assistant knows about the owner (memory.json, only on this PC)
//   bun habby.js quiet YYYY-MM-DD | off                       the bot does not write first up to that day (included)
//   bun habby.js auto                                         (watch.js) is it time to write first? prints JSON with the prompt for Claude
//   bun habby.js say morning|day|evening --text "..." [--yes "..."]   (watch.js) sends it, within the limits in assistant.js
// Dates and times are Kyiv time. Without --date: today.
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readFileSync, writeFileSync } from 'node:fs';
import { KINDS, due, refuse, reasons, streakOf, prompt } from './assistant.js';
const BASE = process.env.HABBY_URL, KEY = process.env.HABBY_SECRET_KEY;
if (!BASE || !KEY) fail('Missing HABBY_URL or HABBY_SECRET_KEY in .env');
// New sb_secret_ keys go in "apikey" only; an old service_role JWT also needs Authorization.
const H = { apikey: KEY, 'Content-Type': 'application/json', ...(KEY.startsWith('eyJ') ? { Authorization: 'Bearer ' + KEY } : {}) };

function fail(msg) { console.error('ERROR: ' + msg); process.exit(1); }
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const norm = s => s.trim().toLowerCase();

function kyiv(d = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Kyiv', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(d).map(x => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}` };
}
// Kyiv wall-clock date + time → the real moment (handles summer/winter time).
function kyivToDate(date, time) {
  const [y, m, d] = date.split('-').map(Number), [h, mi] = time.split(':').map(Number);
  const guess = Date.UTC(y, m - 1, d, h, mi);
  const k = kyiv(new Date(guess)), [ky, km, kd] = k.date.split('-').map(Number), [kh, kmi] = k.time.split(':').map(Number);
  return new Date(guess - (Date.UTC(ky, km - 1, kd, kh, kmi) - guess));
}

const args = process.argv.slice(2), cmd = args[0], flags = {}, pos = [];
for (let i = 1; i < args.length; i++) {
  if (args[i].startsWith('--')) { const k = args[i].slice(2); flags[k] = args[i + 1] && !args[i + 1].startsWith('--') ? args[++i] : true; }
  else pos.push(args[i]);
}
const date = flags.date || kyiv().date;
if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) fail('Date must be YYYY-MM-DD');
for (const k of ['remind', 'time']) if (typeof flags[k] === 'string' && flags[k] !== 'off') {
  if (!/^\d{1,2}:\d{2}$/.test(flags[k])) fail(`--${k} must be HH:MM`);
  flags[k] = flags[k].padStart(5, '0');
}

async function api(path, opts = {}) {
  const r = await fetch(`${BASE}/rest/v1/${path}`, { ...opts, headers: { ...H, ...opts.headers } });
  if (!r.ok) fail(`Supabase ${r.status}: ${await r.text()}`);
  return r.status === 204 ? null : r.json();
}
// Whose dashboard. The site is public, so someone else could sign up: never guess between two people.
async function mine() {
  const rows = await api('dashboards?select=user_id,updated_at');
  if (!rows.length) fail('No dashboard yet: sign in once in the Habby app (cloud button).');
  const me = process.env.HABBY_USER_ID ? rows.find(r => r.user_id === process.env.HABBY_USER_ID) : rows.length === 1 && rows[0];
  if (!me) fail('Another account has a dashboard in this project. Delete it in Supabase → Authentication → Users, or put your own user id in .env as HABBY_USER_ID=...');
  return me;
}
async function load() {
  const [row] = await api(`dashboards?select=user_id,data,updated_at&user_id=eq.${(await mine()).user_id}`);
  if (!row) fail('The dashboard has just disappeared. Try again.');
  row.data = { days: {}, events: [], goals: [], reviews: {}, habits: [], habitLog: {}, ...row.data };
  return row;
}
// `pending` runs every minute, so it downloads (without photos) only when the dashboard changed since last time.
async function loadPending() {
  const file = join(tmpdir(), 'habby-pending.json'), now = await mine();
  let row;
  try { row = JSON.parse(readFileSync(file, 'utf8')); } catch {}
  if (row?.updated_at !== now.updated_at || row.user_id !== now.user_id) {
    [row] = await api('dashboards?select=user_id,updated_at,days:data->days,reviews:data->reviews,habitLog:data->habitLog,weeks:data->weeks&user_id=eq.' + now.user_id);
    if (!row) fail('The dashboard has just disappeared. Try again.');
    try { writeFileSync(file, JSON.stringify(row)); } catch {} // no cache only means more traffic
  }
  return { data: { days: row.days ?? {}, reviews: row.reviews ?? {}, habitLog: row.habitLog ?? {}, weeks: row.weeks ?? {} } };
}
// updated_at changes so the app sees the new version next time it opens.
// Only replaces the copy we read, so a change saved from the app at the same moment is never overwritten.
async function save(row) {
  const saved = await api(`dashboards?user_id=eq.${row.user_id}&updated_at=eq.${encodeURIComponent(row.updated_at)}&select=updated_at`, { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: JSON.stringify({ data: row.data, updated_at: new Date().toISOString() }) });
  if (!saved?.length) fail('Habby was changed at the same moment from another device. Run the same command again.');
}
const addReminder = (row, text, when, taskId = null, day = date) => api('reminders', { method: 'POST', headers: { Prefer: 'return=minimal' },
  body: JSON.stringify({ user_id: row.user_id, text, remind_at: kyivToDate(day, when).toISOString(), task_date: day, task_id: taskId }) });
const tasksOf = (data, d) => (data.days[d] ??= { tasks: [] }).tasks;
// Repeating tasks (same rule as the app): each due day gets a real task once; days[d].repeated = rules already added there.
function repeatOn(r, d) {
  if (d < r.from) return false;
  if (r.every === 'weekly') return dow(d) === dow(r.from);
  if (r.every === 'workdays') return dow(d) < 5;
  if (r.every !== 'monthly') return false;
  const last = new Date(Date.UTC(+d.slice(0, 4), +d.slice(5, 7), 0)).getUTCDate();
  return +d.slice(8) === Math.min(+r.from.slice(8), last);
}
function fillRepeats(data, d) {
  const day = data.days[d] ??= { tasks: [] };
  for (const r of data.repeats ?? []) if (repeatOn(r, d) && !day.repeated?.includes(r.id)) {
    (day.repeated ??= []).push(r.id);
    day.tasks.push({ id: r.id + '-' + d, title: r.title, done: false, subtasks: [], rep: r.id });
  }
}
const EVERY = { weekly: 'every week', workdays: 'every workday', monthly: 'every month' };
const monday = d => new Date(Date.parse(d) - dow(d) * 864e5).toISOString().slice(0, 10);
// A habit can be for some weekdays only: h.days = [0..6], Mon = 0 (same rule as the app).
const habitsOn = (data, d) => data.habits.filter(h => !h.days?.length || h.days.includes(dow(d)));
// Holidays and illness (set on Habits in the app): nothing on these days counts as missed.
const paused = (data, d) => !!data.pauses?.some(p => p.from <= d && d <= p.to);
const OPEN = '9999-12-31', illness = data => data.pauses?.find(p => p.sick && p.to === OPEN); // same as in the app
function habitLog(data, d) { return data.habitLog[d] ??= { done: [], total: habitsOn(data, d).length }; }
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
function eventsOn(data, d) {
  return data.events.map(e => occurrence(e, d)).filter(Boolean)
    .sort((a, b) => (a.time || '99').localeCompare(b.time || '99'));
}
// Find a task (first) or habit by name: exact match wins, otherwise "contains".
function find(data, d, name) {
  const n = norm(name), tasks = tasksOf(data, d);
  const t = tasks.find(x => norm(x.title) === n) || tasks.find(x => norm(x.title).includes(n));
  if (t) return { kind: 'task', item: t };
  const h = data.habits.find(x => norm(x.title) === n) || data.habits.find(x => norm(x.title).includes(n));
  if (h) return { kind: 'habit', item: h };
  return null;
}
function findEvent(data, d, name) {
  const n = norm(name), ev = eventsOn(data, d);
  return ev.find(x => norm(x.title) === n) || ev.find(x => norm(x.title).includes(n)) || null;
}
const evLog = (data, d, id) => ((data.eventLog ??= {})[d] ??= {})[id] ??= {};
function markDone(data, d, f) {
  if (f.kind === 'task') { f.item.done = true; f.item.subtasks?.forEach(s => (s.done = true)); return; }
  const log = habitLog(data, d);
  if (!log.done.includes(f.item.id)) log.done.push(f.item.id);
  log.total = Math.max(log.total, habitsOn(data, d).length);
}

// The assistant's own files, next to this script: what it has sent, and what it remembers. They never leave this PC.
const local = name => join(import.meta.dir, name);
const readLocal = (name, empty) => { // a broken file stops here instead of being replaced by an empty one
  try { return JSON.parse(readFileSync(local(name), 'utf8')); } catch (e) { if (e.code === 'ENOENT') return empty; fail(`${name} cannot be read: ${e.message}`); }
};
const writeLocal = (name, x) => writeFileSync(local(name), JSON.stringify(x, null, 1));
const addDays = (d, n) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10);
const weekday = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { weekday: 'long' });

// Commands that need no dashboard
const word = pos.join(' ').trim();
switch (cmd) {
  case 'memory': { const m = readLocal('memory.json', []); console.log(m.length ? m.map((x, i) => `${i + 1}. ${x.text} (${x.date})`).join('\n') : 'Nothing remembered yet.'); process.exit(); }
  case 'remember': {
    const m = readLocal('memory.json', []);
    if (!word || word.length > 300) fail('Usage: remember "One short fact" (up to 300 characters)');
    if (m.some(x => norm(x.text) === norm(word))) { console.log('Already remembered.'); process.exit(); }
    if (m.length >= 60) fail('60 facts already: forget or merge some first (see "memory").');
    writeLocal('memory.json', [...m, { text: word, date: kyiv().date }]);
    console.log(`Remembered: ${word}`); process.exit();
  }
  case 'forget': {
    const m = readLocal('memory.json', []);
    if (word === 'all') { writeLocal('memory.json', []); console.log(`Forgot everything (${m.length}).`); process.exit(); }
    if (!/^\d+$/.test(word) || !m[word - 1]) fail('Usage: forget <number from "memory"> or forget all');
    const [x] = m.splice(word - 1, 1);
    writeLocal('memory.json', m); console.log(`Forgot: ${x.text}`); process.exit();
  }
  case 'sent': {
    const s = readLocal('assistant.json', {}).sent ?? [];
    console.log(s.length ? s.slice(-7).map(x => `[${x.date} ${x.time}, ${x.kind}] ${x.text}${x.yes ? `\n  "Yes" means: ${x.yes}` : ''}`).join('\n\n') : 'The bot has not written first yet.'); process.exit();
  }
  case 'quiet': {
    if (word !== 'off' && !/^\d{4}-\d{2}-\d{2}$/.test(word)) fail('Usage: quiet YYYY-MM-DD (last quiet day) or quiet off');
    const { quietUntil, ...rest } = readLocal('assistant.json', {});
    writeLocal('assistant.json', word === 'off' ? rest : { ...rest, quietUntil: word });
    console.log(word === 'off' ? 'The bot writes first again.' : `The bot will not write first up to and including ${word}.`); process.exit();
  }
  case 'voice': { // loaded only here, so a PC without the speech files still runs everything else
    try { console.log(await (await import('./voice.js')).transcribe(pos[0]) || 'NOTHING HEARD'); process.exit(); } catch (e) { fail('voice: ' + e.message); }
  }
  case 'auto': // most minutes end here, without any traffic
    if (!due(kyiv().date, kyiv().time, dow(kyiv().date) === 6, readLocal('assistant.json', {}))) { console.log('{}'); process.exit(); }
}

const row = await (cmd === 'pending' ? loadPending() : load()), data = row.data, title = pos.join(' ').trim();
if (cmd !== 'pending' && date >= kyiv().date) fillRepeats(data, date); // repeating tasks due that day show (and are saved with the next change)
if (cmd === 'today' && pos[0] >= kyiv().date) fillRepeats(data, pos[0]);
switch (cmd) {
  case 'today': {
    const d = pos[0] || date, tasks = tasksOf(data, d), log = habitLog(data, d);
    console.log(`Habby, ${d}`);
    if (paused(data, d)) console.log(illness(data)?.from <= d ? 'SICK: plans are hidden in Habby, do not push. "sick off" when the owner is better.' : 'CHILL DAY (holiday or pause): nothing is a must.');
    console.log('Tasks:' + (tasks.length ? '' : ' none'));
    tasks.forEach(t => console.log(`  [${t.done ? 'x' : ' '}] ${t.title}${t.remind ? ' (reminder ' + t.remind + ')' : ''}${t.spent ? ' · ' + t.spent + ' min' : ''}`));
    const ev = eventsOn(data, d);
    if (ev.length) { console.log('Events:'); ev.forEach(e => console.log(`  [${data.eventLog?.[d]?.[e.id]?.done ? 'x' : ' '}] ${e.time || 'all day'} ${e.title}${e.yearly ? ' (yearly)' : e.weekly ? ' (weekly)' : e.workdays ? ' (workdays)' : ''}`)); }
    if (habitsOn(data, d).length) console.log('Habits: ' + habitsOn(data, d).map(h => `${log.done.includes(h.id) ? '✓' : '·'} ${h.title}`).join(', '));
    if (data.doing?.[d]?.length) console.log('Busy with: ' + data.doing[d].map(x => `${x.at} ${x.text}`).join('; '));
    break;
  }
  case 'day': {
    const d = pos[0] || date, r = data.reviews[d] ?? {};
    const tasks = data.days[d]?.tasks ?? [], log = data.habitLog[d] ?? { done: [] }, elog = data.eventLog?.[d] ?? {};
    const ev = eventsOn(data, d).filter(e => !e.yearly);
    const tracked = Object.keys(data.days).concat(Object.keys(data.habitLog), Object.keys(data.reviews), Object.keys(data.eventLog ?? {})).filter(x => x <= d);
    console.log(`Habby day ${d} (${new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { weekday: 'long' })}). Days with any data so far: ${new Set(tracked).size}.`);
    console.log(`Review: ${r.ready ? 'marked READY for advice' : 'not marked ready'}; rating ${r.rating ?? r.mood ?? '—'}/5`);
    for (const [k, q] of [['note', 'What mattered'], ['good', 'What went well'], ['wrong', 'What went wrong'], ['change', 'What would you change']]) if (r[k]?.trim()) console.log(`  ${q}: ${r[k].trim()}`);
    if (paused(data, d)) console.log('PAUSED (holiday or illness): what is not done today is fine, do not count it as missed.');
    if (r.claude?.trim()) console.log(`  Advice already written: ${r.claude.trim()}`);
    console.log('Tasks:' + (tasks.length ? '' : ' none'));
    tasks.forEach(t => console.log(`  [${t.done ? 'x' : ' '}] ${t.title}${t.spent ? ` · ${t.spent} min${t.at ? ' from ' + t.at : ''}` : ''}${t.subtasks?.length ? ` (${t.subtasks.filter(s => s.done).length}/${t.subtasks.length} subtasks)` : ''}`));
    if (data.dayInfo?.[d]?.fav) console.log('★ Marked as one of the favourite days.');
    if (ev.length) { console.log('Routine (calendar):'); ev.forEach(e => console.log(`  [${elog[e.id]?.done ? 'x' : ' '}] ${e.time || 'all day'} ${e.title}${!elog[e.id]?.done && elog[e.id]?.why ? ' — why not: ' + elog[e.id].why : ''}`)); }
    if (habitsOn(data, d).length) console.log('Habits: ' + habitsOn(data, d).map(h => `${log.done.includes(h.id) ? '✓' : '·'} ${h.title}${log.time?.[h.id]?.spent ? ' ' + log.time[h.id].spent + ' min' : ''}${!log.done.includes(h.id) && log.why?.[h.id] ? ' (why not: ' + log.why[h.id] + ')' : ''}`).join(', '));
    if (data.doing?.[d]?.length) console.log('Busy with during the day: ' + data.doing[d].map(x => `${x.at} ${x.text}`).join('; '));
    console.log('Previous 7 days (tasks / habits / routine done, rating, reasons):');
    for (let k = 7; k >= 1; k--) {
      const p = new Date(Date.parse(d) - k * 864e5).toISOString().slice(0, 10);
      const pt = data.days[p]?.tasks ?? [], pl = data.habitLog[p], pe = eventsOn(data, p).filter(e => !e.yearly), plog = data.eventLog?.[p] ?? {};
      const whys = pe.filter(e => !plog[e.id]?.done && plog[e.id]?.why).map(e => `${e.title}: ${plog[e.id].why}`)
        .concat(habitsOn(data, p).filter(h => !pl?.done.includes(h.id) && pl?.why?.[h.id]).map(h => `${h.title}: ${pl.why[h.id]}`));
      console.log(`  ${p}: ${pt.filter(t => t.done).length}/${pt.length} · ${pl?.done.length ?? 0}/${pl?.total ?? habitsOn(data, p).length} · ${pe.filter(e => plog[e.id]?.done).length}/${pe.length} · ${data.reviews[p]?.rating ?? '—'}${paused(data, p) ? ' · paused' : ''}${whys.length ? ' · ' + whys.join('; ') : ''}`);
    }
    break;
  }
  case 'week': {
    const mon = monday(pos[0] || date);
    console.log(`Habby week ${mon} – ${new Date(Date.parse(mon) + 6 * 864e5).toISOString().slice(0, 10)}. Per day: tasks / habits / routine done, rating.`);
    for (let k = 0; k < 7; k++) {
      const p = new Date(Date.parse(mon) + k * 864e5).toISOString().slice(0, 10), r = data.reviews[p] ?? {};
      const pt = data.days[p]?.tasks ?? [], pl = data.habitLog[p], pe = eventsOn(data, p).filter(e => !e.yearly), plog = data.eventLog?.[p] ?? {};
      console.log(`${p} ${new Date(p + 'T12:00:00Z').toLocaleDateString('en-GB', { weekday: 'short' })}: ${pt.filter(t => t.done).length}/${pt.length} · ${pl?.done.length ?? 0}/${pl?.total ?? habitsOn(data, p).length} · ${pe.filter(e => plog[e.id]?.done).length}/${pe.length} · ${r.rating ?? '—'}/5${paused(data, p) ? ' · paused (holiday or illness)' : ''}`);
      const left = pt.filter(t => !t.done).map(t => t.title);
      if (left.length) console.log('    not done: ' + left.join('; '));
      const whys = pe.filter(e => !plog[e.id]?.done && plog[e.id]?.why).map(e => `${e.title}: ${plog[e.id].why}`)
        .concat(habitsOn(data, p).filter(h => !pl?.done.includes(h.id) && pl?.why?.[h.id]).map(h => `${h.title}: ${pl.why[h.id]}`));
      if (whys.length) console.log('    why not: ' + whys.join('; '));
      for (const [key, q] of [['note', 'what mattered'], ['good', 'went well'], ['wrong', 'went wrong'], ['change', 'would change']]) if (r[key]?.trim()) console.log(`    ${q}: ${r[key].trim()}`);
    }
    if (data.weeks?.[mon]?.claude) console.log(`Week review already written: ${data.weeks[mon].claude}`);
    const goals = data.goals.filter(g => !g.done);
    if (goals.length) console.log('Goals: ' + goals.map(g => g.title + (g.deadline ? ' (by ' + g.deadline + ')' : '')).join('; '));
    break;
  }
  case 'advise': {
    if (typeof flags.text !== 'string' || !flags.text.trim()) fail('Usage: advise --text "advice" [--date YYYY-MM-DD] [--week]');
    const advice = flags.text.replace(/\\n/g, '\n').trim(); // a typed \n becomes a new line
    const what = flags.week ? `the week of ${monday(date)}` : date;
    if (flags.week) (data.weeks ??= {})[monday(date)] = { claude: advice };
    else (data.reviews[date] ??= {}).claude = advice;
    await save(row);
    // the reminders sender (Supabase, every minute) delivers it to Telegram
    if (flags.notify) await api('reminders', { method: 'POST', headers: { Prefer: 'return=minimal' },
      body: JSON.stringify({ user_id: row.user_id, text: `Claude about ${what}:\n${advice}`, remind_at: new Date().toISOString(), task_date: date }) });
    console.log(`Saved advice for ${what}${flags.notify ? ' and queued it for Telegram' : ''}.`);
    break;
  }
  case 'pending': {
    const days = [0, 1, 2].map(i => kyiv(new Date(Date.now() - i * 864e5)).date);
    days.filter(d => data.reviews[d]?.ready && !data.reviews[d]?.claude?.trim()).forEach(d => console.log(d));
    // Sunday from 19:00: the week's review, if the week has any data and none is written yet
    const now = kyiv(), mon = monday(now.date);
    const week = Array.from({ length: 7 }, (_, k) => new Date(Date.parse(mon) + k * 864e5).toISOString().slice(0, 10));
    if (dow(now.date) === 6 && now.time >= '19:00' && !data.weeks?.[mon]?.claude && week.some(d => data.days[d]?.tasks.length || data.habitLog[d] || data.reviews[d]))
      console.log('week:' + now.date);
    break;
  }
  case 'add': {
    if (!title) fail('Give a title');
    if (flags.every) {
      if (!EVERY[flags.every]) fail('--every takes weekly, workdays or monthly');
      (data.repeats ??= []).push({ id: uid(), title, from: date, every: flags.every });
      fillRepeats(data, date);
      await save(row);
      console.log(`Repeating task "${title}": ${EVERY[flags.every]}${flags.every === 'weekly' ? ' on ' + new Date(date + 'T12:00:00Z').toLocaleDateString('en-GB', { weekday: 'long' }) : flags.every === 'monthly' ? ' on day ' + +date.slice(8) : ''}, from ${date}.`);
      break;
    }
    const t = { id: uid(), title, done: false, subtasks: [], ...(flags.remind ? { remind: flags.remind } : {}) };
    tasksOf(data, date).push(t);
    await save(row);
    if (flags.remind) await addReminder(row, title, flags.remind, t.id);
    console.log(`Added "${title}" on ${date}${flags.remind ? ', reminder at ' + flags.remind + ' Kyiv time' : ''}.`);
    break;
  }
  case 'repeats': {
    const list = data.repeats ?? [];
    console.log(list.length ? list.map(r => `• ${r.title}: ${EVERY[r.every]} (from ${r.from})`).join('\n') : 'No repeating tasks.');
    break;
  }
  case 'stop': {
    const n = norm(title), r = (data.repeats ?? []).find(x => norm(x.title) === n) || (data.repeats ?? []).find(x => norm(x.title).includes(n));
    if (!r) fail(`No repeating task called "${title}". Run "repeats" to see them.`);
    data.repeats = data.repeats.filter(x => x !== r);
    await save(row);
    console.log(`Stopped repeating "${r.title}" (tasks already made stay).`);
    break;
  }
  case 'remind': {
    if (!title || typeof flags.time !== 'string') fail('Usage: remind "Text" --time HH:MM [--date YYYY-MM-DD]');
    await addReminder(row, title, flags.time);
    console.log(`Reminder "${title}" on ${date} at ${flags.time} Kyiv time.`);
    break;
  }
  case 'sick': {
    const ill = illness(data), today = kyiv().date;
    if (title === 'off') {
      if (!ill) fail('Not marked as sick.');
      data.pauses.forEach(p => { if (p.sick && p.to === OPEN) p.to = today; }); // today stays free, tomorrow is ordinary
      await save(row);
      console.log(`Better again (sick since ${ill.from}). The plans are back, today still does not count against the streaks.`);
      break;
    }
    if (title) fail('Usage: sick, or sick off');
    if (ill) { console.log(`Already marked as sick since ${ill.from}.`); break; }
    const list = data.pauses ?? [], old = list.filter(p => p.sick && p.to === today); // ill again on the day it ended: the same illness goes on
    data.pauses = [...list.filter(p => !old.includes(p)), { id: old[0]?.id ?? uid(), from: old.map(p => p.from).sort()[0] ?? today, to: OPEN, sick: true, at: new Date().toISOString() }];
    await save(row);
    console.log('Marked as sick: plans hidden, streaks safe, no reminders until "sick off".');
    break;
  }
  case 'done': {
    const f = find(data, date, title);
    const ev = !f && findEvent(data, date, title);
    if (ev) { evLog(data, date, ev.id).done = true; await save(row); console.log(`Done: calendar "${ev.title}" on ${date}.`); break; }
    if (!f) fail(`Nothing called "${title}" on ${date}. Run "today" to see the list.`);
    markDone(data, date, f);
    await save(row);
    console.log(`Done: ${f.kind} "${f.item.title}" on ${date}.`);
    break;
  }
  case 'event': {
    if (!title || !flags.date) fail('Usage: event "Title" --date YYYY-MM-DD [--time HH:MM] [--yearly | --weekly | --workdays [--alt "Other title" --alt-from YYYY-MM-DD]]');
    if (flags.alt && !flags.workdays) fail('--alt works only with --workdays');
    if (flags.alt && !/^\d{4}-\d{2}-\d{2}$/.test(flags['alt-from'] || '')) fail('--alt needs --alt-from YYYY-MM-DD (the first day it happens)');
    data.events.push({ id: uid(), date, time: typeof flags.time === 'string' ? flags.time : null, title, yearly: !!flags.yearly, weekly: !!flags.weekly, workdays: !!flags.workdays,
      ...(flags.alt ? { alt: { title: flags.alt, from: flags['alt-from'] } } : {}) });
    await save(row);
    console.log(`Event "${title}" on ${date}${typeof flags.time === 'string' ? ' at ' + flags.time : ''}${flags.yearly ? ', every year' : flags.weekly ? ', every week' : flags.workdays ? ', every workday' : ''}${flags.alt ? `; once a week "${flags.alt}" (from ${flags['alt-from']}, moves one workday later each week)` : ''}.`);
    break;
  }
  case 'busy': { // what the owner does through the day, one line each, without counting time
    if (!title) fail('Usage: busy "Text" [--time HH:MM] [--date YYYY-MM-DD]');
    const list = (data.doing ??= {})[date] ??= [], at = typeof flags.time === 'string' ? flags.time : kyiv().time;
    list.push({ id: uid(), at, text: title });
    list.sort((a, b) => a.at.localeCompare(b.at));
    await save(row);
    console.log(`In the day's log of ${date}: ${at} ${title}`);
    break;
  }
  case 'move': { // an event moves for one day only: a repeating one skips that day and gets a one-off copy at the new time
    const to = flags.to ?? date, time = flags.time, n = norm(title);
    if (!title || (time !== undefined && time !== 'off' && !/^\d{2}:\d{2}$/.test(time)) || !/^\d{4}-\d{2}-\d{2}$/.test(to)) fail('Usage: move "Task, Inbox item or event" [--time HH:MM | --time off] [--to YYYY-MM-DD] [--date YYYY-MM-DD]');
    const inbox = data.inbox ?? [], pick = (list, name) => list.find(x => norm(x[name]) === n) ?? list.find(x => norm(x[name]).includes(n));
    let task = pick(tasksOf(data, date).filter(t => !t.done && !t.inInbox), 'title');
    const thought = !task && !findEvent(data, date, title) && pick(inbox, 'text');
    if (task || thought) {
      if (time === undefined && flags.to === undefined && task) fail('Say what to change: --time and/or --to');
      if (to < kyiv().date) fail('A task cannot move to a past day.');
      if (thought) {
        task = { id: uid(), title: thought.text, done: false, subtasks: thought.subtasks ?? [] };
        data.inbox = inbox.filter(x => x !== thought);
        tasksOf(data, to).push(task);
      } else if (to !== date) {
        data.days[date].tasks = tasksOf(data, date).filter(t => t !== task);
        tasksOf(data, to).push(task);
      }
      if (time === 'off') delete task.remind; else if (time) task.remind = time;
      await save(row);
      // the Telegram reminder follows the task: the old one goes, a new one is set for its time
      await api(`reminders?task_id=eq.${encodeURIComponent(task.id)}&sent_at=is.null`, { method: 'DELETE' });
      if (task.remind && kyivToDate(to, task.remind) > new Date()) await addReminder(row, task.title, task.remind, task.id, to);
      console.log(`"${task.title}" is ${thought ? 'taken from the Inbox and planned' : 'planned'} for ${to}${task.remind ? ' at ' + task.remind : ', no time'}.`);
      break;
    }
    if (!time || time === 'off' || to !== date) fail(`No open task or Inbox item called "${title}" on ${date}. For a calendar item only --time works. Run "today" and "inbox" to see the names.`);
    const ev = findEvent(data, date, title);
    if (!ev) fail(`No calendar item called "${title}" on ${date}. Run "today" to see the names.`);
    const orig = data.events.find(x => x.id === ev.id);
    if (orig.yearly || orig.weekly || orig.workdays) {
      (orig.skip ??= []).push(date);
      data.events.push({ id: uid(), date, time: flags.time, title: ev.title, yearly: false, weekly: false, workdays: false });
    } else orig.time = flags.time;
    await save(row);
    console.log(`Moved "${ev.title}" on ${date} from ${ev.time || 'all day'} to ${flags.time} (only that day).`);
    break;
  }
  case 'skip': { // holidays: a repeating event is gone from --date to --to (both included), it stays repeating after
    const to = typeof flags.to === 'string' ? flags.to : date;
    if (!title || !/^\d{4}-\d{2}-\d{2}$/.test(to) || to < date) fail('Usage: skip "Event" [--date YYYY-MM-DD] [--to YYYY-MM-DD]');
    const n = norm(title), e = data.events.find(x => norm(x.title) === n) || data.events.find(x => norm(x.title).includes(n));
    if (!e) fail(`No calendar item called "${title}". Run "today" to see the names.`);
    const gone = [];
    for (let t = Date.parse(date); t <= Date.parse(to); t += DAY) {
      const d = new Date(t).toISOString().slice(0, 10);
      if (occurrence(e, d)) { (e.skip ??= []).push(d); gone.push(d); }
    }
    if (!gone.length) fail(`"${e.title}" is not on any day from ${date} to ${to}.`);
    await save(row);
    console.log(`Removed "${e.title}" from ${gone.length} day(s): ${gone[0]} to ${gone.at(-1)}.`);
    break;
  }
  case 'note': {
    if (!title) fail('Usage: note "Text"');
    (data.notes ??= []).unshift({ id: uid(), text: title, created: kyiv().date });
    await save(row);
    console.log(`Saved to Notes: ${title}`);
    break;
  }
  case 'review': {
    const rating = flags.rating === undefined ? null : +flags.rating;
    if (!title && rating === null) fail('Usage: review "Text" [--rating 1-5] [--date YYYY-MM-DD]');
    if (rating !== null && ![1, 2, 3, 4, 5].includes(rating)) fail('--rating takes 1 to 5');
    const r = data.reviews[date] ??= {};
    if (title) r.note = [r.note?.trim(), title].filter(Boolean).join('\n'); // never replaces what is written there
    if (rating !== null) r.rating = rating;
    await save(row);
    console.log(`Saved to the Review of ${date}${rating !== null ? `, ${rating}/5` : ''}.`);
    break;
  }
  case 'auto': {
    const { date: d, time } = kyiv(), state = readLocal('assistant.json', {}), now = due(d, time, dow(d) === 6, state);
    if (!now) { console.log('{}'); break; }
    // ill: never first; a chill day (holiday, pause): the plan, the evening question and only two light ones in between
    const week = dow(d) === 6 && now.n === 4; // Sunday's last one
    if (illness(data)?.from <= d || (now.kind === 'day' && paused(data, d) && ![1, 3].includes(now.n))) { console.log(JSON.stringify({ slot: now.slot, skip: illness(data) ? 'sick' : 'chill day' })); break; }
    const tomorrow = addDays(d, 1);
    fillRepeats(data, tomorrow); // only in memory: nothing is saved here
    const habitDay = x => { const plan = habitsOn(data, x), log = data.habitLog[x]; return { plan: log && x < d ? log.total : plan.length, done: x < d ? log?.done.length ?? 0 : plan.filter(h => log?.done.includes(h.id)).length, paused: paused(data, x) }; };
    const first = Object.keys(data.habitLog).sort()[0] ?? d, past = [];
    for (let x = d; x >= first || x === d; x = addDays(x, -1)) past.push(habitDay(x));
    const goals = data.goals.filter(g => !g.done), review = data.weeks?.[monday(d)]?.claude;
    const f = { date: d, time, n: now.n, sunday: week, streak: streakOf(past), goals, weekReady: !!review,
      today: { tasks: tasksOf(data, d), events: eventsOn(data, d) }, tomorrow: { tasks: tasksOf(data, tomorrow), events: eventsOn(data, tomorrow) } };
    const why = now.kind === 'day' ? reasons(f) : { out: [] };
    if (now.kind === 'day' && (why.busy || (week && !why.out.length))) { console.log(JSON.stringify({ slot: now.slot, skip: why.busy ? 'busy' : 'no reason' })); break; }
    const showDay = (x, name) => {
      const log = data.eventLog?.[x] ?? {}, h = habitsOn(data, x), off = paused(data, x);
      return [`${name}, ${weekday(x)} ${x}${off ? ' (PAUSED: holiday or illness, nothing counts as missed)' : ''}`,
        ...eventsOn(data, x).map(e => `  event ${e.time || 'all day'} ${e.title}${e.yearly ? ' (yearly)' : x > d ? '' : log[e.id]?.done ? ' [done]' : log[e.id]?.why ? ` [no: ${log[e.id].why}]` : ' [not ticked]'}`),
        ...(data.days[x]?.tasks ?? []).map(t => `  task [${t.done ? 'done' : 'open'}] ${t.title}${t.remind || t.at ? ' at ' + (t.remind || t.at) : ''}`),
        ...(h.length && x <= d ? [`  habits: ${h.map(i => `${i.title} [${data.habitLog[x]?.done.includes(i.id) ? 'done' : 'not ticked'}]`).join(', ')}`] : [])].join('\n');
    };
    const r = data.reviews[d] ?? {}, mem = readLocal('memory.json', []);
    const brief = [`Now: ${weekday(d)} ${d} ${time}, Kyiv.`, showDay(d, 'Today'), showDay(tomorrow, 'Tomorrow'),
      ...(week ? [2, 3, 4, 5, 6, 7].map(n => showDay(addDays(d, n), 'Next')) : []),
      `Habit streak: ${f.streak.run} day(s)${f.streak.atRisk ? ', ends today without ' + f.streak.left + ' more habit(s)' : ''}.`,
      `Review today: ${r.rating ?? r.mood ?? 'no rating'}${r.note ? '; ' + r.note : '; no text'}`,
      `Tasks of the last 7 days: ${[7, 6, 5, 4, 3, 2, 1].flatMap(n => (data.days[addDays(d, -n)]?.tasks ?? []).map(t => `${t.title} [${t.done ? 'done' : 'open'}]`)).slice(-40).join('; ') || 'none'}`,
      `Goals: ${goals.map(g => g.title + (g.deadline ? ' (by ' + g.deadline + ')' : '')).join('; ') || 'none'}`,
      `Inbox (newest first): ${(data.inbox ?? []).slice(0, 15).map(i => i.text.slice(0, 200)).join('; ') || 'empty'}`,
      ...(review && week ? ['Week review: ' + review] : []),
      `Busy with today (the owner's own words): ${(data.doing?.[d] ?? []).map(x => `${x.at} ${x.text}`).join('; ') || 'nothing written yet'}`,
      `What you remember about the owner: ${mem.map(m => m.text).join('; ') || 'nothing yet'}`,
      `Your last messages: ${(state.sent ?? []).slice(-8).map(s => `[${s.date} ${s.time} ${s.kind}] ${s.text}`).join('\n') || 'none'}`].join('\n');
    console.log(JSON.stringify({ ...now, prompt: prompt(now.kind, week, brief, why.out, now.n) }));
    break;
  }
  case 'say': {
    const kind = pos[0], now = kyiv(), state = readLocal('assistant.json', {}), text = typeof flags.text === 'string' ? flags.text.trim() : '';
    const no = refuse(kind, text, now.date, now.time, state);
    if (no) fail('Not sent: ' + no);
    const k = KINDS[kind], full = text.startsWith(k.icon) ? text : `${k.icon} ${text}`;
    // written down first: if sending fails after that, one message is lost, but none is ever sent twice
    writeLocal('assistant.json', { ...state, sent: [...(state.sent ?? []), { date: now.date, time: k.send ?? now.time, kind, text: full, ...(typeof flags.yes === 'string' ? { yes: flags.yes } : {}) }].slice(-60) });
    await api('reminders', { method: 'POST', headers: { Prefer: 'return=minimal' },
      body: JSON.stringify({ user_id: row.user_id, text: full, remind_at: (k.send ? kyivToDate(now.date, k.send) : new Date()).toISOString(), task_date: now.date }) });
    console.log(`Queued the ${kind} message.`);
    break;
  }
  case 'inbox': {
    if (!title) { const items = data.inbox ?? []; console.log(items.length ? items.map(n => '• ' + n.text).join('\n') : 'Inbox is empty.'); break; }
    (data.inbox ??= []).unshift({ id: uid(), text: title, created: kyiv().date });
    await save(row);
    console.log(`In the Inbox: ${title} (${data.inbox.length} there now).`);
    break;
  }
  case 'habit': {
    if (!title) fail('Usage: habit "Title" [--days mon,wed,fri | --days every]');
    const names = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
    let days;
    if (flags.days === true) fail('--days needs a list: mon,wed,fri (or every)');
    if (typeof flags.days === 'string' && flags.days !== 'every') {
      days = [...new Set(flags.days.toLowerCase().split(/[\s,]+/).filter(Boolean).map(x => names.indexOf(x.slice(0, 3))))].sort();
      if (!days.length || days.includes(-1)) fail('--days takes mon,tue,wed,thu,fri,sat,sun (or every)');
    }
    const n = norm(title);
    let h = data.habits.find(x => norm(x.title) === n);
    if (!h && flags.days) { const like = data.habits.filter(x => norm(x.title).includes(n)); if (like.length === 1) h = like[0]; } // "зал тепер вт, чт" → the one Gym habit
    if (!h) data.habits.push(h = { id: uid(), title, created: kyiv().date, color: ['#c9524b', '#5b74d6', '#a259b5', '#3c9a85', '#c77a42', '#c4577f', '#6f8a3a'][data.habits.length % 7] }); // same colours as the app
    if (days && days.length < 7) h.days = days; else if (flags.days) delete h.days;
    const today = kyiv().date, tl = data.habitLog[today]; // today's plan may have changed
    if (tl) tl.total = habitsOn(data, today).length;
    await save(row);
    console.log(`Habit "${h.title}": ${h.days ? h.days.map(i => names[i]).join(', ') : 'every day'}.`);
    break;
  }
  case 'why': {
    if (typeof flags.text !== 'string') fail('Usage: why "Calendar item or habit" --text "reason" [--date YYYY-MM-DD]. Run "today" to see the names.');
    const ev = findEvent(data, date, title);
    const n = norm(title), h = !ev && (data.habits.find(x => norm(x.title) === n) || data.habits.find(x => norm(x.title).includes(n)));
    if (!ev && !h) fail(`No calendar item or habit called "${title}" on ${date}. Run "today" to see the names.`);
    if (ev) { const l = evLog(data, date, ev.id); l.done = false; l.why = flags.text; }
    else { const log = habitLog(data, date); log.done = log.done.filter(x => x !== h.id); (log.why ??= {})[h.id] = flags.text; }
    await save(row);
    console.log(`Saved why "${(ev || h).title}" did not happen on ${date}: ${flags.text}`);
    break;
  }
  default:
    fail('Commands: today, day, week, advise, pending, add, repeats, stop, remind, done, why, habit, note, inbox, event, busy, voice, move, skip, review, sent, memory, remember, forget, quiet, sick');
}
