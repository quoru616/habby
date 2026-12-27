// The pages. All data goes through Store, in the same shape as ../app.js, plus a few optional fields:
// area (study | body | home | self) on tasks, habits, events, goals; dayInfo[day].intent / energy, focus[YYYY-MM], step.month;
// habit.count + habitLog[day].count[id] for "8 glasses"; goal.steps, goal.why; board, lists.
const $ = (s, r = document) => r.querySelector(s);
const AREAS = { study: ['Study', '#3f63e0'], body: ['Body', '#e0405a'], home: ['Home', '#1f9d78'], self: ['Myself', '#9a55d8'] };
const COLORS = ['#ea3f52', '#4468f0', '#ffc21f', '#8b52e0', '#f277ab', '#19a07c', '#25a5d8', '#c2348f'];
const I = Object.fromEntries(Object.entries({
  today: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600L7 7M17 17l1.400 1.400M18.400 5.600L17 7M7 17l-1.400 1.400"/>', planner: '<rect x="3.500" y="5" width="17" height="15.500" rx="3"/><path d="M8 3v4M16 3v4M3.500 10h17"/>',
  habits: '<path d="M17 3l3.500 3.500L17 10"/><path d="M3.500 11V9.500a3 3 0 0 1 3-3h14M7 21l-3.500-3.500L7 14"/><path d="M20.500 13v1.500a3 3 0 0 1-3 3h-14"/>', goals: '<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".6"/>',
  journal: '<path d="M5 4.500A1.500 1.500 0 0 1 6.500 3H19v18H6.500A1.500 1.500 0 0 1 5 19.500zM9 3v18M12.500 8H16"/>', lists: '<path d="M9 6h11M9 12h11M9 18h11M4.500 6v.01M4.500 12v.01M4.500 18v.01"/>',
  year: '<rect x="3.500" y="3.500" width="7" height="7" rx="1.500"/><rect x="13.500" y="3.500" width="7" height="7" rx="1.500"/><rect x="3.500" y="13.500" width="7" height="7" rx="1.500"/><rect x="13.500" y="13.500" width="7" height="7" rx="1.500"/>',
  more: '<path d="M5.500 12v.01M12 12v.01M18.500 12v.01"/>', drop: '<path d="M12 3.500s6.500 6.500 6.500 11a6.500 6.500 0 0 1-13 0c0-4.500 6.500-11 6.500-11z"/>', look: '<circle cx="12" cy="12" r="8.500"/><path d="M12 3.500v17a8.500 8.500 0 0 0 0-17z" fill="currentColor"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', prev: '<path d="M15 18l-6-6 6-6"/>', next: '<path d="M9 18l6-6-6-6"/>', heart: '<path d="M12 20s-8-4.6-8-10.4C4 5 10 4 12 8c2-4 8-3 8 1.600C20 15.400 12 20 12 20z"/>',
  star: '<path d="M12 3l2.700 5.900 6.300.7-4.700 4.300 1.300 6.300L12 17l-5.600 3.200 1.300-6.300L3 9.600l6.300-.7z"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', photo: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 17l5-5 4 4 3-3 4 4"/>',
}).map(([k, v]) => [k, `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${v}</svg>`]));
const TABS = { today: 'Today', planner: 'Planner', habits: 'Habits', goals: 'Goals', journal: 'Journal', year: 'Year', lists: 'Lists' };
const ui = { tab: 'today', day: todayISO(), view: 'week', by: 'mood', year: +todayISO().slice(0, 4), page: null, was: {}, just: null };
const MOODS = ['Rough', 'Low', 'Okay', 'Good', 'Great'];
const PROMPTS = ["Three things I'm grateful for", 'What gave me energy this week?', 'What am I putting off, and why?', 'A letter to me in a year', 'What would make tomorrow easy?', 'Something I learned'];

// ---------- what a day holds ----------
const colorOf = x => x.color ?? AREAS[x.area]?.[1] ?? '#7d86a8';
const tasksOn = d => state.days[d]?.tasks ?? [];
const goalOf = h => h.count > 1 ? h.count : 1;
const countOf = (d, h) => habitDone(d, h.id) ? goalOf(h) : Math.min(state.habitLog[d]?.count?.[h.id] ?? 0, goalOf(h) - 1);
function items(d) {
  return [
    ...habitsOn(d).map(h => ({ kind: 'habit', key: 'h' + h.id, id: h.id, title: h.title, area: h.area, color: h.color, n: countOf(d, h), of: goalOf(h), x: h })),
    ...eventsOn(d).filter(e => !e.yearly).map(e => ({ kind: 'event', key: 'e' + e.id, id: e.id, title: e.title, time: e.time, area: e.area, n: +evDone(d, e.id), of: 1, x: e })),
    ...tasksOn(d).map(t => ({ kind: 'task', key: 't' + t.id, id: t.id, title: t.title, time: t.at || t.remind, area: t.area, n: +t.done, of: 1, x: t })),
  ];
}
const percent = list => list.length ? Math.round(list.reduce((a, x) => a + x.n / x.of, 0) / list.length * 100) : 0;
// One habit's own run: planned days in a row; today counts once it is done, paused days are skipped.
function run(h) {
  let d = todayISO(), n = 0;
  if (!habitDone(d, h.id)) d = addDays(d, -1);
  for (let i = 0; i < 1000; i++, d = addDays(d, -1)) { if (habitDone(d, h.id)) n++; else if (habitOn(h, d) && !paused(d)) break; }
  return n;
}
function setHabit(d, id, n) {
  const h = state.habits.find(x => x.id === id), of = goalOf(h), log = state.habitLog[d] ??= { done: [], total: 0 };
  log.done = log.done.filter(x => x !== id);
  if (n >= of) log.done.push(id);
  if (of > 1) (log.count ??= {})[id] = Math.min(n, of);
  log.total = habitsOn(d).length;
}
function tick(d, key) {
  if (d > todayISO() && key[0] !== 't') return toast('You can tick it on the day');
  const it = items(d).find(x => x.key === key); if (!it) return;
  ui.just = key; ui.justDay = d;
  if (it.kind === 'habit') setHabit(d, it.id, it.n >= it.of ? 0 : it.n + 1);
  else if (it.kind === 'task') it.x.done = !it.x.done;
  else evLog(d, it.id).done = !it.n;
  commit();
}

const mondayOf = d => addDays(d, -dow(d));
const weekDays = d => Array.from({ length: 7 }, (_, i) => addDays(mondayOf(d), i));

// ---------- drawn with one line, like the pen never left the paper ----------
const pen = (d, box, cls = '', extra = '') => `<svg class="pen ${cls}" viewBox="${box}" aria-hidden="true">${extra}<path class="draw" pathLength="1" d="${d}"/></svg>`;
const LOOPS = pen('M4 112c30-4 44-22 58-44s10-40-6-38-14 30 6 40 46 6 64-12 20-44 2-40-10 34 14 44 50 0 64-18 12-34-2-30-2 26 16 34 30 2 18-12', '0 0 220 140', 'doodle', '<path class="blob" d="M120 22c26-6 52 10 56 36s-10 52-38 56-54-8-58-34 14-52 40-58z"/>');
const TAIL = pen('M2 26c10 2 22-2 28-10s4-14-2-14-8 10-2 18 18 10 34 6 30-12 48-12 30 8 46 4', '-4 -4 178 42', 'tail', '<circle class="pen-end" cx="154" cy="18" r="3.5"/>');
const CIRCLE = pen('M25 5C12 3 3 11 4 20s12 15 22 13 15-11 13-19S27 3 15 8', '0 0 44 38', 'ringed');
const SKETCH = {
  planner: 'M4 84C34 90 62 84 82 74A34 34 0 1 1 90 79M108 27V49L125 58', // a clock
  habits: 'M4 66c16 0 30-14 30-34s-15-18-15 0 14 34 32 34 30-14 30-34-15-18-15 0 14 34 32 34 30-14 30-34-15-18-15 0 14 34 32 34c10 0 16-4 22-10', // the same loop again and again
  goals: 'M4 86C34 92 60 84 88 76L108 14L128 76L75 38H141L88 76', // a star without lifting the pen
  journal: 'M4 82C34 66 62 68 88 84C114 68 142 66 168 82V26C142 12 114 14 88 30C62 14 34 12 4 26V82M88 30V84', // an open book
  year: 'M4 88C50 96 96 88 118 70S132 18 98 16 56 42 66 58 104 62 104 46 84 38 86 48', // a spiral
  lists: 'M4 50l18 20 34-52c4 32 20 38 36 38s18-14 30-14 18 14 30 14 14-6 20-10', // a tick that runs on into a line
};
const pageTitle = k => `<div class="ttl"><h1>${k === 'year' ? 'Year in pixels' : TABS[k]}</h1>${pen(SKETCH[k], '0 0 178 96', 'sketch', '<path class="blob" d="M96 14c24-6 44 8 46 30s-10 40-34 42-42-10-44-32 10-34 32-40z"/>')}</div>`;

