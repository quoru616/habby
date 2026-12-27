// The pages. All data goes through Store, in the same shape as ../app.js, plus a few optional fields:
// area (study | body | home | self) on tasks, habits, events, goals; part (morning | day | evening) on tasks and habits;
// habit.count + habitLog[day].count[id] for "8 glasses"; goal.steps, goal.why; board, lists.
const $ = (s, r = document) => r.querySelector(s);
const AREAS = { study: ['Study', '#3f63e0'], body: ['Body', '#e0405a'], home: ['Home', '#1f9d78'], self: ['Myself', '#9a55d8'] };
const COLORS = ['#ea3f52', '#4468f0', '#ffc21f', '#8b52e0', '#f277ab', '#19a07c', '#25a5d8', '#c2348f'];
const PARTS = [['', 'Any time'], ['morning', 'Morning'], ['day', 'Afternoon'], ['evening', 'Evening']];
const I = Object.fromEntries(Object.entries({
  today: '<circle cx="12" cy="9" r="3"/><path d="M12 6c0-5 6-3 3 1 5-1 4 5 0 4 2 4-4 5-3 1-3 3-6-2-2-3-4-2 0-7 2-3zM12 13v8M12 18c2-3 5-3 5-3"/>',
  week: '<path d="M4 5v14M9.3 5v14M14.7 5v14M20 5v14"/>', habits: '<path d="M4 8c0-3 7-3 8 0 1-3 8-3 8 0 0 6-8 11-8 11S4 14 4 8z"/>',
  goals: '<path d="M2 20L9 7l4 7 2-3 7 9zM9 7V3l4 1.5L9 6"/>', lists: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
  year: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', prev: '<path d="M15 18l-6-6 6-6"/>', next: '<path d="M9 18l6-6-6-6"/>', heart: '<path d="M12 20s-8-4.6-8-10.4C4 5 10 4 12 8c2-4 8-3 8 1.600C20 15.400 12 20 12 20z"/>',
  star: '<path d="M12 3l2.700 5.900 6.300.7-4.700 4.300 1.300 6.300L12 17l-5.600 3.200 1.300-6.300L3 9.600l6.300-.7z"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', photo: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 17l5-5 4 4 3-3 4 4"/>',
}).map(([k, v]) => [k, `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${v}</svg>`]));
const TABS = { today: 'Today', week: 'Week', habits: 'Habits', goals: 'Goals', lists: 'Lists', year: 'Year' };
const ui = { tab: 'today', day: todayISO(), week: todayISO(), month: false, area: null, pick: reviewISO(), by: 'stars' };

