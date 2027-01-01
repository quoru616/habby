import { dashboardMessages, kyivNow, eventsOn } from './logic.js';
import assert from 'node:assert';
const data = {
  days: { '2026-12-10': { tasks: [{ id: 'a', title: 'Постірати речі', done: false, remind: '19:00', subtasks: [] }, { id: 'b', title: 'Study <English>', done: true, subtasks: [] }] } },
  events: [{ id: 'e', date: '2026-12-10', time: '15:00', title: 'Стоматолог' }, { id: 'f', date: '2000-12-10', title: 'ДН мами', yearly: true }],
  habits: [{ id: 'h1', title: 'Read' }, { id: 'h2', title: 'Gym' }], habitLog: { '2026-12-10': { done: ['h2'], total: 2 } }, reviews: {}, goals: [],
};
const m = dashboardMessages(data, '2026-12-10', '08:00');
assert.equal(m.length, 1); assert.match(m[0], /Постірати речі <i>\(19:00\)<\/i>/); assert.match(m[0], /ДН мами/); assert.ok(!m[0].includes('Study'));
assert.deepEqual(dashboardMessages(data, '2026-12-10', '14:00'), ['📅 За годину: <b>Стоматолог</b> о 15:00']);
// one evening message at 21:30: unticked habits + routine + review nudge
const ev = dashboardMessages(data, '2026-12-10', '21:30'); assert.equal(ev.length, 1);
assert.match(ev[0], /<b>Read<\/b>/); assert.ok(!ev[0].includes('Gym')); assert.match(ev[0], /зроблено 1 з 2/); assert.ok(ev[0].includes('Стоматолог') && !ev[0].includes('ДН'));
assert.equal(dashboardMessages(data, '2026-12-10', '21:00').length, 0); assert.equal(dashboardMessages(data, '2026-12-10', '22:00').length, 0);
data.reviews['2026-12-10'] = { rating: 4 }; { const x = dashboardMessages(data, '2026-12-10', '21:30'); assert.equal(x.length, 1); assert.ok(!x[0].includes('Review')); }
data.eventLog = { '2026-12-10': { e: { done: true } } }; data.habitLog['2026-12-10'].done.push('h1'); assert.equal(dashboardMessages(data, '2026-12-10', '21:30').length, 0);
// morning mentions the inbox with the right word form
for (const [n, w] of [[1, 'запис'], [3, 'записи'], [5, 'записів'], [12, 'записів'], [21, 'запис'], [22, 'записи']])
  assert.ok(dashboardMessages({ inbox: Array(n).fill({}) }, '2026-12-10', '08:00')[0].includes(`В Inbox ${n} ${w}.`), n);
assert.ok(!dashboardMessages({}, '2026-12-10', '08:00')[0].includes('Inbox'));
assert.equal(dashboardMessages(data, '2026-12-10', '13:37').length, 0);
assert.equal(dashboardMessages({}, '2026-12-10', '08:00').length, 1);
assert.deepEqual(kyivNow(new Date('2026-12-10T06:00:00Z')), { date: '2026-12-10', time: '08:00' });
assert.deepEqual(kyivNow(new Date('2026-07-10T05:00:00Z')), { date: '2026-07-10', time: '08:00' });
assert.equal(eventsOn(data, '2027-12-10').length, 1);
console.log('logic ok');

// weekly: classes repeat every 7 days from the first date, not before it
{
  const { eventsOn: on, dashboardMessages: dm } = { eventsOn, dashboardMessages };
  const d = { events: [{ id: 'w', date: '2026-12-07', time: '14:30', title: 'English 1', weekly: true }] };
  assert.equal(on(d, '2026-12-14').length, 1);
  assert.equal(on(d, '2027-03-01').length, 1);
  assert.equal(on(d, '2026-12-15').length, 0);
  assert.equal(on(d, '2026-11-30').length, 0);
  assert.ok(dm(d, '2026-12-21', '13:30').some(m => m.includes('English 1')));
  console.log('weekly ok');
}

