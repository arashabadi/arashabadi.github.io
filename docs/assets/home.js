// The homepage. One field of cells becomes every scene; Mirza asks for a word and keeps what you catch.
import { still, clamp, mix, smooth, color, tint, life, openField, fit, run } from './world.js';
import { wakeMirza } from './mirza.js';

const $ = (q, r = document) => r.querySelector(q);
const small = innerWidth <= 800, N = small ? 3400 : 5800;
let seed = 7;
const R = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const G = () => Math.sqrt(-2 * Math.log(R() + 1e-6)) * Math.cos(6.283 * R());

const cv = $('#world');
const steps = [...document.querySelectorAll('.scene')], last = steps.length - 1;
let x, W, H, mirza;

/* ---------- Scenes: p holds x, y, z, size for every point ---------- */
function form(list, o = {}) {
  const p = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) p.set(list[list.length > N || o.spread ? Math.floor(i * list.length / N) : i % list.length], i * 4);
  return { p, turn: 0, sway: .25, pitch: 0, mark: [0, 0, 0, .035], ...o };
}
const blank = (o) => ({ p: new Float32Array(N * 4), turn: 0, sway: .25, pitch: 0, mark: [0, 0, 0, .035], ...o });
const ball = (r) => { const u = R() * 2 - 1, a = R() * 6.283, s = Math.sqrt(1 - u * u); return [s * Math.cos(a) * r, u * r, s * Math.sin(a) * r]; };
const seg = (L, a, b, st, s) => {
  const n = Math.max(1, Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / st));
  for (let i = 0; i <= n; i++) L.push([mix(a[0], b[0], i / n), mix(a[1], b[1], i / n), mix(a[2], b[2], i / n), s]);
};

const world = openField(() => mirza ? mirza.head() : [0, 0]);
function openWorld() {
  const f = blank({ sway: 0, mark: [0, 0, 0, .04] });
  let drift = 0;
  const copy = () => { const u = world.h / 2; for (let n = 0; n < world.size.length; n++) f.p[n * 4 + 3] = world.size[n] / u; };
  f.build = (x0, y0, x1, y1) => {
    world.build(x0, y0, x1, y1, N); const u = world.h / 2, { c, r, cell } = world; f.p.fill(0);
    for (let n = 0; n < c * r; n++) f.p.set([((n % c + .5) * cell - world.w / 2) / u, ((Math.floor(n / c) + .5) * cell - r * cell / 2) / u, 0, 0], n * 4);
    copy();
  };
  f.tick = (t, dt) => { drift += ((world.alive ? 1 : 0) - drift) * (1 - Math.exp(-dt * .8)); world.tick(dt); copy(); };
  // The blue cell waits above Mirza until the world begins, then wanders.
  f.run = (t) => { const u = world.h / 2, k = world.w / world.h, wx = (mirza.head()[0] - world.w / 2) / u; return [mix(wx, Math.sin(t * .13 - 1) * .82 * k, drift), mix(.86, Math.sin(t * .23) * .7, drift), 0, small ? .045 : .035]; };
  return f;
}

// A one-dimensional automaton grown from a single cell.
function ruleWorld() {
  const r = Math.floor(Math.sqrt(N / 2)), c = 2 * r - 1, u = 2.3 / c, rules = [30, 90, 150, 22];
  const on = new Uint8Array(c * r), f = blank({ sway: .3, mark: [0, -r * u / 2 + u / 2, 0, .03], rule: 30 });
  let k = 0, shown = r, wait = 5;
  const grow = () => { on.fill(0); on[r - 1] = 1; for (let j = 1; j < r; j++) for (let i = 0; i < c; i++) { const q = (j - 1) * c; on[j * c + i] = f.rule >> ((on[q + (i + c - 1) % c] << 2) | (on[q + i] << 1) | on[q + (i + 1) % c]) & 1; } };
  for (let n = 0; n < c * r; n++) f.p.set([(n % c - r + 1) * u, (Math.floor(n / c) - r / 2 + .5) * u, 0, 0], n * 4);
  const paint = (e) => { for (let n = 0; n < c * r; n++) { const j = n * 4 + 3; f.p[j] += ((on[n] && n < Math.floor(shown) * c ? u * .43 : 0) - f.p[j]) * e; } };
  f.next = () => { k = (k + 1) % rules.length; f.rule = rules[k]; grow(); shown = 1; wait = 5; };
  f.tick = (t, dt) => { if (shown < r) shown = Math.min(r, shown + dt * 11); else if ((wait -= dt) < 0) f.next(); paint(1 - Math.exp(-dt * 12)); };
  grow(); paint(1); return f;
}