// ---------- what a day holds ----------
const partOf = t => t < '12:00' ? 'morning' : t < '17:00' ? 'day' : 'evening';
const colorOf = x => AREAS[x.area]?.[1] ?? x.color ?? '#7d86a8';
const tasksOn = d => state.days[d]?.tasks ?? [];
const goalOf = h => h.count > 1 ? h.count : 1;
const countOf = (d, h) => habitDone(d, h.id) ? goalOf(h) : Math.min(state.habitLog[d]?.count?.[h.id] ?? 0, goalOf(h) - 1);
function items(d) {
  return [
    ...habitsOn(d).map(h => ({ kind: 'habit', key: 'h' + h.id, id: h.id, title: h.title, part: h.part ?? '', area: h.area, color: h.color, n: countOf(d, h), of: goalOf(h), x: h })),
    ...eventsOn(d).filter(e => !e.yearly).map(e => ({ kind: 'event', key: 'e' + e.id, id: e.id, title: e.title, time: e.time, part: e.time ? partOf(e.time) : '', area: e.area, n: +evDone(d, e.id), of: 1, x: e })),
    ...tasksOn(d).map(t => ({ kind: 'task', key: 't' + t.id, id: t.id, title: t.title, time: t.at || t.remind, part: t.at || t.remind ? partOf(t.at || t.remind) : t.part ?? '', area: t.area, n: +t.done, of: 1, x: t })),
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
  if (it.kind === 'habit') setHabit(d, it.id, it.n >= it.of ? 0 : it.n + 1);
  else if (it.kind === 'task') it.x.done = !it.x.done;
  else evLog(d, it.id).done = !it.n;
  commit();
}

// ---------- Today ----------
const mondayOf = d => addDays(d, -dow(d));
const weekDays = d => Array.from({ length: 7 }, (_, i) => addDays(mondayOf(d), i));
const mark = it => it.kind === 'habit' && it.of > 1 ? `<span class="mark part" style="--p:${it.n / it.of}"><b>${it.n}</b></span>` : `<span class="mark ${it.kind}">${I.check}</span>`;
function row(it, d, drag = true) {
  const subs = it.kind === 'task' ? it.x.subtasks ?? [] : [];
  return `<div class="row${it.n >= it.of ? ' done' : ''}${ui.area && it.area !== ui.area ? ' dim' : ''}" style="--c:${colorOf(it)}"${drag && it.kind !== 'event' ? ` data-drag="${it.key}" data-from="${d}"` : ''}>
    <button class="tick" data-act="tick" data-key="${it.key}" data-date="${d}" aria-pressed="${it.n >= it.of}">${mark(it)}<span class="t">${it.time ? `<time>${it.time}</time>` : ''}${esc(it.title)}${it.of > 1 ? `<small>${it.n} of ${it.of}</small>` : ''}</span></button>
    <button class="more" data-act="edit" data-kind="${it.kind}" data-id="${it.id}" data-date="${d}" aria-label="Edit ${esc(it.title)}">···</button>
    ${subs.length ? `<div class="subs">${subs.map(s => `<button data-act="sub" data-id="${it.id}" data-sub="${s.id}" data-date="${d}" aria-pressed="${s.done}">${esc(s.title)}</button>`).join('')}</div>` : ''}</div>`;
}
const pages = {
  today() {
    const d = ui.day, list = items(d), hol = shownOn(d).filter(e => e.holiday || e.yearly);
    return `<nav class="days" aria-label="Days of the week"><button data-act="go-day" data-date="${addDays(d, -7)}" aria-label="Week before">${I.prev}</button>${weekDays(d).map(x => {
        const p = x > todayISO() ? 0 : percent(items(x));
        return `<button class="jar${x === d ? ' sel' : ''}${x === todayISO() ? ' now' : ''}" data-act="go-day" data-date="${x}" style="--p:${p}%" aria-label="${fmt(x)}, ${p}% done"><i></i><span>${fmt(x, { weekday: 'short' })}</span><b>${+x.slice(8)}</b></button>`; }).join('')}<button data-act="go-day" data-date="${addDays(d, 7)}" aria-label="Week after">${I.next}</button></nav>
      ${hol.length ? `<p class="banner">${hol.map(e => esc(e.title)).join(', ')}</p>` : ''}
      <div class="parts">${PARTS.map(([k, name]) => { const mine = list.filter(x => x.part === k).sort((a, b) => (a.time || '99').localeCompare(b.time || '99'));
        return `<section class="sheet part-${k || 'any'}" data-drop="part" data-part="${k}"><h2>${name}${mine.length ? `<span>${percent(mine)}%</span>` : ''}</h2>${mine.map(x => row(x, d)).join('') || '<p class="empty">Drop something here</p>'}
          <button class="add" data-act="add" data-kind="task" data-date="${d}" data-part="${k}">${I.plus} Add</button></section>`; }).join('')}</div>
      <div class="areas">${Object.entries(AREAS).map(([k, [name, c]]) => { const mine = list.filter(x => x.area === k), p = percent(mine);
        return `<button class="area" data-act="area" data-area="${k}" aria-pressed="${ui.area === k}" style="--c:${c};--p:${p}%"><i></i><span>${name}</span><b>${mine.length ? p + '%' : 'free'}</b></button>`; }).join('')}</div>`;
  },

  // ---------- Week and month ----------
  week() {
    const now = todayISO(), title = ui.month ? fmt(ui.week, { month: 'long', year: 'numeric' }) : `${short(mondayOf(ui.week))} to ${short(addDays(mondayOf(ui.week), 6))}`;
    const head = `<div class="bar"><button data-act="week-go" data-n="-1" aria-label="Before">${I.prev}</button><h2>${title}</h2><button data-act="week-go" data-n="1" aria-label="After">${I.next}</button>
      <div class="seg"><button data-act="month" data-v="" aria-pressed="${!ui.month}">Week</button><button data-act="month" data-v="1" aria-pressed="${ui.month}">Month</button></div></div>`;
    const ev = (e, d) => `<button class="ev" data-act="${e.holiday ? 'none' : 'edit'}" data-kind="event" data-id="${e.id}" data-date="${d}" style="--c:${e.holiday || e.yearly ? '#e0405a' : colorOf(e)}">${e.time ? `<time>${e.time}</time>` : ''}${esc(e.title)}</button>`;
    if (ui.month) {
      const first = ui.week.slice(0, 7) + '-01', start = mondayOf(first), weeks = Math.ceil((dow(first) + new Date(+first.slice(0, 4), +first.slice(5, 7), 0).getDate()) / 7);
      return head + `<div class="month">${WD.map(w => `<b>${w}</b>`).join('')}${Array.from({ length: weeks * 7 }, (_, i) => addDays(start, i)).map(d => { const n = tasksOn(d).filter(t => !t.done).length;
        return `<div class="cell${d === now ? ' now' : ''}${d.slice(0, 7) !== first.slice(0, 7) ? ' out' : ''}" data-drop="day" data-date="${d}"><button class="num" data-act="open-day" data-date="${d}" aria-label="${fmt(d)}">${+d.slice(8)}</button>${shownOn(d).map(e => ev(e, d)).join('')}${n ? `<small>${n} to do</small>` : ''}</div>`; }).join('')}</div>`;
    }
    const loose = state.inbox ?? [];
    return head + `<div class="week">${weekDays(ui.week).map(d => { const list = items(d).filter(x => x.kind === 'task');
        return `<section class="col${d === now ? ' now' : ''}" data-drop="day" data-date="${d}"><h3><button data-act="open-day" data-date="${d}">${fmt(d, { weekday: 'short' })} <b>${+d.slice(8)}</b></button></h3>${shownOn(d).map(e => ev(e, d)).join('')}${list.map(x => row(x, d)).join('')}
          <button class="add" data-act="add" data-kind="task" data-date="${d}">${I.plus}</button></section>`; }).join('')}</div>
      <section class="tray" data-drop="inbox"><h2>No day yet</h2><p>Drag a thought onto a day, or a task back here.</p><div>${loose.map(n => `<span class="note" data-drag="i${n.id}" tabindex="0" data-act="edit" data-kind="thought" data-id="${n.id}">${esc(n.text)}</span>`).join('')}<button class="note new" data-act="add" data-kind="thought">${I.plus} Thought</button></div></section>`;
  },

  // ---------- Habits ----------
  habits() {
    const now = todayISO(), from = addDays(now, -29);
    return `<div class="tiles">${state.habits.map((h, i) => { const n = countOf(now, h), of = goalOf(h), c = habitCount(h, from), on = habitOn(h, now);
      return `<section class="tile" style="--c:${h.color}">${Scene.flower(h.flower ?? i, h.color, n / of)}
        <div class="tile-in"><h2>${esc(h.title)}</h2><p>${AREAS[h.area]?.[0] ?? 'No area'}, ${daysLabel(h)}</p>
        <div class="run"><b>${run(h)}</b><span>${run(h) === 1 ? 'day' : 'days'} in a row<br>${c.done} of ${c.plan} in the last 30</span></div>
        ${of > 1 ? `<div class="cups" aria-label="${n} of ${of}">${Array.from({ length: of }, (_, k) => `<button data-act="cup" data-id="${h.id}" data-n="${k + 1}" aria-label="${k + 1}" class="${k < n ? 'full' : ''}"></button>`).join('')}</div>`
          : on ? `<button class="big" data-act="tick" data-key="h${h.id}" data-date="${now}" aria-pressed="${n >= of}">${n >= of ? 'Done today' : 'Mark as done'}</button>` : '<p class="off">A day off today</p>'}
        <div class="dots">${Array.from({ length: 7 }, (_, k) => addDays(now, k - 6)).map(d => `<button data-act="tick" data-key="h${h.id}" data-date="${d}" aria-pressed="${habitDone(d, h.id)}"${habitOn(h, d) ? '' : ' disabled'} aria-label="${fmt(d)}">${fmt(d, { weekday: 'narrow' })}</button>`).join('')}</div></div>
        <button class="more" data-act="edit" data-kind="habit" data-id="${h.id}" aria-label="Edit ${esc(h.title)}">···</button></section>`; }).join('')}
      <button class="tile new" data-act="add" data-kind="habit">${I.plus}<span>Plant a habit</span></button></div>`;
  },

  // ---------- Goals: each one is a climb ----------
  goals() {
    return `<div class="climbs">${[...state.goals].sort((a, b) => a.done - b.done).map(g => {
      const s = g.steps ?? [], done = g.done ? s.length : s.filter(x => x.done).length, p = g.done ? 1 : s.length ? done / s.length : 0, left = g.deadline ? daysBetween(todayISO(), g.deadline) : null;
      return `<section class="climb${g.done ? ' won' : ''}" style="--c:${colorOf(g)}">${mountain(g, s, p)}
        <div class="climb-in"><button class="more" data-act="edit" data-kind="goal" data-id="${g.id}" aria-label="Edit ${esc(g.title)}">···</button><h2>${esc(g.title)}</h2>
        ${g.why ? `<p class="why">${esc(g.why)}</p>` : ''}<p class="meta"><b>${Math.round(p * 100)}%</b> ${g.done ? 'Summit reached' : left == null ? 'no deadline' : left < 0 ? `${-left} days late` : `${left} days left, by ${short(g.deadline)}`}</p>
        <ol>${s.map(x => `<li><button data-act="step" data-id="${g.id}" data-sub="${x.id}" aria-pressed="${x.done}"><span class="mark">${I.check}</span>${esc(x.title)}</button></li>`).join('')}</ol>
        <button class="add" data-act="edit" data-kind="goal" data-id="${g.id}">${I.plus} Add a step</button>
        ${!s.length || p === 1 || g.done ? `<button class="big" data-act="goal-done" data-id="${g.id}">${g.done ? 'Climb again' : 'I am at the top'}</button>` : ''}</div></section>`; }).join('')}
      <button class="climb new" data-act="add" data-kind="goal">${I.plus}<span>Choose a new mountain</span></button></div>
      <h2 class="big-h">Vision board</h2><div class="board">${(state.board ?? []).map((b, i) => `<figure style="--r:${((Scene.rnd(i + 3) - .5) * 7).toFixed(1)}deg;--c:${COLORS[(i * 3 + 1) % 8]}">${b.photo ? `<img src="${b.photo}" alt="">` : `<figcaption>${esc(b.text)}</figcaption>`}<button data-act="board-del" data-id="${b.id}" aria-label="Remove">${I.x}</button></figure>`).join('')}
        <div class="board-new"><label class="btn">${I.photo} Photo<input type="file" accept="image/*" data-photo="board" hidden></label><button class="btn" data-act="add" data-kind="words">${I.plus} Words</button></div></div>`;
  },

  // ---------- Lists ----------
  lists() {
    const lists = state.lists ?? [], ideas = ['Groceries', 'Books', 'Films', 'Wishes', 'Places'].filter(t => !lists.some(l => l.title === t));
    return `<div class="lists"><section class="list thoughts"><h2>Thoughts</h2>${(state.inbox ?? []).map(n => `<button class="line" data-act="edit" data-kind="thought" data-id="${n.id}">${esc(n.text)}</button>`).join('') || '<p class="empty">Nothing waits here.</p>'}${quick('thought')}</section>
      ${(state.notes ?? []).length ? `<section class="list"><h2>Notes</h2>${state.notes.map(n => `<p class="line">${esc(n.text)}</p>`).join('')}</section>` : ''}
      ${lists.map((l, i) => { const shelf = /book|film|movie|read/i.test(l.title), done = l.items.filter(x => x.done);
        return `<section class="list" style="--c:${COLORS[(i * 3) % 8]}"><h2>${esc(l.title)}<button data-act="list-del" data-id="${l.id}" aria-label="Delete the list ${esc(l.title)}">${I.x}</button></h2>
          ${l.items.filter(x => !shelf || !x.done).map(x => `<div class="line"><button class="li" data-act="li" data-id="${l.id}" data-sub="${x.id}" aria-pressed="${!!x.done}"><span class="mark">${I.check}</span>${esc(x.title)}</button><button class="del" data-act="li-del" data-id="${l.id}" data-sub="${x.id}" aria-label="Delete ${esc(x.title)}">${I.x}</button></div>`).join('')}${quick(l.id)}
          ${shelf ? `<div class="shelf" aria-label="Finished">${done.map((x, k) => `<button data-act="li" data-id="${l.id}" data-sub="${x.id}" title="${esc(x.title)}" style="--c:${COLORS[(k * 3 + i) % 8]};--h:${98 + Scene.rnd(k + 1) * 34}px;--r:${k && k === done.length - 1 ? -7 : 0}deg"><span>${esc(x.title)}</span></button>`).join('') || '<p>Finished ones will stand here</p>'}</div>` : ''}</section>`; }).join('')}
      <section class="list start"><h2>New list</h2><div class="chips">${ideas.map(t => `<button class="btn" data-act="list-add" data-title="${t}">${t}</button>`).join('')}</div>${quick('new-list')}</section></div>`;
  },

  // ---------- Year ----------
  year() {
    const y = +ui.pick.slice(0, 4), now = todayISO(), r = state.reviews[ui.pick] ?? {}, first = Object.keys({ ...state.habitLog, ...state.reviews }).sort()[0] ?? now;
    const val = d => ui.by === 'stars' ? Math.round(state.reviews[d]?.rating ?? 0) : d < first ? 0 : Math.ceil(percent(items(d)) / 20);
    const done = items(ui.pick).filter(x => x.n >= x.of), month = Array.from({ length: +ui.pick.slice(8) }, (_, i) => ui.pick.slice(0, 8) + pad(i + 1)).filter(d => d >= first && d <= now).flatMap(items);
    return `<div class="year"><section class="sheet px"><div class="bar"><button data-act="year-go" data-n="-1" aria-label="Year before">${I.prev}</button><h2>${y}</h2><button data-act="year-go" data-n="1" aria-label="Year after"${y >= +now.slice(0, 4) ? ' disabled' : ''}>${I.next}</button>
        <div class="seg"><button data-act="by" data-v="stars" aria-pressed="${ui.by === 'stars'}">How it felt</button><button data-act="by" data-v="done" aria-pressed="${ui.by === 'done'}">How much got done</button></div></div>
        <div class="pixels">${Array.from({ length: 12 }, (_, m) => `<span>${fmt(`${y}-${pad(m + 1)}-01`, { month: 'short' })}</span>${Array.from({ length: 31 }, (_, i) => { const d = `${y}-${pad(m + 1)}-${pad(i + 1)}`; if (i >= new Date(y, m + 1, 0).getDate()) return '<i class="none"></i>';
          return d > now ? '<i></i>' : `<button class="v${val(d)}${d === ui.pick ? ' sel' : ''}" data-act="pick" data-date="${d}" aria-label="${fmt(d)}"></button>`; }).join('')}`).join('')}</div>
        <p class="legend">${ui.by === 'stars' ? 'Hard day' : 'Little'} ${[1, 2, 3, 4, 5].map(v => `<i class="v${v}"></i>`).join('')} ${ui.by === 'stars' ? 'Great day' : 'Everything'}</p></section>
      <section class="sheet diary"><h2>${fmt(ui.pick)}<button class="fav" data-act="fav" aria-pressed="${!!state.dayInfo?.[ui.pick]?.fav}" aria-label="Favourite day">${I.heart}</button></h2>
        <div class="stars" role="group" aria-label="How did the day feel?">${[1, 2, 3, 4, 5].map(n => `<button data-act="rate" data-n="${n}" aria-pressed="${(r.rating ?? 0) >= n - .5}" aria-label="${n} of 5">${I.star}</button>`).join('')}</div>
        <textarea id="note" placeholder="What mattered today?">${esc(r.note)}</textarea>
        <label class="ask"><input type="checkbox" data-ready ${r.ready ? 'checked' : ''}><span class="mark">${I.check}</span>Claude, look at my day</label>
        ${r.claude ? `<blockquote>${esc(r.claude)}</blockquote>` : ''}
        <h3>Done that day</h3><p class="did">${done.map(x => `<span style="--c:${colorOf(x)}">${esc(x.title)}</span>`).join('') || 'Nothing ticked.'}</p></section>
      <section class="sheet balance"><h2>${fmt(ui.pick, { month: 'long' })} by area</h2>${Object.entries(AREAS).map(([k, [name, c]]) => { const l = month.filter(x => x.area === k), p = percent(l); return `<div style="--c:${c};--p:${p}%"><span>${name}</span><i><b></b></i><em>${l.length ? p + '%' : 'nothing yet'}</em></div>`; }).join('')}</section></div>`;
  },
};
const quick = to => `<form class="quick" data-quick="${to}"><input id="q-${to}" name="t" autocomplete="off" placeholder="${to === 'new-list' ? 'Or name your own' : 'Add'}" aria-label="Add"><button aria-label="Add">${I.plus}</button></form>`;

// The trail swings from side to side and gets narrower towards the top.
function mountain(g, steps, p) {
  const at = t => [220 + Math.sin(t * 11 + .6) * (1 - t) * 118, 268 - t * 206], path = end => Array.from({ length: 81 }, (_, i) => at(i / 80 * end).map(v => v.toFixed(1)).join(' ')).join('L');
  const n = steps.length, [cx, cy] = at(p), sorted = [...steps].sort((a, b) => b.done - a.done);
  return `<svg class="mount" viewBox="0 0 440 300" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${g.photo ? `<image href="${g.photo}" width="440" height="300" preserveAspectRatio="xMidYMid slice"/>` : `<rect width="440" height="300" class="m-sky"/><circle cx="352" cy="66" r="26" class="m-sun"/><path d="M0 220L70 128L128 190L190 120L270 230L330 150L390 210L440 160V300H0Z" class="m-back"/>`}
    <path d="M36 300C92 236 118 214 150 160C170 126 196 74 220 56C244 74 262 118 292 158C326 206 352 236 408 300Z" class="m-hill"/><path d="M220 56C202 70 186 100 172 126C188 118 194 134 206 124C216 116 224 138 236 126C246 116 254 130 268 122C254 96 240 72 220 56Z" class="m-snow"/>
    <path d="M${path(1)}" class="m-trail"/>${p ? `<path d="M${path(p)}" class="m-done"/>` : ''}
    ${sorted.map((s, i) => { const [x, y] = at((i + 1) / n); return i === n - 1 ? '' : `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6" class="m-step${s.done ? ' on' : ''}"/>`; }).join('')}
    <g transform="translate(220 62)" class="m-flag"><path d="M0 0V-44" /><path d="M1 -44C14 -50 20 -38 34 -43V-24C20 -19 14 -31 1 -25Z" class="cloth"/></g>
    <g class="m-me" transform="translate(${cx.toFixed(1)} ${cy.toFixed(1)})"><circle r="11"/><circle r="4"/></g></svg>`;
}

// ---------- drawing the page ----------
function render() {
  const d = ui.day, now = todayISO(), list = items(d), fl = list.filter(x => x.kind === 'habit'), st = list.filter(x => x.kind !== 'habit').slice(0, 11);
  const open = fl.filter(x => x.n >= x.of).length, name = state.profile?.name ?? 'L', part = { morning: 'Good morning', day: 'Good afternoon', evening: 'Good evening', night: 'Good evening' }[Scene.time()];
  const LEAD = { week: 'Drag things between the days.', habits: 'Every tick opens the flower.', goals: 'One step at a time, up to the flag.', lists: 'Everything that is not for today.', year: 'One square is one day.' };
  Scene.paint({ tab: ui.tab, key: ui.tab === 'today' ? d + Scene.time() : ui.tab, title: ui.tab !== 'today' ? TABS[ui.tab] : d === now ? `${part}, ${esc(name)}` : fmt(d), quote: QUOTES[daysBetween(d.slice(0, 4) + '-01-01', d) % QUOTES.length],
    line: ui.tab !== 'today' ? LEAD[ui.tab] : [fl.length && `${open} of ${fl.length} flowers open`, st.length && `${st.filter(x => x.n).length} of ${st.length} stones on the pile`].filter(Boolean).join(', ') || 'A free day', pct: percent(list),
    flowers: fl.map(x => ({ id: x.id, title: x.title, i: x.x.flower ?? state.habits.indexOf(x.x), color: x.color, o: x.n / x.of, locked: d > now })), stones: st.map(x => ({ key: x.key, title: x.title, done: x.n > 0, color: colorOf(x) })) });
  // a half-written note or "Add" line survives a redraw
  const keep = [...$('#page').querySelectorAll('input[id],textarea[id]')].map(e => [e.id, e.value]), focus = document.activeElement?.id;
  $('#page').className = 'p-' + ui.tab; $('#page').innerHTML = pages[ui.tab]();
  if (ui.keep !== false) keep.forEach(([id, v]) => { const e = document.getElementById(id); if (e && id !== 'note' && !e.value) e.value = v; });
  ui.keep = true; if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
  $('#dock').innerHTML = Object.entries(TABS).map(([k, n]) => `<a href="#${k}"${k === ui.tab ? ' aria-current="page"' : ''}>${I[k]}<span>${n}</span></a>`).join('') + `<button data-act="add" data-kind="thought" aria-label="Add anything (N)" title="Add anything (N)">${I.plus}</button>`;
}
function commit() { Store.save(state); render(); }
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
    <input class="title" name="title" required maxlength="200" autocomplete="off" aria-label="Name" placeholder="${{ thought: 'Catch a thought, sort it later', task: 'What needs doing?', event: 'What is happening?', habit: 'What will you repeat?', goal: 'Which mountain?', words: 'A few words' }[kind]}" value="${esc(x.title ?? x.text)}">
    <div class="fields">${has('task', 'event') || (kind === 'thought' && !isNew) ? F(kind === 'thought' ? 'Give it a day' : 'Day', `<input type="date" name="date" value="${kind === 'thought' ? '' : x.date ?? date}"${kind === 'thought' ? '' : ' required'}>`) : ''}
      ${has('task', 'event') ? F('Time', `<input type="time" name="time" value="${x.time || x.at || x.remind || ''}">`) : ''}
      ${has('task', 'habit') ? F('Part of the day', `<select name="part">${opt(PARTS, x.part)}</select>`) : ''}
      ${kind === 'event' ? F('Repeats', `<select name="every">${opt([['', 'Once'], ['weekly', 'Every week'], ['workdays', 'Monday to Friday'], ['yearly', 'Every year']], every)}</select>`) : ''}
      ${kind === 'task' && isNew ? F('Repeats', `<select name="every">${opt([['', 'Once'], ['weekly', 'Every week'], ['workdays', 'Monday to Friday'], ['monthly', 'Every month']], '')}</select>`) : ''}
      ${has('task', 'event', 'habit', 'goal') ? F('Area of life', `<select name="area">${opt([['', 'None'], ...Object.entries(AREAS).map(([k, v]) => [k, v[0]])], x.area)}</select>`) : ''}
      ${kind === 'habit' ? F('Times a day', `<input type="number" name="count" min="1" max="12" value="${x.count ?? 1}">`) + `<fieldset><legend>Days</legend>${WD.map((w, i) => `<label class="pick"><input type="checkbox" name="wd" value="${i}"${!x.days?.length || x.days.includes(i) ? ' checked' : ''}><b>${w}</b></label>`).join('')}</fieldset>
        <fieldset><legend>Colour</legend>${[...new Set([...COLORS, ...(x.color ? [x.color] : [])])].map((c, i) => `<label class="pick sw" style="--c:${c}"><input type="radio" name="color" value="${c}"${c === (x.color ?? COLORS[state.habits.length % 8]) ? ' checked' : ''} aria-label="Colour ${i + 1}"><b></b></label>`).join('')}</fieldset>
        <fieldset class="species"><legend>Flower</legend>${Array.from({ length: 8 }, (_, i) => `<label class="pick"><input type="radio" name="flower" value="${i}"${i === (x.flower ?? (isNew ? state.habits.length : state.habits.indexOf(x)) % 8) ? ' checked' : ''} aria-label="Flower ${i + 1}"><b>${Scene.flower(i, x.color ?? COLORS[i], 1)}</b></label>`).join('')}</fieldset>` : ''}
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
    else if (isNew) { (state.inbox ??= []).unshift({ id: uid(), text: title, created: todayISO() }); toast('Caught. It waits in Lists and under your week.'); } else x.text = title;
  } else if (kind === 'words') (state.board ??= []).push({ id: uid(), text: title });
  else if (kind === 'task') {
    const day = g('date'), t = isNew ? { id: uid(), done: false } : x, every = g('every');
    t.title = title; t.subtasks = toSteps(g('steps'), t.subtasks); put(t, { at: g('time'), part: g('time') ? '' : g('part'), area: g('area') });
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
    h.title = title; h.color = f.get('color'); h.flower = +f.get('flower'); put(h, { area: g('area'), part: g('part'), count: +g('count') > 1 ? Math.min(12, +g('count')) : '', days: wd.length && wd.length < 7 ? wd : '' });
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
  add: b => openSheet(b.dataset.kind, { part: b.dataset.part }, b.dataset.date ?? (ui.tab === 'today' ? ui.day : todayISO())),
  edit: b => { const x = findItem(b.dataset.kind, b.dataset.id, b.dataset.date); if (x) openSheet(b.dataset.kind, x, b.dataset.date, false); },
  kind: b => { const c = $('#sheet').ctx; openSheet(b.dataset.kind, c.x, c.date); },
  close: () => $('#sheet').close(),
  delete: () => {
    const { kind, x, date } = $('#sheet').ctx; $('#sheet').close();
    if (kind === 'event' && (x.weekly || x.workdays)) { (x.skip ??= []).push(date); toast(`Removed only on ${short(date)}`, () => x.skip = x.skip.filter(d => d !== date)); $('#toast').insertAdjacentHTML('beforeend', '<button data-act="del-all">Delete all of them</button>'); acts['del-all'] = () => { drop(state.events, x.id, 'Deleted'); commit(); }; }
    else drop({ thought: state.inbox, task: tasksOn(date), event: state.events, habit: state.habits, goal: state.goals }[kind], x.id, 'Deleted');
    commit();
  },
  tick: b => tick(b.dataset.date, b.dataset.key), stone: b => tick(ui.day, b.dataset.key), habit: b => tick(ui.day, 'h' + b.dataset.id),
  sub: b => { const s = findItem('task', b.dataset.id, b.dataset.date).subtasks.find(x => x.id === b.dataset.sub); s.done = !s.done; commit(); },
  cup: b => { const h = findItem('habit', b.dataset.id), n = +b.dataset.n; setHabit(todayISO(), h.id, n === countOf(todayISO(), h) ? n - 1 : n); commit(); },
  area: b => { ui.area = ui.area === b.dataset.area ? null : b.dataset.area; render(); },
  'go-day': b => { ui.day = b.dataset.date; ready(ui.day); render(); }, 'open-day': b => { ui.day = b.dataset.date; ready(ui.day); location.hash = 'today'; },
  'week-go': b => { ui.week = ui.month ? iso(new Date(+ui.week.slice(0, 4), +ui.week.slice(5, 7) - 1 + +b.dataset.n, 1)) : addDays(ui.week, 7 * b.dataset.n); weekDays(ui.week).forEach(ready); render(); },
  month: b => { ui.month = !!b.dataset.v; render(); },
  step: b => { const g = findItem('goal', b.dataset.id), s = g.steps.find(x => x.id === b.dataset.sub); s.done = !s.done; commit(); },
  'goal-done': b => { const g = findItem('goal', b.dataset.id); g.done = !g.done; commit(); },
  'board-del': b => { drop(state.board, b.dataset.id, 'Taken off the board'); commit(); },
  li: b => { const s = state.lists.find(l => l.id === b.dataset.id).items.find(x => x.id === b.dataset.sub); s.done = !s.done; commit(); },
  'li-del': b => { drop(state.lists.find(l => l.id === b.dataset.id).items, b.dataset.sub, 'Deleted'); commit(); },
  'list-del': b => { drop(state.lists, b.dataset.id, 'List deleted'); commit(); }, 'list-add': b => { (state.lists ??= []).push({ id: uid(), title: b.dataset.title, items: [] }); commit(); },
  'year-go': b => { const y = +ui.pick.slice(0, 4) + +b.dataset.n; ui.pick = [`${y}-${ui.pick.slice(5, 7)}-01`, todayISO()].sort()[0]; ui.keep = false; render(); },
  by: b => { ui.by = b.dataset.v; render(); }, pick: b => { ui.pick = b.dataset.date; render(); },
  rate: b => { const r = state.reviews[ui.pick] ??= {}, n = +b.dataset.n; r.rating = r.rating === n ? 0 : n; commit(); },
  fav: () => { const i = (state.dayInfo ??= {})[ui.pick] ??= {}; i.fav ? delete i.fav : i.fav = true; commit(); },
  light: b => { const old = $('.lights'); if (old) return old.remove(); b.insertAdjacentHTML('afterend', `<div class="lights">${lights()}</div>`); },
  view: b => { Scene.pick(b.dataset.k, b.dataset.v); render(); $('.lights') ? $('.lights').innerHTML = lights() : acts.light($('.light')); },
};
const lights = () => [['time', 'Time of day', Scene.TIMES], ['season', 'Season', Scene.SEASONS]].map(([k, n, l]) => `<b>${n}</b><div class="seg">${['', ...l].map(v => `<button data-act="view" data-k="${k}" data-v="${v}" aria-pressed="${(Scene.view[k] ?? '') === v}">${v ? v[0].toUpperCase() + v.slice(1) : 'Real'}</button>`).join('')}</div>`).join('');
document.addEventListener('click', e => {
  if (moved) { moved = false; e.preventDefault(); return; }
  const b = e.target.closest('[data-act]'); if (b) acts[b.dataset.act]?.(b);
  if (!e.target.closest('.lights,.light')) $('.lights')?.remove();
  if (e.target === $('#sheet')) $('#sheet').close();
});
document.addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.stone,.note[tabindex]')) { e.preventDefault(); acts[e.target.dataset.act](e.target); }
  if ((e.key === 'n' || e.key === 'т') && !e.ctrlKey && !e.metaKey && !e.target.closest('input,textarea,select,dialog')) { e.preventDefault(); openSheet('thought', {}, todayISO()); }
});
document.addEventListener('submit', e => {
  const q = e.target.dataset.quick;
  if (!q) return saveSheet(e.target);
  e.preventDefault(); const title = e.target.t.value.trim(); if (!title) return; e.target.t.value = '';
  if (q === 'thought') (state.inbox ??= []).unshift({ id: uid(), text: title, created: todayISO() });
  else if (q === 'new-list') (state.lists ??= []).push({ id: uid(), title, items: [] });
  else state.lists.find(l => l.id === q).items.push({ id: uid(), title });
  commit();
});
document.addEventListener('input', e => { if (e.target.id === 'note') { (state.reviews[ui.pick] ??= {}).note = e.target.value; Store.save(state); } });
document.addEventListener('change', async e => {
  if ('ready' in e.target.dataset) { (state.reviews[ui.pick] ??= {}).ready = e.target.checked; return Store.save(state); }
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
  if (z.drop === 'part') { const x = kind === 'h' ? findItem('habit', id) : findItem('task', id, from); if (z.part) x.part = z.part; else delete x.part; if (kind === 't') { delete x.at; delete x.remind; } }
  else if (kind === 'i') { const n = findItem('thought', id); if (z.drop !== 'day') return; state.inbox = state.inbox.filter(o => o !== n); dayOf(z.date).tasks.push({ id: id.replace(/^u-/, '') + 'd', title: n.text, done: false, subtasks: n.subtasks ?? [] }); }
  else if (kind === 't') { const t = findItem('task', id, from); if (z.date === from) return; dayOf(from).tasks = tasksOn(from).filter(o => o !== t);
    if (z.drop === 'day') dayOf(z.date).tasks.push(t); else (state.inbox ??= []).unshift({ id: t.id, text: t.title, created: todayISO(), ...(t.subtasks?.length ? { subtasks: t.subtasks } : {}) }); }
  commit();
}

// ---------- start ----------
const ready = d => { if (d >= todayISO()) fillRepeats(d); };
function route() { const t = location.hash.slice(1); ui.tab = t in TABS ? t : 'today'; document.title = `Habby, ${TABS[ui.tab]}`; render(); scrollTo(0, 0); const now = $('.col.now'); if (now) now.parentNode.scrollLeft = now.offsetLeft - 12; }
addEventListener('hashchange', route);
let today = todayISO(), light = Scene.time(), wide = innerWidth;
setInterval(() => { Scene.look(); if (today !== todayISO()) { if (ui.day === today) ui.day = todayISO(); today = todayISO(); ready(today); render(); } else if (light !== Scene.time()) { light = Scene.time(); render(); } }, 60000);
addEventListener('resize', () => { if ((wide < 760) !== (innerWidth < 760)) { wide = innerWidth; render(); } });
weekDays(today).forEach(ready); ready(addDays(today, 1));
if (sweepToInbox()) Store.save(state);
route();