// ---------- pieces ----------
// A bar or ring that moves from its last value to the new one after a redraw.
const grow = (k, v) => ` data-k="${k}" data-v="${v}" style="--v:${ui.was[k] ?? 0}"`;
const card = (title, right, body, cls = '') => `<section class="card ${cls}"><header><h2>${title}</h2>${right ? `<span>${right}</span>` : ''}</header>${body}</section>`;
const count = l => `${l.filter(x => x.n >= x.of).length} of ${l.length}`;
const info = d => state.dayInfo?.[d] ?? {};
const quick = (to, ph = 'Add') => `<form class="quick" data-quick="${to}">${I.plus}<input id="q-${to}" name="t" autocomplete="off" maxlength="200" placeholder="${ph}" aria-label="${ph}"></form>`;
const mark = it => `<span class="mark">${it.of > 1 && it.n && it.n < it.of ? it.n : I.check}</span>`;
function row(it, d, drag = true) {
  const subs = it.kind === 'task' ? it.x.subtasks ?? [] : [], moves = drag && it.kind === 'task';
  return `<div class="row ${it.kind}${it.n >= it.of ? ' done' : ''}${ui.just === it.key ? ' just' : ''}" style="--c:${colorOf(it)}"${moves ? ` data-drag="${it.key}" data-from="${d}"` : ''}>
    <button class="tick" data-act="tick" data-key="${it.key}" data-date="${d}" aria-pressed="${it.n >= it.of}">${mark(it)}<span class="t">${esc(it.title)}</span>${it.time ? `<time>${it.time}</time>` : ''}</button>
    <button class="more" data-act="edit" data-kind="${it.kind}" data-id="${it.id}" data-date="${d}" aria-label="Edit ${esc(it.title)}">${I.more}</button>
    ${subs.length ? `<div class="subs">${subs.map(s => `<button data-act="sub" data-id="${it.id}" data-sub="${s.id}" data-date="${d}" aria-pressed="${s.done}"><i></i>${esc(s.title)}</button>`).join('')}</div>` : ''}</div>`;
}
const intention = d => `<section class="card intent"><header><h2>Intention</h2></header><textarea id="intent-${d}" data-intent="${d}" rows="2" maxlength="160" placeholder="What is this day for?" aria-label="Intention for the day">${esc(info(d).intent)}</textarea></section>`;
const note = (d, rows = 4) => `<textarea id="note-${d}" class="lined" data-note="${d}" rows="${rows}" placeholder="What mattered today?" aria-label="Day note">${esc(state.reviews[d]?.note)}</textarea>`;
const evBtn = (e, d) => `<button class="ev" data-act="${e.holiday ? 'none' : 'edit'}" data-kind="event" data-id="${e.id}" data-date="${d}" style="--c:${e.holiday || e.yearly ? '#d6336c' : colorOf(e)}">${e.time ? `<time>${e.time}</time>` : ''}<span>${esc(e.title)}</span></button>`;
const hrs = t => +t.slice(0, 2) + t.slice(3, 5) / 60;
const left = list => { const n = list.filter(x => x.n < x.of).length; return !list.length ? 'Nothing planned. Enjoy it.' : n ? `${n} ${n === 1 ? 'thing' : 'things'} left to do` : 'Everything is done'; };
const firstDay = () => Object.keys({ ...state.habitLog, ...state.reviews }).sort()[0] ?? todayISO();
const doneLevel = d => d < firstDay() || d > todayISO() ? 0 : Math.ceil(percent(items(d)) / 20);

function timeline(d, list) {
  const at = h => Math.min(100, Math.max(0, (h - 6) / 18 * 100)), timed = list.filter(x => x.time).sort((a, b) => a.time.localeCompare(b.time)), now = new Date(), h = now.getHours() + now.getMinutes() / 60, is = d === todayISO(), next = is && timed.find(x => hrs(x.time) > h && x.n < x.of);
  let lastX = -99, up = false;
  return card('Your day', next ? `Next: ${esc(next.title)} at ${next.time}` : '', `<div class="line"><div class="track">${is ? `<i class="past" style="width:${at(h)}%"></i><i class="now" style="left:${at(h)}%"></i>` : ''}
    ${timed.map(x => { const p = at(hrs(x.time)); up = p - lastX < 13 ? !up : false; lastX = p; return `<button class="dot${up ? ' low' : ''}${x.n ? ' done' : ''}${p > 88 ? ' end' : ''}" style="left:${p}%;--c:${colorOf(x)}" data-act="edit" data-kind="${x.kind}" data-id="${x.id}" data-date="${d}"><span>${esc(x.title)}</span></button>`; }).join('')}</div>
    <div class="hours">${[6, 9, 12, 15, 18, 21, 24].map(x => `<span>${x === 24 ? '00' : x}:00</span>`).join('')}</div></div>`, 'wide');
}
function monthMini(d) {
  const first = d.slice(0, 8) + '01', start = mondayOf(first), n = Math.ceil((dow(first) + new Date(+d.slice(0, 4), +d.slice(5, 7), 0).getDate()) / 7) * 7;
  return `<div class="mini">${WD.map(w => `<b>${w[0]}</b>`).join('')}${Array.from({ length: n }, (_, i) => addDays(start, i)).map(x => x.slice(0, 7) !== d.slice(0, 7) ? '<i></i>' : `<button class="l${doneLevel(x)}${x === d ? ' sel' : ''}${x === todayISO() ? ' now' : ''}" data-act="go-day" data-date="${x}" aria-label="${fmt(x)}">${+x.slice(8)}${x === todayISO() ? CIRCLE : ''}</button>`).join('')}</div>`;
}
function comingUp(d) {
  const out = [];
  for (let i = 1; i <= 45 && out.length < 5; i++) { const x = addDays(d, i); shownOn(x).filter(e => !e.weekly && !e.workdays).forEach(e => out.push([x, e])); }
  return out.slice(0, 5).map(([x, e]) => `<li><span class="when"><b>${+x.slice(8)}</b>${fmt(x, { month: 'short' })}</span><span>${esc(e.title)}<small>${daysBetween(todayISO(), x) === 1 ? 'tomorrow' : `in ${daysBetween(todayISO(), x)} days`}${e.time ? ', ' + e.time : ''}</small></span></li>`).join('') || '<li class="empty">Nothing special ahead</li>';
}