function follicle() {
  const L = [], m = Math.floor(N * .42);
  for (let i = 0; i < m; i++) { const r = Math.sqrt(i / m) * .46, a = i * 2.39996; L.push([.3 + Math.cos(a) * r * 1.12, -.16 + Math.sin(a) * r, G() * .03, .0088]); }
  for (let k = 0; k < 3; k++) for (let i = 0; i < 260; i++) { const a = i / 260 * 6.283, r = .33 + k * .022 + .022 * Math.sin(9 * a); L.push([-.5 + Math.cos(a) * r, .24 + Math.sin(a) * r, 0, .0085]); }
  while (L.length < N) {
    const c = [Math.round((R() * 2 - 1) * 7) / 6.4, Math.round((R() * 2 - 1) * 7) / 6.4];
    if (Math.round(c[1] * 6.4) & 1) c[0] += .078;
    if (Math.hypot((c[0] - .3) / 1.12, c[1] + .16) < .56 || Math.hypot(c[0] + .5, c[1] - .24) < .46 || Math.hypot(...c) > 1.05) continue;
    const a = R() * 6.283; L.push([c[0] + Math.cos(a) * .07, c[1] + Math.sin(a) * .07, 0, .0052]);
  }
  return form(L, { sway: .4, run: (t) => { const r = .3 + .1 * Math.sin(t * .37); return [.3 + Math.cos(t * .5) * r, -.16 + Math.sin(t * .62) * r, .05, .035]; } });
}

// One Life world in four windows, each one averaging larger blocks of cells.
function scales() {
  const c = Math.floor(Math.sqrt(N / 4) / 12) * 12, u = .92 / c, sheets = [1, 3, 6, 12];
  const L = life(c, c), f = blank({ sway: .35, mark: [0, 0, 0, .03] });
  const goal = new Float32Array(N); let clock = 0, quiet = 0;
  sheets.forEach((b, s) => {
    for (let n = 0; n < c * c; n++) {
      const i = n % c, j = Math.floor(n / c), m = (v) => (Math.floor(v / b) * b + b / 2 - c / 2) * u;
      f.p.set([m(i) + (s % 2 ? .53 : -.53), m(j) + (s > 1 ? .53 : -.53), 0, 0], (s * c * c + n) * 4);
    }
  });
  const read = () => sheets.forEach((b, s) => {
    for (let j = 0; j < c; j += b) for (let i = 0; i < c; i += b) {
      let sum = 0; for (let v = 0; v < b; v++) for (let w = 0; w < b; w++) if (L.cells[(j + v) * c + i + w]) sum++;
      goal[s * c * c + j * c + i] = Math.max(.0022, u * b * .46 * Math.sqrt(Math.min(1, sum / b / b * (b > 1 ? 2.2 : 1))));
    }
  });
  const paint = (e) => { for (let n = 0; n < N; n++) f.p[n * 4 + 3] += (goal[n] - f.p[n * 4 + 3]) * e; };
  f.tick = (t, dt) => {
    clock += dt; quiet += dt;
    if (quiet > 1.2) { quiet = 0; L.wake(Math.floor(R() * c), Math.floor(R() * c), 1); }
    if (clock > .18) { clock = 0; L.step(); read(); }
    paint(1 - Math.exp(-dt * 9));
  };
  L.fill(.3); for (let k = 0; k < 12; k++) L.step(); read(); paint(1); return f;
}

