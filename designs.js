// The looks you can pick with the palette button, and their drawings. Styles are in designs.css.
// Which look is on is kept per device (localStorage `habby-design`), like light/dark. 'paper' is the original look.
const Design = (() => {
  const root = document.documentElement;
  const LIST = [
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
  function apply() {
    document.querySelector('.bg-scrib')?.remove();
    if (root.dataset.design === 'scribble') document.body.insertAdjacentHTML('beforeend', `<svg class="bg-scrib" viewBox="0 0 200 200" aria-hidden="true"><path d="${ball(100, 100, 92, 9, 40)}" fill="none" stroke="var(--accent)" stroke-width="7"/></svg>`);
    const bg = { bloom: ['#bccbff', '#1d1a2e'], blue: ['#2337c6', '#0d1035'], scribble: ['#f6f5f2', '#14162a'] }[root.dataset.design] ?? ['#faf9f5', '#1f1e1c'];
    document.querySelectorAll('meta[name="theme-color"]').forEach(m => { m.content = bg[root.dataset.theme === 'dark' ? 1 : 0]; });
  }
  function set(id) {
    root.dataset.design = id;
    localStorage.setItem('habby-design', id);
    apply();
  }
  if (!LIST.some(l => l.id === root.dataset.design)) root.dataset.design = 'paper';
  apply();
  return { LIST, set, apply, mark, buddy: (mood, cls) => buddy(root.dataset.design, mood, cls), get id() { return root.dataset.design; }, get fancy() { return root.dataset.design !== 'paper'; } };
})();