const pages = {
  // ---------- Today: one block of colour, everything else quiet ----------
  today() {
    const d = ui.day, now = todayISO(), list = items(d), of = k => list.filter(x => x.kind === k), p = percent(list), tasks = of('task'), habits = of('habit'), events = of('event'), r = state.reviews[d] ?? {}, hour = new Date().getHours();
    const hello = d === now ? `${hour < 5 || hour >= 17 ? 'Good evening' : hour < 12 ? 'Good morning' : 'Good afternoon'}, ${esc(state.profile?.name ?? 'L')}` : fmt(d, { weekday: 'long' });
    return `<section class="hero"><div class="hero-top"><b class="date">${+d.slice(8)}</b><div><p>${d === now ? fmt(d, { weekday: 'long' }) + ', ' : ''}${fmt(d, { month: 'long', year: 'numeric' })}</p><h1>${hello}</h1>${TAIL}<p>${left(list)}</p></div></div><p class="hand">${esc(QUOTES[daysBetween(d.slice(0, 4) + '-01-01', d) % QUOTES.length])}</p>${LOOPS}
        <nav class="strip" aria-label="Days of the week"><button data-act="go-day" data-date="${addDays(d, -7)}" aria-label="Week before">${I.prev}</button>${weekDays(d).map(x => { const v = x > now ? 0 : percent(items(x));
          return `<button class="day${x === d ? ' sel' : ''}${x === now ? ' now' : ''}" data-act="go-day" data-date="${x}" aria-label="${fmt(x)}, ${v}% done"><span>${fmt(x, { weekday: 'short' })}</span><b>${+x.slice(8)}</b><i${grow('d' + x, v)}></i></button>`; }).join('')}<button data-act="go-day" data-date="${addDays(d, 7)}" aria-label="Week after">${I.next}</button></nav></section>
      ${card('So far', '', `<div class="ring"${grow('ring', p)}><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52"/><circle cx="60" cy="60" r="52" class="v" pathLength="100"/></svg><b>${p}%</b></div>
        <div class="stats"><span><b>${tasks.filter(x => x.n).length}/${tasks.length}</b>to-dos</span><span><b>${habits.filter(x => x.n >= x.of).length}/${habits.length}</b>habits</span><span><b>${events.filter(x => x.n).length}/${events.length}</b>events</span></div>`, 'sofar')}
      ${timeline(d, list)}${intention(d)}
      <div class="cols"><div>
        ${card('To-dos', tasks.length ? count(tasks) : '', `${tasks.map(x => row(x, d)).join('')}${quick('task', 'Add a to-do')}${(state.inbox ?? []).length ? `<a class="link" href="#lists">${state.inbox.length} thoughts without a day ${I.next}</a>` : ''}`)}
        ${card('Day note', `<button class="fav" data-act="fav" data-date="${d}" aria-pressed="${!!info(d).fav}" aria-label="Favourite day">${I.heart}</button>`, `${note(d)}<label class="ask"><input type="checkbox" data-ready="${d}" ${r.ready ? 'checked' : ''}><span class="mark">${I.check}</span>Claude, look at my day</label>${r.claude ? `<blockquote>${esc(r.claude)}</blockquote>` : ''}`)}
      </div><div>
        ${card('Habits', habits.length ? count(habits) : '', habits.filter(x => x.of === 1).map(x => row(x, d)).join('') || '<p class="empty">No habits today</p>')}
        ${habits.filter(x => x.of > 1).map(x => card(esc(x.title), `${x.n} of ${x.of}`, `<div class="drops" style="--c:${x.color}">${Array.from({ length: x.of }, (_, k) => `<button data-act="cup" data-id="${x.id}" data-date="${d}" data-n="${k + 1}" class="${k < x.n ? 'full' : ''}" aria-label="${k + 1} of ${x.of}">${I.drop}</button>`).join('')}</div>`)).join('')}
        ${card('Mood and energy', '', `<div class="moods">${MOODS.map((m, i) => `<button data-act="rate" data-date="${d}" data-n="${i + 1}" aria-pressed="${Math.round(r.rating ?? 0) === i + 1}" class="m${i + 1}">${face(i)}<span>${m}</span></button>`).join('')}</div><div class="energy"><span>Energy</span>${[1, 2, 3, 4, 5].map(n => `<button data-act="energy" data-date="${d}" data-n="${n}" aria-pressed="${info(d).energy === n}">${n}</button>`).join('')}</div>`)}
      </div><div>
        ${card(fmt(d, { month: 'long' }), 'more done, stronger colour', monthMini(d))}
        ${card('Schedule', '', `${shownOn(d).filter(e => e.holiday || e.yearly).map(e => evBtn(e, d)).join('')}${events.map(x => row(x, d)).join('') || (shownOn(d).length ? '' : '<p class="empty">A free day</p>')}<button class="add" data-act="add" data-kind="event" data-date="${d}">${I.plus} Add an event</button>`)}
        ${card('Coming up', '', `<ul class="coming">${comingUp(d)}</ul>`)}
      </div></div>`;
  },

  // ---------- Planner: day by the hour, week, month ----------
  planner() {
    const d = ui.day, now = todayISO(), v = ui.view, title = v === 'day' ? fmt(d) : v === 'month' ? fmt(d, { month: 'long', year: 'numeric' }) : `${short(mondayOf(d))} – ${short(addDays(mondayOf(d), 6))}`;
    const head = `<div class="head">${pageTitle('planner')}<div class="seg">${['day', 'week', 'month'].map(k => `<button data-act="view" data-v="${k}" aria-pressed="${k === v}">${k[0].toUpperCase() + k.slice(1)}</button>`).join('')}</div></div>
      <div class="bar"><button class="round" data-act="move" data-n="-1" aria-label="Before">${I.prev}</button><button class="round" data-act="move" data-n="1" aria-label="After">${I.next}</button><h2>${title}</h2><button class="btn" data-act="move" data-n="0">Today</button></div>`;
    if (v === 'month') {
      const m = d.slice(0, 7), start = mondayOf(m + '-01'), n = Math.ceil((dow(m + '-01') + new Date(+m.slice(0, 4), +m.slice(5), 0).getDate()) / 7) * 7;
      return `${head}<section class="card focus"><header><h2>This month I'm focusing on</h2></header><textarea id="focus-${m}" data-focus="${m}" rows="1" maxlength="120" placeholder="One thing that matters most" aria-label="Focus of the month">${esc(state.focus?.[m])}</textarea></section>
        <div class="month">${WD.map(w => `<b>${w}</b>`).join('')}${Array.from({ length: n }, (_, i) => addDays(start, i)).map(x => `<div class="cell${x === now ? ' now' : ''}${x.slice(0, 7) !== m ? ' out' : ''}" data-drop="day" data-date="${x}"><button class="num" data-act="open-day" data-date="${x}" aria-label="${fmt(x)}">${+x.slice(8)}${x === now ? CIRCLE : ''}</button>${info(x).photo ? `<img src="${info(x).photo}" alt="">` : ''}${shownOn(x).map(e => evBtn(e, x)).join('')}${tasksOn(x).map(t => `<span class="todo${t.done ? ' done' : ''}" data-drag="t${t.id}" data-from="${x}">${esc(t.title)}</span>`).join('')}</div>`).join('')}</div>`;
    }
    if (v === 'week') return `${head}<div class="week">${weekDays(d).map(x => `<section class="col${x === now ? ' now' : ''}" data-drop="day" data-date="${x}"><h3><button data-act="open-day" data-date="${x}">${fmt(x, { weekday: 'short' })}<b>${+x.slice(8)}${x === now ? CIRCLE : ''}</b></button></h3>${shownOn(x).map(e => evBtn(e, x)).join('')}${items(x).filter(i => i.kind === 'task').map(i => row(i, x)).join('')}<button class="add" data-act="add" data-kind="task" data-date="${x}" aria-label="Add to ${fmt(x)}">${I.plus}</button></section>`).join('')}</div>
      <section class="card tray" data-drop="inbox"><header><h2>No day yet</h2><span>Drag a thought onto a day, or a to-do back here</span></header><div class="notes">${(state.inbox ?? []).map(n => `<span class="note" data-drag="i${n.id}" tabindex="0" data-act="edit" data-kind="thought" data-id="${n.id}">${esc(n.text)}</span>`).join('')}<button class="btn" data-act="add" data-kind="thought">${I.plus} Thought</button></div></section>`;
    // things that overlap stand side by side
    const list = items(d), timed = list.filter(x => x.time).sort((a, b) => a.time.localeCompare(b.time)), groups = [];
    timed.forEach(x => { const s = Math.min(23, Math.max(7, hrs(x.time))), g = groups.at(-1); if (g && s < g.end) { g.end = s + 1; g.list.push([x, s]); } else groups.push({ end: s + 1, list: [[x, s]] }); });
    const h = new Date().getHours() + new Date().getMinutes() / 60, free = list.filter(x => x.kind === 'task' && !x.time);
    return `${head}<div class="dayview">${card('Schedule', 'Drag a to-do onto an hour', `<div class="grid">${Array.from({ length: 34 }, (_, i) => `<div class="slot" data-drop="hour" data-date="${d}" data-hour="${pad(7 + (i >> 1))}:${i % 2 ? '30' : '00'}">${i % 2 ? '' : `<span>${7 + i / 2}:00</span>`}</div>`).join('')}
        ${groups.flatMap(g => g.list.map(([x, s], i) => { const w = 100 / g.list.length; return `<div class="block${x.n ? ' done' : ''}" style="--c:${colorOf(x)};top:${(s - 7) * 56}px;left:calc(58px + (100% - 58px) * ${i * w / 100});width:calc((100% - 58px) * ${w / 100} - 6px)"${x.kind === 'task' ? ` data-drag="${x.key}" data-from="${d}"` : ''}>
          <button data-act="tick" data-key="${x.key}" data-date="${d}" aria-pressed="${!!x.n}" aria-label="Done: ${esc(x.title)}">${mark(x)}</button><button class="name" data-act="edit" data-kind="${x.kind}" data-id="${x.id}" data-date="${d}">${esc(x.title)}<time>${x.time}</time></button></div>`; })).join('')}
        ${d === now && h >= 7 ? `<i class="nowline" style="top:${(h - 7) * 56}px"></i>` : ''}</div>`)}
      <div class="stack">${intention(d)}<div data-drop="notime" data-date="${d}">${card('To-dos', 'any time', `${free.map(x => row(x, d)).join('')}${quick('task', 'Add a to-do')}`)}</div>
        ${card('Habits', '', list.filter(x => x.kind === 'habit').map(x => row(x, d)).join(''))}${card('Notes', '', note(d, 5))}</div></div>`;
  },

  // ---------- Habits ----------
  habits() {
    const now = todayISO(), wk = weekDays(ui.day), from = addDays(mondayOf(now), -28);
    return `<div class="head">${pageTitle('habits')}<p>Missing a day never resets what you have already done.</p></div>
      ${card(`${short(wk[0])} – ${short(wk[6])}`, `<button class="round" data-act="go-week" data-n="-1" aria-label="Week before">${I.prev}</button><button class="round" data-act="go-week" data-n="1" aria-label="Week after"${wk[6] >= now ? ' disabled' : ''}>${I.next}</button>`, `<div class="table"><div class="tr th"><span></span>${wk.map(x => `<span class="${x === now ? 'now' : ''}">${fmt(x, { weekday: 'short' })}<b>${+x.slice(8)}</b></span>`).join('')}<span>In a row</span></div>
        ${state.habits.map(h => `<div class="tr" style="--c:${h.color}"><button class="hname" data-act="edit" data-kind="habit" data-id="${h.id}"><i></i>${esc(h.title)}</button>${wk.map(x => { const n = countOf(x, h), of = goalOf(h);
          return `<button class="cellb${ui.just === 'h' + h.id && ui.justDay === x ? ' just' : ''}" data-act="tick" data-key="h${h.id}" data-date="${x}" aria-pressed="${n >= of}" aria-label="${esc(h.title)}, ${fmt(x)}"${x > now || !habitOn(h, x) ? ' disabled' : ''}>${n && n < of ? n : I.check}</button>`; }).join('')}<span class="run">${run(h)}</span></div>`).join('')}</div>${quick('habit', 'New habit, for example Stretch for 10 minutes')}`, 'wide')}
      <div class="hcards">${state.habits.map(h => { const c = habitCount(h, addDays(now, -29)); return `<section class="card hcard" style="--c:${h.color}"><header><h2><i></i>${esc(h.title)}</h2><button class="more" data-act="edit" data-kind="habit" data-id="${h.id}" aria-label="Edit ${esc(h.title)}">${I.more}</button></header>
        <div class="five">${Array.from({ length: 35 }, (_, i) => addDays(from, i)).map(x => `<i class="${habitDone(x, h.id) ? 'on' : x > now || !habitOn(h, x) ? 'off' : ''}" title="${short(x)}"></i>`).join('')}</div><p><b>${c.done}</b> of ${c.plan} in the last 30 days</p><small>${daysLabel(h)}${h.area ? ', ' + AREAS[h.area][0].toLowerCase() : ''}</small></section>`; }).join('')}</div>`;
  },

  // ---------- Goals ----------
  goals() {
    const M = ['Any month', ...Array.from({ length: 12 }, (_, i) => fmt(`2026-${pad(i + 1)}-01`, { month: 'short' }))];
    return `<div class="head">${pageTitle('goals')}<button class="btn main" data-act="add" data-kind="goal">${I.plus} New goal</button></div>
      <div class="goals">${[...state.goals].sort((a, b) => a.done - b.done).map((g, gi) => { const s = g.steps ?? [], p = g.done ? 100 : s.length ? Math.round(s.filter(x => x.done).length / s.length * 100) : 0, l = g.deadline ? daysBetween(todayISO(), g.deadline) : null;
        return `<section class="goal${g.done ? ' won' : ''}" style="--c:${AREAS[g.area]?.[1] ?? COLORS[gi % 8]}">${g.photo ? `<img src="${g.photo}" alt="">` : ''}<header><h2>${esc(g.title)}</h2><button class="more" data-act="edit" data-kind="goal" data-id="${g.id}" aria-label="Edit ${esc(g.title)}">${I.more}</button></header>
          ${g.why ? `<p class="why">${esc(g.why)}</p>` : ''}<div class="prog"><i${grow('g' + g.id, p)}></i><b>${p}%</b></div>
          ${s.map(x => `<div class="step"><button data-act="step" data-id="${g.id}" data-sub="${x.id}" aria-pressed="${x.done}" class="${ui.just === x.id ? 'just' : ''}"><span class="mark">${I.check}</span><span>${esc(x.title)}</span></button><select data-month="${g.id}" data-sub="${x.id}" class="${x.month ? '' : 'none'}" aria-label="Month for ${esc(x.title)}">${M.map((m, i) => `<option value="${i || ''}"${(x.month ?? 0) === i ? ' selected' : ''}>${m}</option>`).join('')}</select></div>`).join('')}
          ${quick('step-' + g.id, 'Add a step')}<footer><span>${g.done ? 'Done' : l == null ? 'No deadline' : l < 0 ? `${-l} days late` : `${l} days left, ${short(g.deadline)}`}</span>${p === 100 || !s.length ? `<button class="btn" data-act="goal-done" data-id="${g.id}">${g.done ? 'Open again' : 'I did it'}</button>` : ''}</footer></section>`; }).join('')}</div>
      <div class="head second"><h1>Vision board</h1><div><label class="btn">${I.photo} Photo<input type="file" accept="image/*" data-photo="board" hidden></label><button class="btn" data-act="add" data-kind="words">${I.plus} Words</button></div></div>
      <div class="board">${(state.board ?? []).map((b, i) => `<figure class="w${i % 5}">${b.photo ? `<img src="${b.photo}" alt="">` : `<figcaption>${esc(b.text)}</figcaption>`}<button data-act="board-del" data-id="${b.id}" aria-label="Remove">${I.x}</button></figure>`).join('') || '<p class="empty">Photos and words that pull you forward</p>'}</div>`;
  },

  // ---------- Journal: free pages (the notes of Habby) ----------
  journal() {
    const all = state.notes ?? [], cur = all.find(n => n.id === ui.page) ?? all[0], name = n => n.text.trim().split('\n')[0] || 'Empty page';
    return `<div class="head">${pageTitle('journal')}<div><button class="btn" data-act="prompt">Give me a question</button><button class="btn main" data-act="new-page">${I.plus} New page</button></div></div>
      <div class="journal"><nav aria-label="Pages">${all.map(n => `<button data-act="page" data-id="${n.id}" aria-pressed="${n === cur}"><b>${esc(name(n))}</b><small>${n.created ? short(n.created) : ''}</small></button>`).join('') || '<p class="empty">Your pages will be here</p>'}</nav>
        ${cur ? `<section class="paper"><header><span>${cur.created ? fmt(cur.created) : ''}</span><button class="round" data-act="page-del" data-id="${cur.id}" aria-label="Delete this page">${I.x}</button></header><textarea id="page-${cur.id}" data-page="${cur.id}" placeholder="Write anything" aria-label="Page">${esc(cur.text)}</textarea></section>` : ''}</div>`;
  },

  // ---------- Year in pixels ----------
  year() {
    const y = ui.year, now = todayISO(), start = mondayOf(`${y}-01-01`), weeks = Math.ceil((daysBetween(start, `${y}-12-31`) + 1) / 7), first = firstDay(), mood = ui.by === 'mood';
    const lv = x => mood ? Math.round(state.reviews[x]?.rating ?? 0) : doneLevel(x), all = Array.from({ length: weeks * 7 }, (_, i) => addDays(start, i)), past = all.filter(x => x.slice(0, 4) === String(y) && x >= first && x <= now);
    let best = 0, r = 0; past.forEach(x => { r = habitsCount(x) ? r + 1 : 0; best = Math.max(best, r); });
    const rated = past.map(x => state.reviews[x]?.rating).filter(Boolean), stat = [[past.filter(x => percent(items(x)) > 0).length, 'active days'], [streak(), 'day streak right now'], [best, 'longest run'], [rated.length ? (rated.reduce((a, b) => a + b, 0) / rated.length).toFixed(1) : '–', 'average mood']];
    const last30 = Array.from({ length: 30 }, (_, i) => addDays(now, -i)).filter(x => x >= first).flatMap(items), areas = Object.entries(AREAS).map(([k, [n, c]]) => { const l = last30.filter(x => x.area === k); return { n, c, p: percent(l), any: l.length }; });
    const seg = (i, q) => { const n = areas.length, a0 = (i / n - .25) * Math.PI * 2 + .03, a1 = ((i + 1) / n - .25) * Math.PI * 2 - .03, R = 34 + 62 * q / 100, P = (a, r) => `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`; return `M${P(a0, 34)}L${P(a0, R)}A${R} ${R} 0 0 1 ${P(a1, R)}L${P(a1, 34)}A34 34 0 0 0 ${P(a0, 34)}Z`; };
    const fav = past.filter(x => info(x).fav).reverse().slice(0, 6);
    return `<div class="head">${pageTitle('year')}<div><div class="seg"><button data-act="by" data-v="mood" aria-pressed="${mood}">Mood</button><button data-act="by" data-v="done" aria-pressed="${!mood}">Done</button></div><button class="round" data-act="year-go" data-n="-1" aria-label="Year before">${I.prev}</button><b class="yy">${y}</b><button class="round" data-act="year-go" data-n="1" aria-label="Year after">${I.next}</button></div></div>
      <section class="card wide"><div class="heat ${mood ? 'mood' : ''}"><div class="heat-in" style="--w:${weeks}">${Array.from({ length: 12 }, (_, m) => `<span style="grid-column:${Math.floor(daysBetween(start, `${y}-${pad(m + 1)}-01`) / 7) + 1}/span 4">${fmt(`${y}-${pad(m + 1)}-01`, { month: 'short' })}</span>`).join('')}${all.map((x, i) => { const pos = `grid-column:${Math.floor(i / 7) + 1};grid-row:${i % 7 + 2}`;
          return x.slice(0, 4) !== String(y) ? '' : x > now ? `<i style="${pos}"></i>` : `<button class="l${lv(x)}${x === now ? ' now' : ''}" style="${pos}" data-act="open-day" data-date="${x}" title="${fmt(x)}" aria-label="${fmt(x)}"></button>`; }).join('')}</div></div><p class="legend">${mood ? 'Rough' : 'Less'} ${[1, 2, 3, 4, 5].map(n => `<i class="${mood ? 'm' : 'l'}${n}"></i>`).join('')} ${mood ? 'Great' : 'More'}</p></section>
      <div class="four">${stat.map(([n, t]) => `<section class="card stat"><b>${n}</b><span>${t}</span></section>`).join('')}</div>
      <div class="two">${card('Balance of the last 30 days', '', `<div class="wheel"><svg viewBox="-100 -100 200 200" role="img" aria-label="${areas.map(a => `${a.n} ${a.p}%`).join(', ')}">${areas.map((a, i) => `<path d="${seg(i, 100)}" fill="${a.c}" opacity=".14"/><path d="${seg(i, a.p)}" fill="${a.c}"/>`).join('')}</svg><ul>${areas.map(a => `<li style="--c:${a.c}"><i></i>${a.n}<b>${a.any ? a.p + '%' : 'nothing yet'}</b></li>`).join('')}</ul></div>`)}
        ${card('Favourite days', '', fav.length ? `<ul class="coming">${fav.map(x => `<li><button data-act="open-day" data-date="${x}"><span class="when"><b>${+x.slice(8)}</b>${fmt(x, { month: 'short' })}</span><span>${esc(state.reviews[x]?.note?.slice(0, 90) || fmt(x, { weekday: 'long' }))}</span></button></li>`).join('')}</ul>` : '<p class="empty">Press the heart on a day you want to keep</p>')}</div>`;
  },

  // ---------- Lists ----------
  lists() {
    const lists = state.lists ?? [], ideas = ['Groceries', 'Books', 'Films', 'Wishes', 'Places', 'Packing'].filter(t => !lists.some(l => l.title === t));
    return `<div class="head">${pageTitle('lists')}<div class="chips">${ideas.map(t => `<button class="btn" data-act="list-add" data-title="${t}">${I.plus} ${t}</button>`).join('')}</div></div>
      <div class="lists">${card('Thoughts', 'sort them later', `${(state.inbox ?? []).map(n => `<div class="li"><button data-act="edit" data-kind="thought" data-id="${n.id}">${esc(n.text)}</button></div>`).join('')}${quick('thought', 'Catch a thought')}`, 'thoughts')}
      ${lists.map((l, i) => card(esc(l.title), `<button class="round" data-act="list-del" data-id="${l.id}" aria-label="Delete the list ${esc(l.title)}">${I.x}</button>`, `${[...l.items].sort((a, b) => !!a.done - !!b.done).map(x => `<div class="li" style="--c:${COLORS[(i * 3 + 1) % 8]}"><button data-act="li" data-id="${l.id}" data-sub="${x.id}" aria-pressed="${!!x.done}" class="${ui.just === x.id ? 'just' : ''}"><span class="mark">${I.check}</span>${esc(x.title)}</button><button class="del" data-act="li-del" data-id="${l.id}" data-sub="${x.id}" aria-label="Delete ${esc(x.title)}">${I.x}</button></div>`).join('')}${quick(l.id)}`)).join('')}
      <section class="card">${quick('new-list', 'Name a new list')}</section></div>`;
  },
};
const face = i => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9 10v.01M15 10v.01M8.500 ${[16.5, 16, 15.3, 14.4, 14][i]}Q12 ${[12.5, 14.3, 15.3, 17.4, 19.5][i]} 15.500 ${[16.5, 16, 15.3, 14.4, 14][i]}"/></svg>`;

