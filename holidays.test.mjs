// node holidays.test.mjs: Easter, Mother's Day and Father's Day move every year.
import fs from 'node:fs';
import assert from 'node:assert/strict';

const src = fs.readFileSync(new URL('app.js', import.meta.url), 'utf8');
const code = src.slice(src.indexOf('const HOLIDAYS'), src.indexOf('// Everything the calendar shows'));
const addDays = (s, n) => new Date(Date.parse(s) + n * 864e5).toISOString().slice(0, 10);
const dow = s => (new Date(s).getUTCDay() + 6) % 7;
const { easter, holidaysOn } = new Function('addDays', 'dow', code + 'return { easter, holidaysOn }')(addDays, dow);

for (const d of ['2023-04-16', '2024-05-05', '2025-04-20', '2026-04-12', '2027-05-02', '2028-04-16', '2029-04-08', '2030-04-28'])
  assert.equal(easter(+d.slice(0, 4)), d);
assert.equal(holidaysOn('2027-05-02')[0].title, 'Easter');
assert.equal(holidaysOn('2031-12-25')[0].title, 'Christmas');
assert.deepEqual(holidaysOn('2026-12-24'), []);
const year = y => Array.from({ length: 365 }, (_, i) => addDays(`${y}-01-01`, i)).flatMap(d => holidaysOn(d).map(h => d.slice(5) + ' ' + h.title));
assert.deepEqual(year(2027).filter(x => /ther/.test(x)), ["05-09 Mother's Day", "06-20 Father's Day"]);
assert.deepEqual(year(2026).filter(x => /ther/.test(x)), ["05-10 Mother's Day", "06-21 Father's Day"]);
assert.equal(year(2027).length, 11);
console.log('holidays ok');

// Every holiday becomes a chill day once; one switched off in the calendar (empty `to`) stays off.
const fill = src.slice(src.indexOf('function fillHolidays'), src.indexOf('// Everything the calendar shows'));
const state = { pauses: [{ id: 'hol-2027-02-14', from: '2027-02-14', to: '' }] };
const run = new Function('state', 'todayISO', 'holidaysOn', 'addDays', fill + 'return fillHolidays()');
const go = () => run(state, () => '2026-12-29', holidaysOn, addDays);
assert.deepEqual([go(), go()], [true, false]);
const on = d => state.pauses.some(p => p.from <= d && d <= p.to);
assert.deepEqual(['2027-01-01', '2027-05-02', '2027-02-14', '2027-01-02'].map(on), [true, true, false, false]);
assert.equal(new Set(state.pauses.map(p => p.id)).size, state.pauses.length);
console.log('chill days ok');