function vase() {
  const h = 44, m = Math.floor(N / h), f = blank({ turn: .3, pitch: .28 }); let done = h, wait = 3;
  const shape = (k, a) => { const y = .95 - 1.9 * k / (h - 1), r = (.5 + .2 * Math.sin(y * 2.6 + .8)) * (1 + .13 * Math.cos(6 * a + y * 2.6)); return [Math.cos(a) * r, y, Math.sin(a) * r]; };
  for (let k = 0; k < h; k++) for (let i = 0; i < m; i++) f.p.set([...shape(k, i / m * 6.283), .0068], (k * m + i) * 4);
  f.tick = (t, dt) => {
    if (done < h) done += dt * 6; else if ((wait -= dt) < 0) { done = 4; wait = 4; }
    const e = 1 - Math.exp(-dt * 10);
    for (let n = 0; n < h * m; n++) f.p[n * 4 + 3] += ((n < done * m ? .0068 : 0) - f.p[n * 4 + 3]) * e;
  };
  f.run = (t) => [...shape(Math.min(h - 1, done), done < h ? (done % 1) * 6.283 : t), .035];
  return f;
}

const hill = (a, z) => .24 * Math.sin(a * 2.6 + .6) * Math.cos(z * 2.1) + .13 * Math.sin(a * 5.2 + z * 3) + .05 * Math.cos(z * 8);
function terrain() {
  const L = [], c = Math.round(Math.sqrt(N * 1.5)), r = Math.floor(N / c);
  for (let j = 0; j < r; j++) for (let i = 0; i < c; i++) { const a = -.98 + 1.96 * i / (c - 1), z = -1 + 2 * j / (r - 1); L.push([a, .12 - hill(a, z), z, .0062]); }
  const f = form(L, { pitch: .55, sway: .8 }), base = .0062, path = (t) => [.85 * Math.sin(t * .35), .62 * Math.cos(t * .5)];
  // The ground remembers where the runner has been.
  f.tick = (t, dt) => {
    const [a, z] = path(t), i0 = (a + .98) / 1.96 * (c - 1), j0 = (z + 1) / 2 * (r - 1);
    for (let n = 0; n < c * r; n++) f.p[n * 4 + 3] += (base - f.p[n * 4 + 3]) * dt * .1;
    for (let j = Math.floor(j0); j < j0 + 1; j++) for (let i = Math.floor(i0); i < i0 + 1; i++) if (i >= 0 && j >= 0 && i < c && j < r) f.p[(j * c + i) * 4 + 3] = .0135;
  };
  f.run = (t) => { const [a, z] = path(t); return [a, .08 - hill(a, z), z, .035]; };
  return f;
}

function network() {
  const V = [...Array(54)].map((_, i) => [...ball(i < 6 ? .45 : .6 + R() * .45), i < 6 ? .055 : .018 + R() * .018]), L = [];
  V.forEach((v, i) => {
    for (let k = 0; k < 4; k++) L.push(v);
    V.map((w, j) => [Math.hypot(v[0] - w[0], v[1] - w[1], v[2] - w[2]), j]).sort((a, b) => a[0] - b[0]).slice(1, i < 6 ? 9 : 3).forEach(([, j]) => seg(L, v, V[j], .02, .0042));
  });
  return form(L, { turn: .1, mark: [V[0][0], V[0][1], V[0][2], .06] });
}