// ---------- drawing the page ----------
function render() {
  const p = $('#page'), focus = document.activeElement, keep = [...p.querySelectorAll('.quick input')].map(e => [e.id, e.value]), sel = focus?.id && 'selectionStart' in focus ? focus.selectionStart : null, x = $('.heat')?.scrollLeft;
  p.className = 'p-' + ui.tab + (ui.enter ? ' enter' : ''); ui.enter = false; p.innerHTML = pages[ui.tab]();
  keep.forEach(([id, v]) => { const e = document.getElementById(id); if (e) e.value = v; });
  if (focus?.id) { const e = document.getElementById(focus.id); e?.focus({ preventScroll: true }); if (e && sel != null) try { e.setSelectionRange(sel, sel); } catch {} }
  const grown = [...p.querySelectorAll('[data-k]')]; p.offsetWidth; grown.forEach(e => { e.style.setProperty('--v', e.dataset.v); ui.was[e.dataset.k] = e.dataset.v; });
  if ($('.heat')) $('.heat').scrollLeft = x ?? $('.heat .now')?.offsetLeft - 200;
  ui.just = null;
  const link = k => `<a href="#${k}"${k === ui.tab ? ' aria-current="page"' : ''}>${I[k]}<span>${TABS[k]}</span></a>`, keys = Object.keys(TABS);
  $('#top').innerHTML = `<a class="logo" href="#today">Habby</a><nav aria-label="Pages">${keys.map(link).join('')}</nav><div class="tools"><button class="quickadd" data-act="add" data-kind="thought">${I.plus}<span>Quick add</span><kbd>N</kbd></button><button class="round" data-act="look" aria-label="Light or dark">${I.look}</button></div>`;
  $('#dock').innerHTML = keys.slice(0, 4).map(link).join('') + `<button data-act="menu"${keys.indexOf(ui.tab) > 3 ? ' aria-current="page"' : ''}>${I.more}<span>More</span></button>`;
}
function commit() {
  const before = ui.full; Store.save(state); render();
  const p = percent(items(todayISO())); ui.full = p === 100; if (ui.full && before === false) confetti();
}
function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = ['#3451b2', '#e0b64a', '#2f9c86', '#c4577f', '#8a63c9'];
  for (let i = 0; i < 70; i++) { const s = document.createElement('i'); s.className = 'bit'; s.style.cssText = `left:${Math.random() * 100}vw;background:${c[i % 5]}`; document.body.append(s);
    s.animate([{ transform: 'translateY(-30px)' }, { transform: `translate(${(Math.random() - .5) * 200}px, 105vh) rotate(${Math.random() * 900}deg)` }], { duration: 1800 + Math.random() * 1600, delay: Math.random() * 500, easing: 'cubic-bezier(.3,.3,.6,1)', fill: 'backwards' }).onfinish = () => s.remove(); }
}
function toast(text, undo) {
  const t = $('#toast'); t.innerHTML = `<span>${esc(text)}</span>${undo ? '<button>Undo</button>' : ''}`; t.className = 'show'; clearTimeout(toast.t); toast.t = setTimeout(() => t.className = '', 6000);
  if (undo) $('button', t).onclick = () => { undo(); t.className = ''; commit(); };
}
// Takes an item out of a list and offers to put it back where it was.
function drop(list, id, text) { const i = list.findIndex(x => x.id === id); if (i < 0) return; const [x] = list.splice(i, 1); toast(text, () => list.splice(i, 0, x)); }
const dayOf = d => state.days[d] ??= { tasks: [] };

