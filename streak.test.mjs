// node streak.test.mjs: the gym streak counts sessions in a row, wherever they are ticked.
import fs from 'node:fs';
import assert from 'node:assert/strict';

const src = fs.readFileSync(new URL('app.js', import.meta.url), 'utf8');
const cut = (a, b) => src.slice(src.indexOf(a), src.indexOf(b, src.indexOf(a)));
const code = cut('const habitOn =', 'const WD') + cut('const habitDay =', '// habitLog[date].why') + cut('// Gym streak', 'function eventsOn')
  + cut('function eventsOn', '// Main holidays') + 'const evDone = (date, id) => !!state.eventLog?.[date]?.[id]?.done; return gymSessions();';
const addDays = (s, n) => new Date(Date.parse(s) + n * 864e5).toISOString().slice(0, 10);
const gym = (state, today) => new Function('state', 'addDays', 'todayISO', 'norm', code)(
  { days: {}, events: [], habits: [], habitLog: {}, ...state }, addDays, () => today, s => s.trim().toLowerCase());

// Tue / Thu / Sat, like in the calendar
const events = [['t', '2026-12-08'], ['h', '2026-12-10'], ['s', '2026-12-12']].map(([id, date]) => ({ id, date, title: 'Gym', weekly: true }));
const log = (...x) => Object.fromEntries(x.map(([d, id]) => ['2026-12-' + d, { [id]: { done: true } }]));
const full = log(['10', 'h'], ['12', 's'], ['15', 't'], ['17', 'h']);

let g = gym({ events, eventLog: full }, '2026-12-18');
assert.deepEqual([g.run, g.best, g.waiting], [4, 4, false]); // rest days and the unticked 8th (before the start) do not matter
g = gym({ events, eventLog: full }, '2026-12-19');
assert.deepEqual([g.run, g.waiting], [4, true]); // today's session can still happen
g = gym({ events, eventLog: full }, '2026-12-20');
assert.deepEqual([g.run, g.best, g.list.at(-1).done], [0, 4, false]); // missed
g = gym({ events: events.map(e => e.id === 's' ? { ...e, skip: ['2026-12-19'] } : e), eventLog: full }, '2026-12-20');
assert.equal(g.run, 4); // removed with ×: not a miss
g = gym({ events, eventLog: full, days: { '2026-12-19': { tasks: [{ title: 'gym ', done: true }] } } }, '2026-12-20');
assert.equal(g.run, 5); // ticked as a task
const habits = [{ id: 'g', title: 'Gym', days: [1, 3, 5] }];
g = gym({ habits, habitLog: { '2026-12-15': { done: ['g'], total: 1 }, '2026-12-17': { done: ['g'], total: 1 } } }, '2026-12-18');
assert.equal(g.run, 2); // as a habit
g = gym({ events, habits, eventLog: full, habitLog: { '2026-12-17': { done: ['g'], total: 1 } } }, '2026-12-18');
assert.equal(g.run, 4); // in both places: one session, not two
assert.equal(gym({ events: [{ id: 'x', date: '2026-12-15', title: 'English' }] }, '2026-12-18').known, false);
console.log('streak ok');