// Gray-Scott reaction and diffusion in a round dish: two chemicals, one local rule.
function dish() {
  const c = Math.floor(Math.sqrt(N)), u = 2 / c, f = blank({ sway: .35, mark: [0, 0, 0, .03] });
  let A = new Float32Array(c * c).fill(1), B = new Float32Array(c * c), A2 = A.slice(), B2 = B.slice();
  for (let n = 0; n < c * c; n++) f.p.set([(n % c - c / 2 + .5) * u, (Math.floor(n / c) - c / 2 + .5) * u, 0, 0], n * 4);
  const drop = (i, j) => { for (let v = -2; v < 3; v++) for (let w = -2; w < 3; w++) { const q = (j + v) * c + i + w; if (q >= 0 && q < c * c) B[q] = 1; } };
  const step = () => {
    for (let j = 1; j < c - 1; j++) for (let i = 1; i < c - 1; i++) {
      const q = j * c + i, a = A[q], b = B[q], z = a * b * b;
      A2[q] = a + .2 * (A[q - 1] + A[q + 1] + A[q - c] + A[q + c] - 4 * a) - z + .037 * (1 - a);
      B2[q] = b + .1 * (B[q - 1] + B[q + 1] + B[q - c] + B[q + c] - 4 * b) + z - .097 * b;
    }
    [A, A2, B, B2] = [A2, A, B2, B];
  };
  const paint = () => { for (let n = 0; n < c * c; n++) { const j = n * 4, d = Math.hypot(f.p[j], f.p[j + 1]); f.p[j + 3] = d > .98 ? 0 : .0028 + Math.min(1, B[n] * 3.2) * u * .4; } };
  const h = c >> 1; drop(h, h); drop(h - 9, h + 5); drop(h + 11, h - 7); drop(h + 4, h + 15); drop(h - 13, h - 11);
  f.tick = () => { for (let k = 0; k < 6; k++) step(); paint(); };
  f.poke = () => drop(Math.floor(c * (.3 + R() * .4)), Math.floor(c * (.3 + R() * .4)));
  if (still) for (let k = 0; k < 2500; k++) step();
  paint(); return f;
}

function girih() {
  const L = [], at = (k, r) => [Math.cos(k * Math.PI / 10) * r, Math.sin(k * Math.PI / 10) * r, 0];
  [[.34, 6], [.66, 6], [1, 6], [1, 8]].forEach(([r, s], n) => { for (let k = n === 1 ? 1 : 0; k < 20; k += 2) seg(L, at(k, r), at(k + s, r), .0105, .0066); });
  for (let k = 0; k < 20; k++) seg(L, at(k, 1), at(k + 1, 1), .0105, .0066);
  return form(L, { spread: 1, sway: .5, mark: [0, 0, 0, .05] });
}

function fates() {
  const f = blank({ sway: .7 }), T = new Float32Array(N), O = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) { T[i] = R(); O.set([G(), G(), G(), .006 + R() * .008], i * 4); }
  const at = (v, b) => v < .3 ? [-1 + v / .3 * .85, .06 * Math.sin(v / .3 * 5), 0] : (v = (v - .3) / .7, [-.15 + v * [.85, 1.1, .8][b], [-.75, .04, .72][b] * v ** 1.4, [.4, -.35, .2][b] * v]);
  const set = (t) => {
    for (let i = 0; i < N; i++) {
      const v = (T[i] + t * .022) % 1, q = at(v, i % 3), w = v < .3 ? .06 : .05 + v * .05, o = i * 4;
      f.p[o] = q[0] + O[o] * w; f.p[o + 1] = q[1] + O[o + 1] * w; f.p[o + 2] = q[2] + O[o + 2] * w; f.p[o + 3] = O[o + 3] * clamp(v * 14) * clamp((1 - v) * 14);
    }
  };
  f.tick = set; f.run = (t) => { const v = t * .07; return [...at(v % 1, Math.floor(v) % 3), .04]; };
  set(0); return f;
}

function lung() {
  const L = [];
  const go = (p, d, l, s, k) => {
    const e = [p[0] + d[0] * l, p[1] + d[1] * l, p[2] + d[2] * l]; seg(L, p, e, .012, s);
    if (k === 7) { L.push([...e, .013], [...e, .013]); return; }
    const a = R() * 3.14, b = k ? .62 : .9, u = k ? [Math.cos(a), 0, Math.sin(a)] : [1, 0, 0];
    for (const g of [-1, 1]) { const n = [d[0] + u[0] * b * g, d[1] * (k ? 1 : .8), d[2] + u[2] * b * g], h = Math.hypot(...n); go(e, n.map((v) => v / h), l * (k ? .8 : .85), s * .8, k + 1); }
  };
  go([0, -1.05, 0], [0, 1, 0], .46, .024, 0);
  const M = Math.max(...L.map((p) => Math.hypot(p[0], p[2])));
  L.forEach((p) => { p[0] *= .95 / M; p[2] *= .95 / M; });
  return form(L, { turn: .18, spread: 1, mark: [0, -1.05, 0, .04], breathe: (t) => 1 + .035 * Math.sin(t * 1.3) });
}