// ---------- one sheet to add or change anything ----------
const KINDS = { thought: 'Thought', task: 'Task', event: 'Event', habit: 'Habit', goal: 'Goal' };
const opt = (list, v) => list.map(([k, n]) => `<option value="${k}"${k === (v ?? '') ? ' selected' : ''}>${n}</option>`).join('');
const lines = l => (l ?? []).map(x => x.title).join('\n');
function openSheet(kind, x = {}, date = ui.day, isNew = true) {
  const F = (label, html, cls = '') => `<label class="${cls}"><span>${label}</span>${html}</label>`, has = (...k) => k.includes(kind);
  const every = x.yearly ? 'yearly' : x.weekly ? 'weekly' : x.workdays ? 'workdays' : '';
  const s = $('#sheet'), typed = $('[name=title]', s)?.value;
  if (isNew && s.open) x = { ...x, title: typed };
  s.innerHTML = `<form method="dialog"><button type="button" class="close" data-act="close" aria-label="Close">${I.x}</button>
    ${isNew && kind !== 'words' ? `<div class="kinds">${Object.entries(KINDS).map(([k, n]) => `<button type="button" data-act="kind" data-kind="${k}" aria-pressed="${k === kind}">${n}</button>`).join('')}</div>` : `<h2>${kind === 'words' ? 'Words for the board' : KINDS[kind]}</h2>`}
    <input class="title" name="title" required maxlength="200" autocomplete="off" aria-label="Name" placeholder="${{ thought: 'Catch a thought, sort it later', task: 'What needs doing?', event: 'What is happening?', habit: 'What will you repeat?', goal: 'What do you want?', words: 'A few words' }[kind]}" value="${esc(x.title ?? x.text)}">
    <div class="fields">${has('task', 'event') || (kind === 'thought' && !isNew) ? F(kind === 'thought' ? 'Give it a day' : 'Day', `<input type="date" name="date" value="${kind === 'thought' ? '' : x.date ?? date}"${kind === 'thought' ? '' : ' required'}>`) : ''}
      ${has('task', 'event') ? F('Time', `<input type="time" name="time" value="${x.time || x.at || x.remind || ''}">`) : ''}
      ${kind === 'event' ? F('Repeats', `<select name="every">${opt([['', 'Once'], ['weekly', 'Every week'], ['workdays', 'Monday to Friday'], ['yearly', 'Every year']], every)}</select>`) : ''}
      ${kind === 'task' && isNew ? F('Repeats', `<select name="every">${opt([['', 'Once'], ['weekly', 'Every week'], ['workdays', 'Monday to Friday'], ['monthly', 'Every month']], '')}</select>`) : ''}
      ${has('task', 'event', 'habit', 'goal') ? F('Area of life', `<select name="area">${opt([['', 'None'], ...Object.entries(AREAS).map(([k, v]) => [k, v[0]])], x.area)}</select>`) : ''}
      ${kind === 'habit' ? F('Times a day', `<input type="number" name="count" min="1" max="12" value="${x.count ?? 1}">`) + `<fieldset><legend>Days</legend>${WD.map((w, i) => `<label class="pick"><input type="checkbox" name="wd" value="${i}"${!x.days?.length || x.days.includes(i) ? ' checked' : ''}><b>${w}</b></label>`).join('')}</fieldset>
        <fieldset><legend>Colour</legend>${[...new Set([...COLORS, ...(x.color ? [x.color] : [])])].map((c, i) => `<label class="pick sw" style="--c:${c}"><input type="radio" name="color" value="${c}"${c === (x.color ?? COLORS[state.habits.length % 8]) ? ' checked' : ''} aria-label="Colour ${i + 1}"><b></b></label>`).join('')}</fieldset>` : ''}
      ${kind === 'goal' ? F('By', `<input type="date" name="deadline" value="${x.deadline ?? ''}">`) + F('Why I want it', `<input name="why" maxlength="160" autocomplete="off" value="${esc(x.why)}">`, 'wide') : ''}
      ${has('task', 'goal') ? F('Steps, one on a line', `<textarea name="steps" rows="4">${esc(lines(kind === 'goal' ? x.steps : x.subtasks))}</textarea>`, 'wide') : ''}
      ${kind === 'goal' && !isNew ? `<label class="btn wide">${I.photo} ${x.photo ? 'Change the photo' : 'Add a photo'}<input type="file" accept="image/*" data-photo="${x.id}" hidden></label>` : ''}</div>
    <div class="foot">${isNew ? '' : '<button type="button" class="btn" data-act="delete">Delete</button>'}<button class="btn main">${isNew ? 'Add' : 'Save'}</button></div></form>`;
  s.ctx = { kind, x, date, isNew };
  if (!s.open) s.showModal();
  if (matchMedia('(pointer: fine)').matches || isNew) $('.title', s).focus();
}
// Lines of text back into steps; a line that did not change keeps its tick.
const toSteps = (text, old = []) => { const left = [...old]; return text.split('\n').map(t => t.trim()).filter(Boolean).map(title => { const i = left.findIndex(o => o.title === title); return i < 0 ? { id: uid(), title, done: false } : left.splice(i, 1)[0]; }); };
function saveSheet(form) {
  const f = new FormData(form), g = k => (f.get(k) ?? '').trim(), { kind, x, date, isNew } = $('#sheet').ctx, title = g('title');
  if (!title) return;
  const put = (o, v) => Object.entries(v).forEach(([k, val]) => val === '' || val === undefined ? delete o[k] : o[k] = val);
  if (kind === 'thought') {
    const day = g('date');
    if (day) { state.inbox = state.inbox.filter(n => n !== x); dayOf(day).tasks.push({ id: x.id.replace(/^u-/, '') + 'd', title, done: false, subtasks: x.subtasks ?? [] }); toast('Moved to ' + fmt(day)); }
    else if (isNew) { (state.inbox ??= []).unshift({ id: uid(), text: title, created: todayISO() }); toast('Caught. It waits in Lists and in the week planner.'); } else x.text = title;
  } else if (kind === 'words') (state.board ??= []).push({ id: uid(), text: title });
  else if (kind === 'task') {
    const day = g('date'), t = isNew ? { id: uid(), done: false } : x, every = g('every');
    t.title = title; t.subtasks = toSteps(g('steps'), t.subtasks); put(t, { at: g('time'), area: g('area') });
    if (!g('time')) delete t.remind;
    if (isNew && every) { const r = { id: uid(), title, from: day, every }; (state.repeats ??= []).push(r); t.id = r.id + '-' + day; t.rep = r.id; (dayOf(day).repeated ??= []).push(r.id); }
    if (!isNew && day !== date) dayOf(date).tasks = tasksOn(date).filter(o => o !== t);
    if (isNew || day !== date) dayOf(day).tasks.push(t);
  } else if (kind === 'event') {
    const e = isNew ? { id: uid() } : x, every = g('every');
    Object.assign(e, { title, date: g('date'), time: g('time'), yearly: every === 'yearly' }); put(e, { weekly: every === 'weekly' || '', workdays: every === 'workdays' || '', area: g('area') });
    if (isNew) state.events.push(e);
  } else if (kind === 'habit') {
    const h = isNew ? { id: uid(), created: todayISO() } : x, wd = f.getAll('wd').map(Number);
    h.title = title; h.color = f.get('color'); put(h, { area: g('area'), count: +g('count') > 1 ? Math.min(12, +g('count')) : '', days: wd.length && wd.length < 7 ? wd : '' });
    if (isNew) state.habits.push(h);
  } else {
    const o = isNew ? { id: uid(), created: todayISO(), done: false } : x;
    o.title = title; o.deadline = g('deadline'); o.steps = toSteps(g('steps'), o.steps); put(o, { why: g('why'), area: g('area') });
    if (isNew) state.goals.push(o);
  }
  commit();
}
function findItem(kind, id, date) {
  return { thought: () => state.inbox?.find(n => n.id === id), task: () => tasksOn(date).find(t => t.id === id), event: () => state.events.find(e => e.id === id), habit: () => state.habits.find(h => h.id === id), goal: () => state.goals.find(g => g.id === id) }[kind]();
}

