// node streak.test.mjs: the gym streak counts sessions in a row, wherever they are ticked; the day streak needs two thirds of the habits.
import fs from 'node:fs';
import assert from 'node:assert/strict';

const src = fs.readFileSync(new URL('app.js', import.meta.url), 'utf8');
const cut = (a, b) => src.slice(src.indexOf(a), src.indexOf(b, src.indexOf(a)));
const code = cut('const habitOn =', 'const WD') + cut('const habitDay =', '// habitLog[date].why') + cut('const habitsNeeded', 'function habitCount') + cut('function habitCount', '// Gym streak') + cut('// How many of the', 'function habitsComplete') + cut('// Gym streak', 'function eventsOn')
  + cut('function eventsOn', '// Main holidays') + 'const evDone = (date, id) => !!state.eventLog?.[date]?.[id]?.done; return { ...gymSessions(), read: readSessions(), days: streak(), count: habits => state.habits.map(h => Object.values(habitCount(h, "2026-12-01")).join("/")) };';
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

// a pause: planned sessions on it are not misses, one that was done still counts
g = gym({ events, eventLog: full, pauses: [{ id: 'p', from: '2026-12-19', to: '2026-12-22' }] }, '2026-12-23');
assert.equal(g.run, 4);

// Days: 3 habits, so 2 are enough
const three = ['a', 'b', 'c'].map(id => ({ id, title: id }));
const did = o => Object.fromEntries(Object.entries(o).map(([d, done]) => ['2026-12-' + d, { done: [...done], total: 3 }]));
const days = (o, today, more) => gym({ habits: three, habitLog: did(o), ...more }, '2026-12-' + today).days;
assert.equal(days({ 15: 'abc', 16: 'ab', 17: 'bc' }, 17), 3);
assert.equal(days({ 15: 'abc', 16: 'a', 17: 'bc' }, 17), 2); // one miss is forgiven but not counted
assert.equal(days({ 14: 'abc', 15: 'a', 16: 'b', 17: 'bc' }, 17), 1); // two misses end it
assert.equal(days({ 14: 'abc', 17: 'a' }, 17), 0); // 15 and 16 without any ticks
assert.equal(days({ 14: 'abc', 17: 'a' }, 17, { pauses: [{ id: 'p', from: '2026-12-15', to: '2026-12-16' }] }), 1); // paused, and today is still open
assert.deepEqual(gym({ habits: [three[0], { ...three[1], created: '2026-12-16' }], habitLog: did({ 14: 'a', 16: 'b', 17: 'a' }), pauses: [{ from: '2026-12-15', to: '2026-12-15' }] }, '2026-12-17').count(), ['2/3', '1/1']);
// Reading: any habit that starts with "Read"; one missed day is forgiven, two end it
const read = (o, today) => gym({ habits: [{ id: 'a', title: 'Read 20 pages' }, { id: 'b', title: 'Ready bag' }], habitLog: did(o) }, '2026-12-' + today).read;
assert.equal(read({ 14: 'a', 15: 'b', 16: 'a', 17: 'a' }, 17).run, 3);
assert.deepEqual([read({ 14: 'a', 17: 'b' }, 18).run, read({ 14: 'a', 15: 'a' }, 16).waiting], [0, true]);
console.log('streak ok');

// Ill, better and ill again on one day: one row, from the first day of the illness
const again = new Function('uid', `const OPEN = '9999-12-31';${cut('function sickAgain', '\n}')}\n} return sickAgain;`)(() => 'new');
const sick = (id, from, to) => ({ id, from, to, sick: true });
let p = again([sick('a', '2026-12-28', '2026-12-30'), sick('b', '2026-12-30', '2026-12-30'), { id: 'trip', from: '2026-12-30', to: '2026-12-30' }], '2026-12-30');
assert.deepEqual(p.map(x => [x.id, x.from, x.to]), [['trip', '2026-12-30', '2026-12-30'], ['a', '2026-12-28', '9999-12-31']]);
p = again([sick('a', '2026-12-20', '2026-12-22')], '2026-12-30'); // an older illness stays its own row
assert.deepEqual(p.map(x => [x.id, x.from]), [['a', '2026-12-20'], ['new', '2026-12-30']]);
