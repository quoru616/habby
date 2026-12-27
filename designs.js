// The looks you can pick with the palette button, and their drawings. Styles are in designs.css.
// Which look is on is kept per device (localStorage `habby-design`), like light/dark. 'paper' is the original look.
const Design = (() => {
  const root = document.documentElement;
  const LIST = [
    { id: 'sky', name: 'Sky', a: '#58a9f7', b: '#ffe27a' },
    { id: 'ink', name: 'Ink night', a: '#15225c', b: '#ffd76a' },
    { id: 'paper', name: 'Paper', a: '#faf9f5', b: '#3451b2' },
    { id: 'scribble', name: 'Scribble', a: '#1b2fa0', b: '#f9dc6b' },
    { id: 'bloom', name: 'Bloom', a: '#bccbff', b: '#ff9cc2' },
    { id: 'blue', name: 'Deep blue', a: '#2337c6', b: '#d9f26b' },
  ];
  const line = d => `<path class="m-line" d="${d}"/>`;

  // a pen going round and round: the scribble ball
  function ball(cx, cy, r, turns = 15, n = 14) {
    let d = '';
    for (let i = 0; i <= turns * n; i++) {
      const t = i / n * Math.PI * 2, k = r * (.72 + .28 * Math.sin(t * .37 + 1)), sq = .72 + .26 * Math.sin(t * .23);
      const a = t * .131 * 2, x = k * Math.cos(t), y = k * sq * Math.sin(t);
      d += `${i ? 'L' : 'M'}${(cx + x * Math.cos(a) - y * Math.sin(a)).toFixed(1)} ${(cy + x * Math.sin(a) + y * Math.cos(a)).toFixed(1)}`;
    }
    return d;
  }
  const hand = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})">${line('M-5 0c-3-5-7-7-9-5s3 5 5 8M-5-1c-1-6-3-14 0-14s3 8 3 13M-1-3c0-7 1-15 4-14s1 9 0 14M3-2c2-6 5-12 7-10s-2 8-4 13c-1 4-2 6-4 8')}</g>`;
  const petal = 'M0 4C-34-12-32-50-12-58-6-60-2-56 0-51 2-56 6-60 12-58 32-50 34-12 0 4z';

  // The little character. mood: hello (nothing done yet), going (some), done (all of today)
  function buddy(kind, mood, cls) {
    const flower = kind === 'bloom';
    const head = flower
      ? `<g transform="translate(110 90)">${[0, 72, 144, 216, 288].map(a => `<path d="${petal}" transform="rotate(${a})" fill="#ff9cc2"/>`).join('')}<circle r="27" fill="#ffd9e7"/></g>`
      : `<path d="${ball(110, 90, 48)}" fill="none" stroke="var(--ink)" stroke-width="2.7" stroke-linejoin="round"/>`;
    const eye = (x, y) => flower ? `<ellipse class="m-eye" cx="${x}" cy="${y}" rx="3.4" ry="4.8" fill="#17171c"/>`
      : `<g class="m-eye"><circle cx="${x}" cy="${y}" r="11" fill="#fff" stroke="#14184a" stroke-width="2"/><circle cx="${x + 2}" cy="${y + 1}" r="4.6" fill="#14184a"/></g>`;
    const eyes = flower ? eye(101, 85) + eye(119, 85) : eye(97, 82) + eye(122, 80);
    const c = flower ? '#17171c' : '#14184a';
    const mouth = mood === 'done' ? `<path d="M98 97h24c0 17-24 17-24 0z" fill="${c}"/><path d="M104 107c4-4 9-4 12 0-3 4-9 4-12 0z" fill="#ff7d92"/>`
      : `<path d="M${flower ? '101 97c5 8 13 8 18 0' : '100 102c6 8 16 8 21 0'}" fill="none" stroke="${flower ? c : '#fff'}" stroke-width="3" stroke-linecap="round"/>`;
    const plate = flower ? '' : `<path d="M93 98c8-4 26-4 34 0 0 16-34 18-34 0z" fill="${c}"/>`;
    const L = {
      hello: { b: line('M66 104C44 112 42 134 62 138') + line('M96 134c-1 18-2 30-3 48h-13') + line('M124 134c2 18 2 30 3 48h13'), w: line('M156 100c18-2 26-18 27-38') + hand(184, 60, 8) },
      going: { b: line('M66 100C46 96 38 112 48 126') + line('M98 134c-8 14-14 22-30 28l-8 14-8-6') + line('M122 134c6 16 22 20 26 46h14'), w: line('M154 104c12 10 24 4 28-10') + hand(184, 92, 14) },
      done: { b: line('M66 92C44 84 36 62 38 42') + hand(37, 40, -14) + line('M98 134c-4 16-26 12-34 32l-10-6') + line('M122 134c4 16 26 12 32 32l11-5') + line('M20 70l-12-5M26 100l-13 5M200 70l12-5M196 100l13 5'), w: line('M154 92c22-8 30-30 28-50') + hand(184, 40, 12) },
    }[mood];
    return `<svg class="${cls}" viewBox="0 0 220 190" aria-hidden="true"><g class="m-body">${L.b}<g class="m-wave">${L.w}</g>${head}${plate}${eyes}${mouth}</g></svg>`;
  }

  // marks the last word, like a felt pen
  function mark(el) {
    const words = el.textContent.split(' '), last = words.pop();
    const s = document.createElement('span'); s.className = 'mk'; s.textContent = last;
    el.textContent = words.length ? words.join(' ') + ' ' : ''; el.append(s);
  }

  // the parts that live outside the page content: the big scribble in the corner and the phone's status bar colour
  // Sky and Ink night are Paper with other colours, and choose light or dark themselves (the same rule is in index.html, for the first paint)
  const onPaper = id => id === 'sky' || id === 'ink';
  const SKY = { morning: '#8fc2f5', day: '#58a9f7', evening: '#3c49a8', night: '#0e1748' };
  const timeOf = h => h < 5 ? 'night' : h < 10.5 ? 'morning' : h < 17 ? 'day' : h < 21 ? 'evening' : 'night';

  // the Sky look: colours, sun and moon follow the clock. Called every minute, so it only moves what is there.
  function sky(now = new Date()) {
    if (root.dataset.look !== 'sky') return;
    if (!document.querySelector('.sky')) document.body.insertAdjacentHTML('afterbegin', `<div class="sky" aria-hidden="true">
    <div class="sun"></div>
    <svg class="stars-svg" viewBox="0 0 1000 300" preserveAspectRatio="xMidYMin slice">${Array.from({ length: 46 }, (_, i) => `<circle cx="${400 + (i * 197.3) % 600}" cy="${(i * 71.7) % 190}" r="${.7 + i % 3 * .45}"/>`).join('')}</svg>
    <svg class="cloud c1" viewBox="0 0 160 60"><path d="M12 48c-14-4-8-22 8-20 2-16 28-20 36-6 10-14 36-10 36 8 16-6 30 2 26 14-2 6-10 6-16 6z"/></svg>
    <svg class="cloud c2" viewBox="0 0 160 60"><path d="M12 48c-14-4-8-22 8-20 2-16 28-20 36-6 10-14 36-10 36 8 16-6 30 2 26 14-2 6-10 6-16 6z"/></svg>
    <svg class="hills" viewBox="0 0 1400 220" preserveAspectRatio="none">
      <path class="far" d="M0 120C90 96 140 40 220 44s110 62 190 54S560 12 650 20s120 76 210 72 150-66 240-58 160 70 300 40V220H0z"/>
      <path class="mid" d="M0 160c110-10 170-62 290-52s180 58 300 44 200-70 330-58 210 66 480 22V220H0z"/>
      <path class="near" d="M0 196c190-46 330-36 520-14s420 8 560-18 220-16 320 4V220H0z"/>
      <path class="ground" d="M0 212c240-22 420 4 700-6s480-14 700 2V220H0z"/>
      <path class="pen" vector-effect="non-scaling-stroke" d="M0 160c110-10 170-62 290-52s180 58 300 44 200-70 330-58 210 66 480 22"/>
    </svg></div>`);
    const h = now.getHours() + now.getMinutes() / 60, time = timeOf(h), k = Math.min(1, Math.max(0, (h - 5) / 16)); // 05:00 to 21:00 is one walk across the sky
    root.dataset.time = time;
    root.dataset.theme = time === 'evening' || time === 'night' ? 'dark' : 'light';
    root.style.setProperty('--sun-x', (time === 'night' ? 74 : 52 + 38 * k) + '%');
    root.style.setProperty('--sun-y', (time === 'night' ? 16 : 74 - 64 * Math.sin(Math.PI * k)) + '%');
    document.querySelectorAll('meta[name="theme-color"]').forEach(m => { m.content = SKY[time]; });
  }
  function apply() {
    if (root.dataset.look === 'ink') root.dataset.theme = 'dark';
    if (root.dataset.look !== 'sky') document.querySelector('.sky')?.remove();
    document.querySelector('.bg-scrib')?.remove();
    if (root.dataset.design === 'scribble') document.body.insertAdjacentHTML('beforeend', `<svg class="bg-scrib" viewBox="0 0 200 200" aria-hidden="true"><path d="${ball(100, 100, 92, 9, 40)}" fill="none" stroke="var(--accent)" stroke-width="7"/></svg>`);
    const bg = { bloom: ['#bccbff', '#1d1a2e'], blue: ['#2337c6', '#0d1035'], scribble: ['#f6f5f2', '#14162a'], ink: ['#15225c', '#15225c'] }[root.dataset.look] ?? ['#faf9f5', '#1f1e1c'];
    document.querySelectorAll('meta[name="theme-color"]').forEach(m => { m.content = bg[root.dataset.theme === 'dark' ? 1 : 0]; });
    sky();
  }
  function set(id) {
    root.dataset.look = id;
    root.dataset.design = onPaper(id) ? 'paper' : id;
    root.dataset.theme = localStorage.getItem('theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    localStorage.setItem('habby-design', id);
    apply();
  }
  if (!LIST.some(l => l.id === root.dataset.look)) root.dataset.look = root.dataset.design = 'paper';
  apply();
  return { LIST, set, apply, sky, mark, buddy: (mood, cls) => buddy(root.dataset.design, mood, cls), get id() { return root.dataset.look; }, get fancy() { return root.dataset.design !== 'paper'; } };
})();