// ---------- taps ----------
const acts = {
  add: b => openSheet(b.dataset.kind, {}, b.dataset.date ?? (ui.tab === 'today' ? ui.day : todayISO())),
  edit: b => { const x = findItem(b.dataset.kind, b.dataset.id, b.dataset.date); if (x) openSheet(b.dataset.kind, x, b.dataset.date, false); },
  kind: b => { const c = $('#sheet').ctx; openSheet(b.dataset.kind, c.x, c.date); },
  close: () => $('#sheet').close(),
  delete: () => {
    const { kind, x, date } = $('#sheet').ctx; $('#sheet').close();
    if (kind === 'event' && (x.weekly || x.workdays)) { (x.skip ??= []).push(date); toast(`Removed only on ${short(date)}`, () => x.skip = x.skip.filter(d => d !== date)); $('#toast').insertAdjacentHTML('beforeend', '<button data-act="del-all">Delete all of them</button>'); acts['del-all'] = () => { drop(state.events, x.id, 'Deleted'); commit(); }; }
    else drop({ thought: state.inbox, task: tasksOn(date), event: state.events, habit: state.habits, goal: state.goals }[kind], x.id, 'Deleted');
    commit();
  },
  tick: b => tick(b.dataset.date, b.dataset.key),
  sub: b => { const s = findItem('task', b.dataset.id, b.dataset.date).subtasks.find(x => x.id === b.dataset.sub); s.done = !s.done; commit(); },
  cup: b => { const h = findItem('habit', b.dataset.id), n = +b.dataset.n, d = b.dataset.date; if (d > todayISO()) return toast('You can tick it on the day'); setHabit(d, h.id, n === countOf(d, h) ? n - 1 : n); commit(); },
  'go-day': b => go(b.dataset.date), 'open-day': b => { go(b.dataset.date); if (ui.tab === 'planner') { ui.view = 'day'; render(); } else location.hash = 'today'; },
  'go-week': b => { const d = addDays(ui.day, 7 * b.dataset.n); go(d > todayISO() ? todayISO() : d); },
  move: b => { const n = +b.dataset.n, d = ui.day; go(!n ? todayISO() : ui.view === 'day' ? addDays(d, n) : ui.view === 'week' ? addDays(d, 7 * n) : iso(new Date(+d.slice(0, 4), +d.slice(5, 7) - 1 + n, 1))); },
  view: b => { ui.view = b.dataset.v; render(); },
  energy: b => { const i = (state.dayInfo ??= {})[b.dataset.date] ??= {}, n = +b.dataset.n; i.energy === n ? delete i.energy : i.energy = n; commit(); },
  page: b => { ui.page = b.dataset.id; render(); }, 'new-page': () => newPage(''), prompt: () => newPage(PROMPTS[Math.floor(Math.random() * PROMPTS.length)] + '\n\n'),
  'page-del': b => { drop(state.notes, b.dataset.id, 'Page deleted'); commit(); },
  look: () => { const r = document.documentElement.dataset; r.theme = r.theme === 'dark' ? 'light' : 'dark'; localStorage.setItem('habby-next-theme', r.theme); },
  menu: b => pop(b, `${Object.keys(TABS).slice(4).map(k => `<a href="#${k}">${I[k]}${TABS[k]}</a>`).join('')}<button data-act="look">${I.look}Light or dark</button>`),
  step: b => { const g = findItem('goal', b.dataset.id), s = g.steps.find(x => x.id === b.dataset.sub); s.done = !s.done; ui.just = s.id; commit(); },
  'goal-done': b => { const g = findItem('goal', b.dataset.id); g.done = !g.done; commit(); },
  'board-del': b => { drop(state.board, b.dataset.id, 'Taken off the board'); commit(); },
  li: b => { const s = state.lists.find(l => l.id === b.dataset.id).items.find(x => x.id === b.dataset.sub); s.done = !s.done; ui.just = s.id; commit(); },
  'li-del': b => { drop(state.lists.find(l => l.id === b.dataset.id).items, b.dataset.sub, 'Deleted'); commit(); },
  'list-del': b => { drop(state.lists, b.dataset.id, 'List deleted'); commit(); }, 'list-add': b => { (state.lists ??= []).push({ id: uid(), title: b.dataset.title, items: [] }); commit(); },
  'year-go': b => { ui.year += +b.dataset.n; render(); }, by: b => { ui.by = b.dataset.v; render(); },
  rate: b => { const r = state.reviews[b.dataset.date] ??= {}, n = +b.dataset.n; r.rating = Math.round(r.rating ?? 0) === n ? 0 : n; commit(); },
  fav: b => { const i = (state.dayInfo ??= {})[b.dataset.date] ??= {}; i.fav ? delete i.fav : i.fav = true; commit(); },
};
const go = d => { ui.day = d; ready(d); weekDays(d).forEach(ready); render(); };
const newPage = text => { const n = { id: uid(), text, created: todayISO() }; (state.notes ??= []).unshift(n); ui.page = n.id; commit(); const e = document.getElementById('page-' + n.id); e.focus(); e.setSelectionRange(text.length, text.length); };
// the small floating menu; it stays where it was when only its content changes
function pop(b, html) {
  const old = $('#pop'), box = old ?? document.body.appendChild(Object.assign(document.createElement('div'), { id: 'pop' }));
  box.innerHTML = html;
  if (b && !b.closest('#pop')) { const r = b.getBoundingClientRect(); box.style.cssText = `right:${Math.max(10, innerWidth - r.right)}px;` + (r.top > innerHeight / 2 ? `bottom:${innerHeight - r.top + 14}px` : `top:${r.bottom + 10}px`); }
}
document.addEventListener('click', e => {
  if (moved) { moved = false; e.preventDefault(); return; }
  const b = e.target.closest('[data-act]'); if (b) acts[b.dataset.act]?.(b);
  if (!b || b.dataset.act !== 'menu') $('#pop')?.remove();
  if (e.target === $('#sheet')) $('#sheet').close();
});
document.addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.note[tabindex]')) { e.preventDefault(); acts[e.target.dataset.act](e.target); }
  if ((e.key === 'n' || e.key === 'т') && !e.ctrlKey && !e.metaKey && !e.target.closest('input,textarea,select,dialog')) { e.preventDefault(); openSheet('thought', {}, todayISO()); }
});
document.addEventListener('submit', e => {
  const q = e.target.dataset.quick;
  if (!q) return saveSheet(e.target);
  e.preventDefault(); const title = e.target.t.value.trim(); if (!title) return; e.target.t.value = '';
  if (q === 'task') dayOf(ui.day).tasks.push({ id: uid(), title, done: false, subtasks: [] });
  else if (q === 'habit') state.habits.push({ id: uid(), title, color: COLORS[state.habits.length % 8], created: todayISO() });
  else if (q.startsWith('step-')) (findItem('goal', q.slice(5)).steps ??= []).push({ id: uid(), title, done: false });
  else if (q === 'thought') (state.inbox ??= []).unshift({ id: uid(), text: title, created: todayISO() });
  else if (q === 'new-list') (state.lists ??= []).push({ id: uid(), title, items: [] });
  else state.lists.find(l => l.id === q).items.push({ id: uid(), title });
  commit();
});
document.addEventListener('input', e => {
  const t = e.target, { note, intent, focus, page } = t.dataset;
  if (note) (state.reviews[note] ??= {}).note = t.value; else if (intent) ((state.dayInfo ??= {})[intent] ??= {}).intent = t.value; else if (focus) (state.focus ??= {})[focus] = t.value;
  else if (page) { state.notes.find(n => n.id === page).text = t.value; $('.journal [aria-pressed="true"] b').textContent = t.value.trim().split('\n')[0] || 'Empty page'; } else return;
  Store.save(state);
});
document.addEventListener('change', async e => {
  const { ready: day, month } = e.target.dataset;
  if (day) { (state.reviews[day] ??= {}).ready = e.target.checked; return Store.save(state); }
  if (month) { const s = findItem('goal', month).steps.find(x => x.id === e.target.dataset.sub); if (e.target.value) s.month = +e.target.value; else delete s.month; return commit(); }
  const to = e.target.dataset.photo, file = e.target.files?.[0]; if (!to || !file) return;
  try {
    const img = await createImageBitmap(file), k = Math.min(1, 900 / Math.max(img.width, img.height)), c = Object.assign(document.createElement('canvas'), { width: img.width * k, height: img.height * k });
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); const photo = c.toDataURL('image/jpeg', .78);
    if (to === 'board') (state.board ??= []).push({ id: uid(), photo }); else findItem('goal', to).photo = photo;
    $('#sheet').close(); commit();
  } catch { toast('This photo could not be opened'); }
});