async function code() {
  const img = new Image(); img.src = 'images/contact-qr.svg';
  try { await img.decode(); } catch { return girih(); }
  const c = document.createElement('canvas'); c.width = c.height = 410;
  const g = c.getContext('2d'); g.drawImage(img, 0, 0, 410, 410);
  const d = g.getImageData(0, 0, 410, 410).data, L = [], u = 1.8 / 33;
  for (let y = 4; y < 37; y++) for (let i = 4; i < 37; i++) if (d[((y * 10 + 5) * 410 + i * 10 + 5) * 4] < 128) for (let k = 0; k < 4; k++) L.push([(i - 20.25 + (k & 1) * .5) * u, (y - 20.25 + (k >> 1) * .5) * u, 0, u * .262]);
  return form(L, { sway: 0, square: true, mark: [-16.25 * u, -16.25 * u, 0, u * .26] });
}

const F = [openWorld(), ruleWorld(), follicle(), scales(), vase(), terrain(), network(), dish(), girih(), fates(), lung(), await code()];

/* ---------- Scroll position as a continuous scene number ---------- */
const mids = () => steps.map((e) => { const r = e.getBoundingClientRect(); return r.top + r.height / 2; });
function track() {
  if (scrollY <= 0) return 0;
  const m = mids(), probe = innerHeight / 2;
  for (let i = 0; i < last; i++) if (probe < m[i + 1]) return i + clamp((probe - m[i]) / (m[i + 1] - m[i]));
  return last;
}
function goTo(v, behavior = still ? 'instant' : 'smooth') {
  const m = mids(), i = Math.min(last - 1, Math.floor(v));
  scrollTo({ top: Math.max(0, scrollY + mix(m[i], m[i + 1], v - i) - innerHeight / 2), behavior });
}

/* ---------- What Mirza says ---------- */
const wide = innerWidth > 1100;
let T = 0, q = 0, word = '';
const quote = () => `“${word}”`;
const opening = () => {
  if (!world.alive) return wide ? 'I am Mirza, Arash’s assistant. Give me a word and I will grow a world.' : T < 3.2 && !still ? 'I am Mirza, Arash’s assistant.' : 'Give me a word and I will grow a world.';
  return world.age < 5 ? `${quote()}. Now watch.` : world.age < 13 ? `Law ${world.L.law}. Nobody drew this.` : 'The same word will never do that twice.';
};
const says = [
  opening,
  () => word ? `You gave me ${quote()}. This one began with a single cell. Rule ${F[1].rule}.` : `One cell and one rule. This is rule ${F[1].rule}.`,
  'No cell in here has seen the whole tissue.',
  'One world, seen from four distances.',
  'One thin layer. Then another.',
  'Some paths exist because someone ran them.',
  'A gene means little without its neighbors.',
  'Repeat the same small step. The pattern comes back.',
  'One line, turned and repeated.',
  'The same start. Several futures.',
  'One instruction: split in two. Repeat.',
  () => word ? `It began with ${quote()}. Scan this to keep going.` : 'Scan it. This is a grid of cells, too.'
];

/* ---------- The small game: every scene hides one blue cell, and Mirza keeps the ones you catch ---------- */
const KEY = 'mirza-cells';
let kept = new Set(); try { kept = new Set(JSON.parse(localStorage.getItem(KEY)) || []); } catch { /* storage is off */ }
const mark = { x: -999, y: -999, dx: 0, dy: 0 }, gifts = [];
const all = () => kept.size >= steps.length;
function keep(byKey) {
  const i = Math.round(q); if (kept.has(i) || Math.abs(q - i) > .3) return false;
  kept.add(i); try { localStorage.setItem(KEY, JSON.stringify([...kept])); } catch { /* storage is off */ }
  gifts.push({ x: mark.x, y: mark.y, t: 0 }); mirza.jump(520); mirza.mark(i); mirza.setLight(kept.size / steps.length);
  const n = kept.size, t = n === 1 ? 'You caught a blue cell. There is one in every scene.' : all() ? 'All twelve! Go back to the start and give me one more word.' : `${n} of ${steps.length}. I will remember this one.`;
  mirza.speak(t, all() ? 9 : 4); mirza.announce(t); if (byKey) mirza.el.focus({ preventScroll: true }); return true;
}

