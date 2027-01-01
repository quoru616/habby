// node now.test.mjs: what stands on Today as Now and Next.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const src = fs.readFileSync(new URL('app.js', import.meta.url), 'utf8');
const code = src.slice(src.indexOf('function nowNext'), src.indexOf('// The day on one hand-drawn line')) + 'return nowNext(D, time);';
const D = '2027-01-04', evDone = (d, id) => id === 'ticked';
const at = (time, tasks = [], events = []) => {
  const { now, next } = new Function('D', 'time', 'state', 'eventsOn', 'evDone', code)(D, time, { days: { [D]: { tasks } } }, () => events, evDone);
  return [now?.title, next?.title];
};
const essay = { id: 'a', title: 'Essay' }, call = { id: 'b', title: 'Call', remind: '12:00' }, done = { id: 'c', title: 'Done', done: true };
const math = { id: 'm', title: 'Math', time: '16:00' };
assert.deepEqual(at('10:00'), [undefined, undefined]);
assert.deepEqual(at('10:00', [done, essay]), ['Essay', undefined]);
assert.deepEqual(at('10:00', [essay, call], [math]), ['Essay', 'Call']); // the next thing with a time
assert.deepEqual(at('12:10', [essay, call], [math]), ['Call', 'Math']);
assert.deepEqual(at('15:00', [essay, call], [math]), ['Call', 'Math']); // late, but still to do
assert.deepEqual(at('16:30', [essay, call], [math]), ['Math', 'Call']); // the lesson goes first while it is on
assert.deepEqual(at('19:00', [essay], [math]), ['Essay', undefined]); // an unticked lesson is over
assert.deepEqual(at('16:30', [essay], [{ ...math, id: 'ticked' }]), ['Essay', undefined]);
assert.deepEqual(at('10:00', [], [math]), [undefined, 'Math']); // free until 16:00
assert.deepEqual(at('10:00', [], [{ ...math, yearly: true }]), [undefined, undefined]);
console.log('now ok');
