// The living picture: sky by the hour, land by the season, habits as flowers, tasks and events as stones.
const Scene = (() => {
  const VIEW = 'habby-next-view';
  let view = {};
  try { view = JSON.parse(localStorage.getItem(VIEW)) ?? {}; } catch {}
  const TIMES = ['morning', 'day', 'evening', 'night'], SEASONS = ['winter', 'spring', 'summer', 'autumn'];
  const hour = () => new Date().getHours() + new Date().getMinutes() / 60;
  const timeNow = (h = hour()) => h < 5 || h >= 21 ? 'night' : h < 11 ? 'morning' : h < 17 ? 'day' : 'evening';
  const time = () => view.time ?? timeNow();
  const season = () => view.season ?? SEASONS[Math.floor((new Date().getMonth() + 1) % 12 / 3)];
  const rnd = n => { const x = Math.sin(n * 91.7 + 3.1) * 43758.5; return x - Math.floor(x); };

  // ---- flowers. A bud is the same petals folded together; --o (0 to 1) is how far the flower is open.
  const petal = (w, l) => `M0 2C${-w * .7} ${-l * .18} ${-w} ${-l * .92} 0 ${-l}C${w} ${-l * .92} ${w * .7} ${-l * .18} 0 2Z`;
  const point = (w, l) => `M0 2C${-w} ${-l * .3} ${-w * .8} ${-l * .7} 0 ${-l}C${w * .8} ${-l * .7} ${w} ${-l * .3} 0 2Z`;
  const notch = (w, l) => `M0 2C${-w * .5} ${-l * .3} ${-w * 1.1} ${-l * .8} ${-w * .62} ${-l}L${-w * .24} ${-l * .93}L0 ${-l * 1.02}L${w * .24} ${-l * .93}L${w * .62} ${-l}C${w * 1.1} ${-l * .8} ${w * .5} ${-l * .3} 0 2Z`;
  const ring = (n, d, o = {}) => Array.from({ length: n }, (_, i) => ({ a: ((i + (o.shift ?? 0)) * 360 / n + 540) % 360 - 180, d, ...o }));
  const dots = (n, r, s, c) => Array.from({ length: n }, (_, i) => { const a = i * 2.39996, q = r * Math.sqrt((i + .5) / n); return `<circle cx="${(Math.cos(a) * q).toFixed(1)}" cy="${(Math.sin(a) * q).toFixed(1)}" r="${s}" fill="${c}"/>`; }).join('');
  const KINDS = [
    { p: [...ring(5, petal(33, 47)), ...ring(4, petal(25, 35), { shift: .5, in: 1 })], eye: `<circle r="11" fill="#2b1b3d"/>${dots(14, 17, 1.7, '#2b1b3d')}<circle r="5" fill="#b9d36b"/>` }, // poppy
    { p: [-38, 38, -21, 21, 0].map((a, i) => ({ a, d: petal(19, 62), in: i > 3, y: 18 })), eye: '' }, // tulip
    { p: ring(15, petal(9, 48)), eye: `<circle r="14" fill="#ffd43b"/>${dots(22, 12, 1.2, '#d99a00')}` }, // daisy
    { spire: 1 }, // delphinium
    { p: [...ring(9, petal(22, 48)), ...ring(8, petal(18, 36), { shift: .5, in: 1 }), ...ring(6, petal(13, 24), { in: 2 })], eye: `<circle r="5" fill="#fff2b0"/>` }, // peony
    { p: [...ring(14, point(10, 50)), ...ring(14, point(9, 43), { shift: .5, in: 1 })], eye: `<circle r="17" fill="#4a2b23"/>${dots(40, 15, 1.1, '#d9a441')}` }, // sunflower
    { p: ring(8, notch(20, 49)), eye: `<circle r="9" fill="#ffd43b"/>${dots(12, 9, 1.2, '#b97d00')}` }, // cosmos
    { p: [...ring(3, point(20, 53)), ...ring(3, point(17, 49), { shift: .5, in: 1 })], eye: Array.from({ length: 6 }, (_, i) => `<g transform="rotate(${i * 60 + 12})"><path d="M0 0Q3 -12 0 -21" stroke="#fff6d0" stroke-width="1.6" fill="none"/><ellipse cy="-22" rx="3.4" ry="1.9" fill="#a8541f"/></g>`).join('') }, // lily
  ];
  function flower(i, color, open = 0) {
    const k = KINDS[i % KINDS.length], bend = (rnd(i) - .5) * 26, id = 'f' + uid();
    const P = (x, j, n) => `<path class="petal${x.in ? ' in' + x.in : ''}" d="${x.d}" style="--a:${x.a.toFixed(1)}deg;--d:${(.45 + (1 - Math.abs(x.a) / 180) * .5 + (x.in ? .18 : 0)).toFixed(2)}s" fill="url(#${id})"/>`;
    const head = k.spire
      ? Array.from({ length: 13 }, (_, j) => { const t = j / 12, x = (j % 2 ? 1 : -1) * (15 - t * 13) * (.5 + rnd(j) * .5), s = 1 - t * .55;
          return `<g transform="translate(${x.toFixed(1)} ${(48 - t * 96).toFixed(1)}) scale(${s.toFixed(2)})"><g class="floret" style="--d:${(.35 + t * .9).toFixed(2)}s">${ring(5, petal(9, 15)).map(q => `<path d="${q.d}" transform="rotate(${q.a})" fill="url(#${id})"/>`).join('')}<circle r="3" fill="#fff6d0"/></g></g>`; }).join('')
      : `<g transform="translate(0 ${k.p[0].y ?? 0})">${k.p.map(P).join('')}</g><g class="eye">${k.eye}</g>`;
    return `<svg class="flower" viewBox="0 0 120 240" style="--c:${color};--o:${open}" aria-hidden="true">
      <defs><radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="54"><stop offset="0" class="s0"/><stop offset=".55" class="s1"/><stop offset="1" class="s2"/></radialGradient></defs>
      <g class="sway" style="animation-delay:${(-rnd(i + 4) * 6).toFixed(1)}s">
        <g class="stem"><path class="stalk" d="M60 240C${60 + bend} 190 ${60 - bend} 130 60 72"/>
          <path class="leaf" d="M${60 + bend * .3} 196C${34 + bend * .3} 190 22 168 18 150C42 152 58 170 ${60 + bend * .2} 190Z"/>
          <path class="leaf two" d="M${60 - bend * .1} 168C84 164 98 146 102 126C80 128 64 144 ${60 - bend * .2} 162Z"/></g>
        <g class="head"><g transform="translate(60 72)">${head}
          ${k.spire ? '' : [-1, 1, 0].map(s => `<path class="sepal" style="--a:${s * 26}deg;--b:${s ? s * 128 : 180}deg" d="${point(9, 27)}" transform-origin="0 0"/>`).join('')}</g></g>
      </g></svg>`;
  }

  // ---- land
  const near = x => 150 - 26 * Math.sin(x * 4.4 + .5) - 12 * Math.sin(x * 9 + 2);      // height of the front hill, x 0..1, box is 300 tall
  const line = (f, top = 0) => Array.from({ length: 61 }, (_, i) => `${(i / 60 * 1000).toFixed(0)} ${(f(i / 60) + top).toFixed(1)}`).join('L');
  const hill = f => `M0 300L${line(f)}L1000 300Z`;
  const far = x => 64 - 40 * Math.abs(Math.sin(x * 5.2 + .4)) - 22 * Math.abs(Math.sin(x * 13 + 1)) + 26;
  const mid = x => 104 - 34 * Math.sin(x * 3.6 + 2.4) - 10 * Math.sin(x * 11);

  // ---- stones: one blob per task or event. Done ones stand on the pile, the others wait in the grass.
  function stone(seed) {
    const pts = Array.from({ length: 10 }, (_, i) => { const a = i / 10 * Math.PI * 2, r = .9 + rnd(seed * 13 + i) * .16; return [Math.cos(a) * 50 * r, Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** .8 * 21 * r]; });
    const m = pts.map((p, i) => { const q = pts[(i + 1) % 10]; return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; });
    return `M${m[9].map(n => n.toFixed(1))}` + pts.map((p, i) => `Q${p.map(n => n.toFixed(1))} ${m[i].map(n => n.toFixed(1))}`).join('') + 'Z';
  }
  function places(list) {
    const done = list.filter(s => s.done), n = done.length, out = {};
    let y = 292;
    done.forEach((s, i) => { const k = 1.28 - i * Math.min(.13, .8 / Math.max(n, 1)); y -= 20 * k; out[s.key] = [110 + (rnd(i + 2) - .5) * 14, y, k, (rnd(i + 7) - .5) * 9]; y -= 18 * k; });
    const rest = list.filter(s => !s.done);
    rest.forEach((s, i) => { const side = i % 2 ? 1 : -1, row = i >> 1; out[s.key] = [110 + side * (92 + row * 34), 293 + (i % 3) * 6, .5 - row * .03, side * 4]; });
    return out;
  }
  const tf = ([x, y, k, r]) => `translate(${x}px, ${y}px) rotate(${r}deg) scale(${k})`;

  let built = '', last = {};
  const el = document.getElementById('scene');
  function look() {
    const r = document.documentElement.dataset, h = view.time ? { morning: 8, day: 13, evening: 19, night: 23 }[view.time] : hour();
    r.time = time(); r.season = season();
    const k = Math.min(1, Math.max(0, (h - 5) / 16));
    el.style.setProperty('--sx', time() === 'night' ? '70%' : 38 + k * 44 + '%');
    el.style.setProperty('--sy', time() === 'night' ? '15%' : 62 - 50 * Math.sin(Math.PI * k) + '%');
  }
  // d: { key, title, line, quote, pct, flowers:[{id,title,i,color,o,locked}], stones:[{key,title,done,color}], today }
  function paint(d) {
    look();
    const key = JSON.stringify([innerWidth < 760, d.tab, d.key, d.flowers.map(f => [f.id, f.title, f.color]), d.stones.map(s => [s.key, s.title, s.color])]);
    if (key !== built) {
      const fresh = built === ''; built = key; last = {};
      const n = d.flowers.length, small = innerWidth < 760;
      el.className = d.tab === 'today' ? '' : 'mini';
      el.innerHTML = `<div class="sky"><i class="aurora"></i><i class="aurora b"></i><div class="glints">${Array.from({ length: 60 }, (_, i) => `<i style="left:${rnd(i) * 100}%;top:${rnd(i + 99) * 62}%;--s:${1 + rnd(i + 5) * 2.4}px;animation-delay:${-rnd(i + 7) * 5}s"></i>`).join('')}</div>
          <div class="sun"></div><div class="cloud"></div><div class="cloud two"></div>
          <svg class="land" viewBox="0 0 1000 300" preserveAspectRatio="none"><path class="l-far" d="${hill(far)}"/><path class="l-mid" d="${hill(mid)}"/><path class="l-near" d="${hill(near)}"/></svg></div>
        <div class="words"><p class="hello">${d.title}</p>${d.tab === 'today' ? `<p class="pct" aria-live="polite"><b></b><span>%</span></p><p class="tally"></p><p class="quote">${esc(d.quote)}</p>` : `<p class="lead">${d.line}</p>`}</div>
        <button class="light" data-act="light" aria-label="Season and time of day"><i></i></button>
        ${d.tab === 'today' ? `<div class="bed">${d.flowers.map((f, i) => { const back = small ? i % 2 : i % 3 === 1, x = !small ? 5 + (i + .5) / n * 68 : back ? ((i >> 1) + .5) / (n >> 1) * 72 : ((i >> 1) + .5) / Math.ceil(n / 2) * 100;
            return `<button class="plant${back ? ' back' : ''}" data-act="habit" data-id="${f.id}" style="--x:${x.toFixed(1)}%;--h:${((300 - near(x / 100)) / 300).toFixed(3)};--n:${Math.ceil(n / 2)};z-index:${back ? 1 : 2}"${f.locked ? ' disabled' : ''}>${flower(f.i, f.color)}<span>${esc(f.title)}</span></button>`; }).join('')}
          <svg class="cairn" viewBox="-60 -40 340 350" role="group" aria-label="Tasks and events of the day">${d.stones.map((s, i) => `<g class="stone" tabindex="0" role="button" data-act="stone" data-key="${s.key}" style="--c:${s.color}"><title>${esc(s.title)}</title><path d="${stone(i + 1)}"/><path class="shine" d="M-30 -9Q-12 -18 10 -15"/></g>`).join('')}</svg></div>` : ''}
        <div class="drift">${Array.from({ length: 34 }, (_, i) => `<i style="left:${rnd(i + 40) * 100}%;--t:${9 + rnd(i) * 12}s;--w:${(rnd(i + 3) - .5) * 160}px;--s:${3 + rnd(i + 8) * 6}px;animation-delay:${-rnd(i + 20) * 20}s"></i>`).join('')}</div>`;
      if (d.tab === 'today') {
        const pos = places(d.stones);
        d.stones.forEach(s => { const g = el.querySelector(`.stone[data-key="${s.key}"]`); g.style.transform = tf(pos[s.key]); last[s.key] = pos[s.key]; g.classList.toggle('done', s.done); });
        el.offsetWidth;
        // the garden wakes up once: flowers that are already open unfold one after another
        d.flowers.forEach((f, i) => setTimeout(() => el.querySelector(`.plant[data-id="${f.id}"]`)?.dispatchEvent(new CustomEvent('open', { detail: f })), fresh ? 250 + i * 170 : 30));
        el.querySelectorAll('.plant').forEach(p => p.addEventListener('open', e => set(p, e.detail)));
      }
      if (d.tab === 'today') number(d.pct, true);
    } else if (d.tab === 'today') {
      d.flowers.forEach(f => { const p = el.querySelector(`.plant[data-id="${f.id}"]`), was = +p.dataset.o || 0; set(p, f); if (f.o === 1 && was < 1) setTimeout(() => pollen(p, f.color), 1350); });
      const pos = places(d.stones);
      d.stones.forEach(s => {
        const g = el.querySelector(`.stone[data-key="${s.key}"]`), a = last[s.key], b = pos[s.key];
        if (String(a) === String(b)) return;
        g.style.transform = tf(b); last[s.key] = b;
        if (!still() && g.classList.contains('done') !== s.done) {
          g.parentNode.append(g);
          g.animate([{ transform: tf(a), easing: 'cubic-bezier(.2,.7,.4,1)' }, { transform: tf([(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 74, b[2], 14]), offset: .42, easing: 'cubic-bezier(.6,0,.9,.6)' }, { transform: tf(b), offset: .74 },
            { transform: tf([b[0], b[1] - 9, b[2], b[3] + 3]), offset: .86 }, { transform: tf(b) }], { duration: 950 });
        } else g.animate([{ transform: tf(a) }, { transform: tf(b) }], { duration: 400, easing: 'ease-out' });
        g.classList.toggle('done', s.done);
      });
      number(d.pct);
      if (d.pct === 100 && last.pct !== 100) party(d.flowers.map(f => f.color));
    }
    last.pct = d.pct;
    if (d.tab === 'today') el.querySelector('.tally').textContent = d.line;
  }
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function set(p, f) {
    p.dataset.o = f.o; p.classList.toggle('open', f.o === 1); p.setAttribute('aria-pressed', f.o === 1);
    p.querySelector('.flower').style.setProperty('--o', f.o);
  }
  function number(to, now) {
    const b = el.querySelector('.pct b'), from = now ? 0 : +b.textContent || 0, t0 = performance.now();
    if (still() || document.hidden) return b.textContent = to;
    (function step(t) { const k = Math.min(1, (t - t0) / 1100), e = 1 - (1 - k) ** 3; if (!b.isConnected) return; b.textContent = Math.round(from + (to - from) * e); if (k < 1) requestAnimationFrame(step); })(t0);
  }
  function bits(x, y, colors, n, far) {
    if (still()) return;
    for (let i = 0; i < n; i++) {
      const s = document.createElement('i'); s.className = 'bit'; s.style.cssText = `left:${x}px;top:${y}px;background:${colors[i % colors.length]}`; document.body.append(s);
      const a = Math.random() * Math.PI * 2, r = far * (.4 + Math.random() * .6);
      s.animate([{ transform: 'scale(.3)', opacity: 1 }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r - far * .5}px) rotate(200deg) scale(1)`, opacity: 1, offset: .4 }, { transform: `translate(${Math.cos(a) * r * 1.3}px,${Math.sin(a) * r + far}px) rotate(520deg) scale(.6)`, opacity: 0 }],
        { duration: 1500 + Math.random() * 1200, easing: 'cubic-bezier(.2,.6,.5,1)' }).onfinish = () => s.remove();
    }
  }
  function pollen(p, color) { const r = p.getBoundingClientRect(); if (r.width) bits(r.left + r.width / 2, r.top + r.height * .3, ['#ffe27a', color, '#fff'], 14, 70); }
  function party(colors) { for (let i = 0; i < 6; i++) setTimeout(() => bits(innerWidth * (.1 + i * .16), innerHeight * .4, colors, 22, 190), 900 + i * 160); }
  function pick(k, v) { v ? view[k] = v : delete view[k]; localStorage.setItem(VIEW, JSON.stringify(view)); look(); }
  return { paint, look, flower, stone, rnd, pick, TIMES, SEASONS, get view() { return view; }, time };
})();