mirza = wakeMirza({
  settle: true,
  arrows: true,
  stops: steps.map((e, i) => ({ name: e.dataset.name, label: e.dataset.stop, href: '#' + e.id, at: () => i / last })),
  progress: () => track() / last,
  goTo: (p, b) => goTo(p * last, b),
  says: (m) => { if (m.mode === 'held' && m.lift > 50) return q < .5 ? 'Every place I touch becomes a cell.' : 'Drop me in. The shape will find its way back.'; const s = says[Math.round(q)]; return typeof s === 'function' ? s() : s; },
  drop: (a, b) => { if (Math.hypot(a - mark.x, b - mark.y) < 70 && keep()) return; shock(a, b); },
  lift: (a, b) => { if (q < .5 && Math.hypot(a - trail[0], b - trail[1]) > 34) { trail[0] = a; trail[1] = b; if (!world.alive) begin(''); world.plant(a, b); } },
  tap: (byKey) => { if (byKey && keep(true)) return; if (q < .4 && !world.alive) return begin(''); if (!kept.has(Math.round(q))) mirza.speak('Can you catch the blue cell for me?', 3.5); }
});
const trail = [0, 0];
kept.forEach((i) => mirza.mark(i)); mirza.setLight(kept.size / steps.length);

// The question that starts the world. The word stays in this browser tab.
const ask = document.createElement('form'); ask.className = 'ask';
ask.innerHTML = '<label class="sr" for="seed-word">A word for Mirza</label><input id="seed-word" type="text" maxlength="12" placeholder="any word" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"><button type="submit">Start</button>';
mirza.ground.append(ask); const box = $('input', ask), press = $('button', ask);
const own = ['memory', 'neighbor', 'tissue', 'river', 'lung', 'signal', 'city', 'seed'];
function begin(t) {
  word = t.trim().slice(0, 12); if (!word) { word = own[Math.floor(Math.random() * own.length)]; mirza.speak(`Then I will choose: ${quote()}.`, 2.6); }
  mirza.jump(); world.start(word, all()); box.value = ''; press.textContent = 'Again'; box.placeholder = 'another word';
}
ask.addEventListener('submit', (e) => { e.preventDefault(); box.blur(); begin(box.value); });
function placeAsk() {
  const on = q < .4 && mirza.mode === 'walk' && (!world.alive || world.age > 5) && (wide || still || T > 3.2 || world.alive);
  if (ask.hidden === on) ask.hidden = !on;
  if (on) ask.style.transform = `translateX(${(small ? mirza.x + 36 : mirza.sayX + mirza.sayW + 18).toFixed(1)}px)`;
}

/* ---------- Touching the scenes ---------- */
const P = { x: -999, y: -999, sx: -999, sy: -999, nx: 0, ny: 0, k: 0 }, waves = [];
function shock(a, b) {
  if (q < .6) { if (!world.alive) begin(''); else world.plant(a, b); return; }
  waves.push({ x: a, y: b, r: 0 }); if (Math.round(q) === 1) F[1].next(); if (Math.round(q) === 7) F[7].poke();
}
const close = (a, b, d) => !kept.has(Math.round(q)) && Math.hypot(a - mark.x, b - mark.y) < d;
addEventListener('pointermove', (e) => {
  P.nx = e.clientX / innerWidth - .5; P.ny = e.clientY / innerHeight - .5; if (e.pointerType === 'touch') return;
  P.x = e.clientX; P.y = e.clientY; document.documentElement.classList.toggle('near-cell', close(P.x, P.y, 34));
}, { passive: true });
document.documentElement.addEventListener('pointerleave', () => { P.x = P.y = -999; });
addEventListener('click', (e) => {
  if (e.target.closest('a,button,[role=slider],.site-menu,.ground')) return;
  if (close(e.clientX, e.clientY, small ? 46 : 36) && keep()) return;
  if (!e.target.closest('p,h1,h2') && (!small || e.clientY < H)) shock(e.clientX, e.clientY);
});