// workdays + rotating online day: Thu 10 Dec, Fri 18 Dec, Mon 21 Dec, Tue 29 Dec, Wed 6 Jan, Thu 14 Jan
{
  const d = { events: [{ id: 's', date: '2026-12-07', time: null, title: 'Studying', workdays: true, alt: { title: 'Online studying', from: '2026-12-10' } }] };
  const t = x => eventsOn(d, x).map(e => e.title).join();
  const online = [];
  for (let k = 0; k < 42; k++) { const x = new Date(Date.UTC(2026, 11, 7 + k)).toISOString().slice(0, 10); if (t(x) === 'Online studying') online.push(x); }
  assert.deepEqual(online, ['2026-12-10', '2026-12-18', '2026-12-21', '2026-12-29', '2027-01-06', '2027-01-14']);
  assert.equal(t('2026-12-09'), 'Studying');
  assert.equal(t('2026-12-12'), '');
  assert.equal(t('2026-12-13'), '');
  assert.equal(t('2026-12-04'), '');
  console.log('workdays ok', online.join(' '));
}

// 22:00 asks about unticked routine items, not about ticked or explained ones
{
  const d = { events: [{ id: 'a', date: '2026-12-07', title: 'Math', weekly: true, time: '16:40' }, { id: 'b', date: '2026-12-07', title: 'English 1', weekly: true, time: '14:30' }, { id: 'c', date: '2026-12-07', title: 'Gym', weekly: true }],
    eventLog: { '2026-12-14': { a: { done: true }, c: { why: 'sick' } } }, reviews: {} };
  const m = dashboardMessages(d, '2026-12-14', '21:30').find(x => x.includes('не відмічено'));
  assert.ok(m && m.includes('English 1') && !m.includes('Math') && !m.includes('Gym'));
  console.log('nudge ok');
}

// habits for some weekdays only: 2026-12-10 is a Thursday (3), so a Tue/Sat habit is not nagged about
{
  const d = { habits: [{ id: 'a', title: 'Read' }, { id: 'g', title: 'Gym', days: [1, 5] }], habitLog: {} };
  const thu = dashboardMessages(d, '2026-12-10', '21:30');
  assert.ok(thu[0].includes('Read') && !thu[0].includes('Gym'));
  const sat = dashboardMessages(d, '2026-12-12', '21:30');
  assert.ok(sat[0].includes('Gym'));
  console.log('habit days ok');
}

// a pause (holiday, illness): no habits, no routine, only the review nudge; the day after it all is back
{
  const d = { habits: [{ id: 'a', title: 'Read' }], habitLog: {}, events: [{ id: 'm', date: '2026-12-07', title: 'Math', weekly: true }], pauses: [{ id: 'p', from: '2026-12-10', to: '2026-12-14' }] };
  const said = x => dashboardMessages(d, x, '21:30')[0];
  assert.ok(!/Read|Math/.test(said('2026-12-14')) && said('2026-12-14').includes('Review'));
  assert.ok(said('2026-12-15').includes('Read') && !dashboardMessages(d, '2026-12-10', '08:00')[0].includes('Read'));
  d.reviews = { '2026-12-14': { note: 'Rested' } };
  assert.equal(dashboardMessages(d, '2026-12-14', '21:30').length, 0);
  console.log('pause ok');
}

