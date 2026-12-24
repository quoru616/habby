// node holidays.test.mjs: Easter moves every year; the fixed holidays do not.
import fs from 'node:fs';
import assert from 'node:assert/strict';

const src = fs.readFileSync(new URL('app.js', import.meta.url), 'utf8');
const code = src.slice(src.indexOf('const HOLIDAYS'), src.indexOf('// Everything the calendar shows'));
const addDays = (s, n) => new Date(Date.parse(s) + n * 864e5).toISOString().slice(0, 10);
const { easter, holidaysOn } = new Function('addDays', code + 'return { easter, holidaysOn }')(addDays);

for (const d of ['2023-04-16', '2024-05-05', '2025-04-20', '2026-04-12', '2027-05-02', '2028-04-16', '2029-04-08', '2030-04-28'])
  assert.equal(easter(+d.slice(0, 4)), d);
assert.equal(holidaysOn('2027-05-02')[0].title, 'Easter');
assert.equal(holidaysOn('2031-12-25')[0].title, 'Christmas');
assert.deepEqual(holidaysOn('2026-12-24'), []);
console.log('holidays ok');
