// The living field used on every page: Game of Life laws, seeded with letters that Mirza throws.
export const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };

export const color = {};
const readColors = () => { const s = getComputedStyle(document.documentElement); for (const k of ['text', 'ground', 'cell', 'mirza']) color[k] = s.getPropertyValue('--' + k).trim(); color.light = document.documentElement.dataset.theme === 'light'; };
readColors(); addEventListener('themechange', readColors);
export const tint = (k) => k === 3 ? color.cell : k === 2 ? color.mirza : color.text;

// Life and its close relatives. Cells: 0 empty, 1 plain, 2 orange, 3 blue. A newborn takes the colour most of its parents had.
export function life(c, r) {
  let a = new Uint8Array(c * r), b = new Uint8Array(c * r), born = 1 << 3, stay = 1 << 2 | 1 << 3;
  const at = (i, j) => ((j % r) + r) % r * c + ((i % c) + c) % c;
  const self = {
    get cells() { return a; },
    law: 'B3/S23',
    clear() { a.fill(0); },
    fill(d) { for (let i = 0; i < a.length; i++) a[i] = Math.random() < d ? 1 : 0; },
    set(i, j, k = 1) { a[at(i, j)] = k; },
    wake(i, j, k = 2) { for (const [u, v] of [[0, 0], [0, -1], [1, -1], [-1, 0], [0, 1]]) a[at(i + u, j + v)] = k; },
    // Every world gets another law: B3/S23 plus some of the crowded cases. S6 is left out because it boils.
    newLaw() {
      let name; const last = self.law;
      do {
        const pick = (l) => l.filter(() => Math.random() < .4), p = pick([6, 7, 8]), s = pick([7, 8]);
        born = 8; stay = 12; p.forEach((n) => born |= 1 << n); s.forEach((n) => stay |= 1 << n);
        name = `B3${p.join('')}/S23${s.join('')}`;
      } while (name === last);
      return self.law = name;
    },
    step() {
      for (let j = 0; j < r; j++) {
        const u = ((j + r - 1) % r) * c, d = ((j + 1) % r) * c, o = j * c;
        for (let i = 0; i < c; i++) {
          const w = i ? i - 1 : c - 1, e = i < c - 1 ? i + 1 : 0;
          const p = [a[u + w], a[u + i], a[u + e], a[o + w], a[o + e], a[d + w], a[d + i], a[d + e]];
          let n = 0, t = 0, z = 0; for (const k of p) if (k) { n++; if (k === 2) t++; else if (k === 3) z++; }
          const me = a[o + i];
          b[o + i] = me ? (stay >> n & 1 ? me : 0) : born >> n & 1 ? (z * 2 > n ? 3 : t * 2 > n ? 2 : 1) : 0;
        }
      }
      [a, b] = [b, a];
    }
  };
  return self;
}

// Any script, drawn small and read back as cells.
const pad = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
export function letters(text, h) {
  const W = pad.canvas.width = 220, H = pad.canvas.height = 40;
  pad.font = `700 ${h * 1.38}px 'Host Grotesk', 'Vazirmatn', system-ui, sans-serif`; pad.textBaseline = 'middle'; pad.fillStyle = '#000';
  pad.fillText(text, 6, H / 2);
  const d = pad.getImageData(0, 0, W, H).data, L = [];
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (d[(j * W + i) * 4 + 3] > 120) L.push([i, j]);
  if (!L.length) return { w: 3, h: 3, cells: [[0, 1], [1, 0], [1, 1], [1, 2], [2, 0]] };
  const x0 = Math.min(...L.map((p) => p[0])), y0 = Math.min(...L.map((p) => p[1]));
  return { w: Math.max(...L.map((p) => p[0])) - x0 + 1, h: Math.max(...L.map((p) => p[1])) - y0 + 1, cells: L.map(([i, j]) => [i - x0, j - y0]) };
}