// ---------- drag: mouse right away, finger after a short hold ----------
let drag = null, moved = false;
document.addEventListener('pointerdown', e => {
  moved = false; const src = e.target.closest('[data-drag]'); if (!src || e.button) return;
  drag = { src, x: e.clientX, y: e.clientY, on: false, touch: e.pointerType !== 'mouse' };
  if (drag.touch) drag.wait = setTimeout(() => { if (drag) { drag.ok = true; navigator.vibrate?.(12); lift(e); } }, 320);
});
function lift(e) {
  const r = drag.src.getBoundingClientRect(); drag.on = moved = true; drag.dx = drag.x - r.left; drag.dy = drag.y - r.top;
  drag.ghost = drag.src.cloneNode(true); drag.ghost.classList.add('ghost'); drag.ghost.style.width = r.width + 'px'; document.body.append(drag.ghost); drag.src.classList.add('lifted'); place(e);
}
function place(e) {
  drag.ghost.style.translate = `${e.clientX - drag.dx}px ${e.clientY - drag.dy}px`;
  const zone = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-drop]');
  if (zone !== drag.zone) { drag.zone?.classList.remove('over'); zone?.classList.add('over'); drag.zone = zone; }
}
document.addEventListener('pointermove', e => {
  if (!drag) return;
  if (!drag.on && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 7) { if (drag.touch) { clearTimeout(drag.wait); drag = null; return; } lift(e); }
  if (drag.on) place(e);
});
document.addEventListener('touchmove', e => { if (drag?.on) e.preventDefault(); }, { passive: false });
function endDrag(e) {
  if (!drag) return; clearTimeout(drag.wait); const { on, src, zone, ghost } = drag; drag = null; if (!on) return;
  ghost.remove(); src.classList.remove('lifted'); zone?.classList.remove('over'); setTimeout(() => moved = false, 50);
  if (e.type === 'pointerup' && zone) dropOn(src.dataset.drag, src.dataset.from, zone.dataset);
}
document.addEventListener('pointerup', endDrag); document.addEventListener('pointercancel', endDrag);
function dropOn(key, from, z) {
  const id = key.slice(1), kind = key[0];
  if (z.drop === 'hour' || z.drop === 'notime') { const t = kind === 't' && findItem('task', id, from); if (!t) return; delete t.remind; if (z.hour) t.at = z.hour; else delete t.at; }
  else if (kind === 'i') { const n = findItem('thought', id); if (z.drop !== 'day') return; state.inbox = state.inbox.filter(o => o !== n); dayOf(z.date).tasks.push({ id: id.replace(/^u-/, '') + 'd', title: n.text, done: false, subtasks: n.subtasks ?? [] }); }
  else if (kind === 't') { const t = findItem('task', id, from); if (z.date === from) return; dayOf(from).tasks = tasksOn(from).filter(o => o !== t);
    if (z.drop === 'day') dayOf(z.date).tasks.push(t); else (state.inbox ??= []).unshift({ id: t.id, text: t.title, created: todayISO(), ...(t.subtasks?.length ? { subtasks: t.subtasks } : {}) }); }
  commit();
}

// ---------- start ----------
const ready = d => { if (d >= todayISO()) fillRepeats(d); };
function route() { const t = location.hash.slice(1); $('#pop')?.remove(); ui.tab = t in TABS ? t : 'today'; document.title = `Habby, ${TABS[ui.tab]}`; ui.was = {}; ui.enter = true; render(); scrollTo(0, 0); const now = $('.col.now'); if (now) now.parentNode.scrollLeft = now.offsetLeft - 12; }
addEventListener('hashchange', route);
let today = todayISO();
// a page left open moves on to the new day and keeps its "now" lines right, unless someone is writing
setInterval(() => { const roll = today !== todayISO(); if (roll) { if (ui.day === today) ui.day = todayISO(); today = todayISO(); ready(today); } if (!drag && (roll || !document.activeElement?.matches('textarea,input,select'))) render(); }, 60000);
weekDays(today).forEach(ready); ready(addDays(today, 1));
if (sweepToInbox()) Store.save(state);
ui.full = percent(items(today)) === 100;
route();
