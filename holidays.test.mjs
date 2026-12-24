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