// A field on screen. `from()` gives the point where Mirza throws from.
export function openField(from) {
  const f = { x: 0, y: 0, c: 1, r: 1, cell: 8, alive: false, age: 0, word: '', size: null, L: null };
  let clock = 0, hold = 0, feed = 0, thrown = 0, groups = [], chars = [], plan = null, ring = 0;
  f.build = (x0, y0, x1, y1, max) => {
    const w = x1 - x0, h = y1 - y0; let cell = Math.max(Math.sqrt(w * h / max) * 1.004, 7);
    let c = Math.ceil(w / cell), r = Math.floor(h / cell);
    while (c * r > max) { cell *= 1.01; c = Math.ceil(w / cell); r = Math.floor(h / cell); }
    Object.assign(f, { x: x0, y: y0 + (h - r * cell) / 2, w, h, c, r, cell, L: life(c, r), size: new Float32Array(c * r) });
    groups = []; if (f.alive) f.start(f.word, f.gift);
    paint(1);
  };
  const toss = (text, i0, j0, k, big) => {
    const g = letters(text, clamp(Math.floor(f.r * (big ? .34 : .24)), 7, big ? 15 : 11)), o = from(), cells = [];
    const i = Math.round(clamp(i0, 1, Math.max(1, f.c - g.w - 1))), j = Math.round(clamp(j0 - g.h / 2, 1, Math.max(1, f.r - g.h - 1)));
    for (const [u, v] of g.cells) {
      cells.push([i + u, j + v]);
      if (plan.mirror) cells.push([f.c - 1 - i - u, j + v], [i + u, f.r - 1 - j - v], [f.c - 1 - i - u, f.r - 1 - j - v]);
    }
    if (still) cells.forEach(([u, v]) => f.L.set(u, v, k));
    else groups.push({ cells: cells.map((p) => [...p, Math.random() * .3]), k, t: 0, o, big });
    return i + g.w;
  };
  f.start = (word, gift = false) => {
    f.word = word; f.gift = gift; f.alive = true; f.age = 0; f.L.clear(); f.L.newLaw(); groups = []; clock = 0; feed = 1.7; thrown = 0;
    chars = [...word.replace(/\s/g, '')];
    plan = { mirror: gift || Math.random() < .2, shape: Math.floor(Math.random() * 3), turn: Math.random() * 6.283 };
    hold = 1.9; toss(word, plan.mirror ? f.c * .12 : clamp((from()[0] - f.x) / f.cell + 2, 2, f.c * .3), f.r * (plan.mirror ? .27 : .5), 2, true);
    if (still) { for (let k = 0; k < 14; k++) next(); for (let k = 0; k < 40; k++) f.L.step(); paint(1); }
  };
  const next = () => {
    const n = 14, k = thrown++, u = k < n ? (k + 1.2) / (n + .6) : Math.random();
    const row = [Math.random() * .7 + .15, .5 + .32 * Math.sin(k * .95 + plan.turn), k % 2 ? .25 : .75][plan.shape];
    toss(chars[k % chars.length], f.c * (plan.mirror ? u / 2 : u), f.r * row, f.gift && k % 3 === 1 ? 3 : k % 2 ? 2 : 1);
  };
  // Plant one letter (or a small seed) where someone touched the field.
  f.plant = (px, py) => {
    const i = Math.floor((px - f.x) / f.cell), j = Math.floor((py - f.y) / f.cell);
    if (i < 0 || j < 0 || i >= f.c || j >= f.r) return false;
    if (f.alive) f.L.wake(i, j, 2); return true;
  };
  const paint = (e) => {
    const on = f.cell * .4, off = .85, a = f.L.cells, o = from(), oi = (o[0] - f.x) / f.cell, oj = (o[1] - f.y) / f.cell;
    for (let n = 0; n < a.length; n++) {
      let s = a[n] ? on : off;
      if (!f.alive && !still) { const d = Math.hypot(n % f.c - oi, Math.floor(n / f.c) - oj), g = 1 - Math.abs(d - ring) / 3.2; if (g > 0) s += g * f.cell * .2 * clamp(1 - ring / 95); }
      f.size[n] += (s - f.size[n]) * e;
    }
  };
  f.tick = (dt) => {
    f.age += dt; ring = (ring + dt * 26) % 110;
    for (const g of groups) if ((g.t += dt) > 1.05) { g.cells.forEach(([i, j]) => f.L.set(i, j, g.k)); g.done = true; }
    groups = groups.filter((g) => !g.done);
    if (f.alive) {
      if ((hold -= dt) < 0) { clock += dt; if (clock > .125) { clock = 0; f.L.step(); } }
      if ((feed -= dt) < 0) { let live = 0; for (const k of f.L.cells) if (k) live++; if (thrown < 14 || live < f.L.cells.length * .13) { next(); if (thrown > 4) next(); } feed = thrown < 14 ? .8 : 2.4; }
    }
    paint(1 - Math.exp(-dt * 13));
  };
  f.flying = (x) => {
    for (const g of groups) {
      x.fillStyle = tint(g.k); x.beginPath();
      for (const [i, j, w] of g.cells) {
        const t = clamp((g.t - w) / .7), e = 1 - (1 - t) ** 3, px = mix(g.o[0], f.x + (i + .5) * f.cell, e), py = mix(g.o[1], f.y + (j + .5) * f.cell, e) - Math.sin(Math.PI * t) * 40, s = f.cell * .4 * clamp(t * 6);
        if (s > .2) { x.moveTo(px + s, py); x.arc(px, py, s, 0, 6.284); }
      }
      x.fill();
    }
  };
  f.draw = (x) => {
    const a = f.L.cells;
    for (let k = 0; k < 4; k++) {
      x.fillStyle = tint(k); x.beginPath();
      for (let n = 0; n < a.length; n++) {
        if (a[n] !== k) continue; const s = f.size[n], px = f.x + (n % f.c + .5) * f.cell, py = f.y + (Math.floor(n / f.c) + .5) * f.cell;
        if (s < 1) x.rect(px - s, py - s, s * 2, s * 2); else { x.moveTo(px + s, py); x.arc(px, py, s, 0, 6.284); }
      }
      x.fill();
    }
    f.flying(x);
  };
  return f;
}

export function fit(cv) {
  const d = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight, x = cv.getContext('2d');
  cv.width = w * d; cv.height = h * d; x.setTransform(d, 0, 0, d, 0, 0); return [x, w, h];
}
export function run(frame) {
  let then = 0;
  const go = (ms) => { const dt = clamp((ms - then) / 1000, .001, .05); then = ms; frame(dt); };
  if (!still) { const loop = (t) => { go(t); requestAnimationFrame(loop); }; requestAnimationFrame(loop); return () => {}; }
  let due = 0; const once = () => { if (!due) due = requestAnimationFrame((t) => { due = 0; go(t); }); };
  ['scroll', 'pointermove', 'pointerup', 'click', 'keydown', 'submit', 'resize', 'themechange'].forEach((n) => addEventListener(n, once, { passive: true })); once(); return once;
}