/* ---------- Drawing ---------- */
const rnd = new Float32Array(N * 3).map(() => R() * 2 - 1);
function size() {
  const w = cv.clientWidth, h = cv.clientHeight; mirza.layout();
  if (w === W && h === H) return;
  [x, W, H] = fit(cv); const top = $('.site-header').offsetHeight + (small ? 0 : 10);
  F[0].build(0, top, W, small ? H - 6 : Math.max(top + 160, $('.scene-open h1').getBoundingClientRect().top + scrollY - 26));
}
const sway = [0, 0];
const place = (i) => {
  if (i === 0) return [world.x + world.w / 2, world.y + world.r * world.cell / 2, world.h / 2];
  const s = small ? [.5, .56, .38] : steps[i].classList.contains('right') ? [.27, .48, .355] : [.71, .48, .355];
  return [s[0] * W, s[1] * H, Math.min(s[2] * H, W * (small ? .42 : .25))];
};
const spin = (f, k) => { const y = f.turn * T + (q - k) * (f.turn ? 1.4 : f.sway) + sway[0] * f.sway * 2 + (f.turn ? 0 : Math.sin(T * .5) * f.sway * .35), p = f.pitch + sway[1] * f.sway; return [Math.cos(y), Math.sin(y), Math.cos(p), Math.sin(p)]; };