// ill: silent about tasks, habits, routine and the review; only a one-off event is still announced. A holiday says it is a chill day.
{
  const d = { habits: [{ id: 'a', title: 'Read' }], habitLog: {}, days: { '2026-12-14': { tasks: [{ id: 't', title: 'Essay', done: false }] } },
    events: [{ id: 'm', date: '2026-12-07', time: '16:00', title: 'Math', weekly: true }, { id: 'x', date: '2026-12-15', time: '16:00', title: 'Dentist' }],
    pauses: [{ id: 'hol-2026-12-14', from: '2026-12-14', to: '2026-12-14', title: 'Holiday' }, { id: 'p', from: '2026-12-13', to: '9999-12-31', sick: true, at: '2026-12-13T10:00:00Z' }] };
  for (const t of ['08:00', '15:00', '21:30']) assert.deepEqual(dashboardMessages(d, '2026-12-14', t), []);
  assert.ok(dashboardMessages(d, '2026-12-15', '08:00')[0].includes('Dentist') && dashboardMessages(d, '2026-12-15', '15:00').length === 1);
  const { reminderText } = await import('./logic.js'), rem = created_at => reminderText(d, { text: 'Essay', task_id: 't', created_at }, '2026-12-14');
  assert.deepEqual([rem('2026-12-12T10:00:00+00:00'), rem('2026-12-13T12:00:00+00:00')], [null, 'Essay']);
  d.pauses[1].to = '2026-12-14'; // better again: the plans are back the same day
  assert.equal(rem('2026-12-12T10:00:00+00:00'), 'Essay');
  d.pauses[1].to = '2026-12-13';
  const m = dashboardMessages(d, '2026-12-14', '08:00')[0];
  assert.ok(m.includes('Holiday: сьогодні чіл-день') && m.includes('Essay') && !m.includes('Read'));
  assert.equal(rem('2026-12-12T10:00:00+00:00'), 'Essay');
  d.pauses[0].to = ''; // a holiday switched off in the calendar is an ordinary day
  assert.ok(dashboardMessages(d, '2026-12-14', '08:00')[0].includes('Read'));
  console.log('sick ok');
}

// Repeating tasks: weekly on the same weekday, monthly on the 31st falls on the last day of short months
{
  const { tasksOn, dashboardMessages } = await import('./logic.js');
  const data = { days: { '2026-12-14': { tasks: [], repeated: ['r1'] } }, repeats: [
    { id: 'r1', title: 'Pay phone', from: '2026-12-07', every: 'weekly' },
    { id: 'r2', title: 'Rent', from: '2026-01-31', every: 'monthly' },
    { id: 'r3', title: 'Standup', from: '2026-12-01', every: 'workdays' }] };
  const t = d => tasksOn(data, d).map(x => x.title).join(',');
  assert.equal(t('2026-12-21'), 'Pay phone,Standup');
  assert.equal(t('2026-12-14'), 'Standup'); // already added (or deleted) that day
  assert.equal(t('2027-02-28'), 'Rent');
  assert.equal(t('2026-12-06'), '');
  assert.equal(t('2026-11-30'), 'Rent'); // 30-day month: on the 30th
  assert.equal(t('2026-01-30'), ''); // before every from
  assert.ok(dashboardMessages(data, '2026-12-21', '08:00')[0].includes('Pay phone'));
  console.log('repeats OK');
}

{ // a due reminder follows its task: renamed, moved, done, deleted
  const { reminderText } = await import('./logic.js');
  const data = { days: { '2026-12-22': { tasks: [{ id: 'a', title: 'New name', done: false }, { id: 'b', title: 'B', done: true }] } } };
  const say = (task_id, d = data) => reminderText(d, { text: 'Old name', task_id });
  if (say(null) !== 'Old name' || say('a') !== 'New name' || say('b') !== null || say('gone') !== null || say('a', null) !== 'Old name') throw new Error('reminderText');
  console.log('reminderText ok');
}

{ // the assistant's message replaces the plain one of the same time, and only that one
  const { dashboardMessages, reminderHtml } = await import('./logic.js');
  const data = { days: { '2026-12-28': { tasks: [{ id: 'a', title: 'Essay', done: false }] } } }, at = (t, w) => dashboardMessages(data, '2026-12-28', t, '', w).length;
  assert.deepEqual([at('08:00', []), at('08:00', ['☀️ Hi']), at('08:00', ['💬 Hi', 'Essay']), at('21:30', ['☀️ Hi']), at('21:30', ['🌙 Hi'])], [1, 0, 1, 1, 0]);
  assert.deepEqual([reminderHtml('Do <it>'), reminderHtml('💬 a<b')], ['⏰ <b>Do &lt;it&gt;</b>', '💬 a&lt;b']);
  console.log('assistant messages ok');
}