function cells(dt) {
  const i = Math.min(last - 1, Math.floor(q)), m = clamp((q - i - .18) / .64), A = F[i], B = F[i + 1];
  if (!still) { if (m < 1) A.tick?.(T, dt); if (m > 0) B.tick?.(T, dt); }
  const pa = place(i), pb = place(i + 1), e = smooth(m), cx = mix(pa[0], pb[0], e), cy = mix(pa[1], pb[1], e), r = mix(pa[2] * (A.breathe?.(T) || 1), pb[2] * (B.breathe?.(T) || 1), e);
  const ra = spin(A, i), rb = spin(B, i + 1), sq = (A.square && m < .45) || (B.square && m > .72), a = A.p, b = B.p;
  // Whatever touches the cells pushes them aside; they return on their own.
  const push = [];
  if (q > .35 && !sq && P.k > .01) push.push([P.sx, P.sy, 70, 30 * P.k]);
  if (mirza.lift > 50 && q > .35) push.push([mirza.x, mirza.head()[1] + 24, 105, 70]);
  const O = [0, 0, 0];
  const dot = (ax, ay, az, as, bx, by, bz, bs, k, n1, n2, n3) => {
    let X = ax * ra[0] + az * ra[1], Z = az * ra[0] - ax * ra[1], Y = ay * ra[2] - Z * ra[3]; Z = ay * ra[3] + Z * ra[2];
    let U = bx * rb[0] + bz * rb[1], Q = bz * rb[0] - bx * rb[1], V = by * rb[2] - Q * rb[3]; Q = by * rb[3] + Q * rb[2];
    const s = Math.sin(Math.PI * k) * .42; X = mix(X, U, k) + n1 * s; Y = mix(Y, V, k) + n2 * s; Z = mix(Z, Q, k) + n3 * s;
    const f = 3.4 / (3.4 - Z); let px = cx + X * r * f, py = cy + Y * r * f;
    for (const h of push) { const dx = px - h[0], dy = py - h[1], d = Math.hypot(dx, dy); if (d < h[2] && d > .01) { const g = (1 - d / h[2]) * h[3] / d; px += dx * g; py += dy * g; } }
    for (const w of waves) { const dx = px - w.x, dy = py - w.y, d = Math.hypot(dx, dy), g = Math.abs(d - w.r); if (g < 80 && d > .01) { const z = (1 - g / 80) * 30 * (1 - w.r / 900) / d; px += dx * z; py += dy * z; } }
    O[0] = px; O[1] = py; O[2] = mix(as, bs, k) * r * f * (1 - s * .6);
  };
  x.clearRect(0, 0, W, H);
  // A code reads best dark on light, so the QR scene gets a pale sheet in the dark theme.
  const sheet = color.light ? 0 : B.square ? smooth((m - .5) / .22) : A.square ? smooth((.5 - m) / .22) : 0;
  if (sheet > 0) { const w = r * 1.0; x.globalAlpha = sheet; x.fillStyle = '#dde2e4'; x.fillRect(cx - w, cy - w, w * 2, w * 2); x.globalAlpha = 1; }
  const live = i === 0 && m < .6 ? world.L.cells : null, ink = sheet > .5 ? '#10171c' : color.text;
  for (let pass = 1; pass < (live ? 4 : 2); pass++) {
    x.fillStyle = pass > 1 ? tint(pass) : ink; x.beginPath();
    for (let n = 0; n < N; n++) {
      const j = n * 4; if (live && (n < live.length && live[n] > 1 ? live[n] : 1) !== pass) continue;
      const k = still ? Math.round(m) : smooth(m * 1.45 - (rnd[n * 3] * .5 + .5) * .45);
      dot(a[j], a[j + 1], a[j + 2], a[j + 3], b[j], b[j + 1], b[j + 2], b[j + 3], k, rnd[n * 3], rnd[n * 3 + 1], rnd[n * 3 + 2]);
      const s = O[2], X = O[0], Y = O[1]; if (s < .16) continue;
      if (sq || s < .9) x.rect(X - s, Y - s, s * 2, s * 2); else { x.moveTo(X + s, Y); x.arc(X, Y, s, 0, 6.284); }
    }
    x.fill();
  }
  if (live && m < .2) world.flying(x);
  // The blue cell. It shies away from the pointer a little, and stays as a ring once caught.
  const ma = A.run?.(T) || A.mark, mb = B.run?.(T) || B.mark; dot(...ma, ...mb, e, 0, 0, 0);
  const near = Math.round(q), had = kept.has(near), px = O[0] + mark.dx - P.x, py = O[1] + mark.dy - P.y, d = Math.hypot(px, py), run = !had && !sq && !still && d < 85 && d > 1 ? (1 - d / 85) * 330 * dt : 0;
  mark.dx = clamp((mark.dx + px / (d || 1) * run) * Math.exp(-dt * 1.4), -60, 60); mark.dy = clamp((mark.dy + py / (d || 1) * run) * Math.exp(-dt * 1.4), -60, 60);
  mark.x = O[0] + mark.dx; mark.y = O[1] + mark.dy;
  const s = O[2], z = s * (1 + .12 * Math.sin(T * 2.4)); x.fillStyle = x.strokeStyle = color.cell; x.beginPath();
  if (sq) x.rect(mark.x - s, mark.y - s, s * 2, s * 2); else x.arc(mark.x, mark.y, had ? Math.max(3, z * .8) : z, 0, 6.284);
  if (had && !sq) { x.lineWidth = 2; x.stroke(); } else x.fill();
  for (let k = gifts.length; k--;) {
    const g = gifts[k], h = mirza.head(), t = smooth((g.t += dt) / .75); if (g.t > .75) { gifts.splice(k, 1); continue; }
    x.beginPath(); x.arc(mix(g.x, h[0], t), Math.min(mix(g.y, h[1], t) - Math.sin(Math.PI * t) * 70, H - 4), 8 - t * 4, 0, 6.284); x.fill();
  }
}

function frame(dt) {
  if (!still) T += dt;
  q += (track() - q) * (still ? 1 : 1 - Math.exp(-dt * 7));
  sway[0] += (P.nx - sway[0]) * .05; sway[1] += (P.ny - sway[1]) * .05;
  if (P.sx < -900) { P.sx = P.x; P.sy = P.y; } P.sx += (P.x - P.sx) * .2; P.sy += (P.y - P.sy) * .2; P.k += ((P.x > -900 ? 1 : 0) - P.k) * .1;
  if (still) waves.length = 0; for (let i = waves.length; i--;) if ((waves[i].r += dt * 900) > 900) waves.splice(i, 1);
  mirza.update(dt, T); placeAsk(); cells(dt);
}
await document.fonts?.ready; size(); q = track();
addEventListener('resize', size); run(frame);
