// One world of cells. The same few thousand points become every scene on the page.
const $ = (s, r = document) => r.querySelector(s);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };

const small = innerWidth <= 800;
const N = small ? 3400 : 5800;
const INK = '#10171c', BLUE = '#1a3cff', WARM = '#d9481c';
let seed = 7;
const R = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const G = () => Math.sqrt(-2 * Math.log(R() + 1e-6)) * Math.cos(6.283 * R());

const cv = $('#world'), x = cv.getContext('2d');
const steps = [...document.querySelectorAll('.scene')], last = steps.length - 1;
let W, H, field = { x0: 0, y0: 0, x1: 1, y1: 1 };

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

// Conway's Life with two colours: a newborn cell takes the colour most of its parents had.
function life(c, r) {
  let a = new Uint8Array(c * r), b = new Uint8Array(c * r);
  const at = (i, j) => ((j + r) % r) * c + (i + c) % c;
  return {
    get cells() { return a; },
    fill(d) { for (let i = 0; i < a.length; i++) a[i] = R() < d ? 1 : 0; },
    wake(i, j, k = 2) { for (const [u, v] of [[0, 0], [0, -1], [1, -1], [-1, 0], [0, 1]]) a[at(i + u, j + v)] = k; },
    step() {
      for (let j = 0; j < r; j++) for (let i = 0; i < c; i++) {
        let n = 0, w = 0;
        for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) if (u || v) { const k = a[at(i + u, j + v)]; if (k) { n++; if (k === 2) w++; } }
        const me = a[j * c + i];
        b[j * c + i] = n === 3 ? (me || (w > 1 ? 2 : 1)) : n === 2 ? me : 0;
      }
      [a, b] = [b, a];
    }
  };
}

function openWorld() {
  const f = blank({ sway: 0, warm: new Uint8Array(N), mark: [0, 0, 0, .04] });
  let c, r, L, clock = 0, quiet = 2.5, cell;
  f.build = () => {
    const w = field.x1 - field.x0, h = field.y1 - field.y0, u = h / 2;
    cell = Math.max(Math.sqrt(w * h / N) * 1.005, 7);
    c = Math.ceil(w / cell); r = Math.floor(h / cell);
    while (c * r > N) { cell *= 1.01; c = Math.ceil(w / cell); r = Math.floor(h / cell); }
    L = life(c, r); L.fill(.24); for (let k = 0; k < 40; k++) L.step();
    for (const [a, b] of [[.08, .7], [.2, .35], [.34, .6]]) L.wake(Math.floor(c * a), Math.floor(r * b));
    for (let k = 0; k < 7; k++) L.step();
    f.p.fill(0);
    for (let n = 0; n < N; n++) {
      const i = n % c, j = Math.floor(n / c);
      if (j < r) f.p.set([((i + .5) * cell - w / 2) / u, ((j + .5) * cell - r * cell / 2) / u, 0, 0], n * 4);
      else f.p.set([0, 0, 0, 0], n * 4);
    }
    paint(1);
  };
  const paint = (e) => {
    const u = (field.y1 - field.y0) / 2, on = cell * .4 / u, off = .85 / u, a = L.cells;
    for (let n = 0; n < c * r; n++) { const j = n * 4 + 3, k = a[n]; f.p[j] += ((k ? on : off) - f.p[j]) * e; if (k) f.warm[n] = k - 1; }
  };
  f.tick = (t, dt) => {
    clock += dt; quiet += dt;
    if (clock > .13) { clock = 0; L.step(); }
    if (quiet > 4) { // MEMO adds an orange cell or two; the world adds its own.
      quiet = 0; L.wake(Math.floor(R() * c), Math.floor(R() * r), 1);
      L.wake(Math.floor((M.x / W + .04 + R() * .3) * c), Math.floor(r * (.35 + R() * .5)));
    }
    paint(1 - Math.exp(-dt * 14));
  };
  f.wake = (px, py) => {
    if (px < field.x0 || px > field.x1 || py < field.y0 || py > field.y1) return false;
    L.wake(Math.floor((px - field.x0) / cell), Math.floor((py - field.y0) / cell)); return true;
  };
  f.run = (t) => [Math.sin(t * .11) * .8 * (field.x1 - field.x0) / (field.y1 - field.y0), Math.sin(t * .23) * .7, 0, small ? .045 : .035];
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
const says = [
  () => touched ? 'You started the orange ones. Nobody steers them now.' : 'I am MEMO. Scroll, or drag me along.',
  () => `Rule ${F[1].rule}. One cell, one rule, row after row.`,
  'No cell in here has seen the whole tissue.',
  'One world, seen from four distances.',
  'One thin layer. Then another.',
  'Some paths exist because someone ran them.',
  'A gene means little without its neighbors.',
  'Repeat the same small step. The pattern comes back.',
  'One line, turned and repeated.',
  'The same start. Several futures.',
  'One instruction: split in two. Repeat.',
  'Scan it. This is a grid of cells, too.'
];
let touched = false;

/* ---------- Scroll position as a continuous scene number ---------- */
const mids = () => steps.map((s) => { const r = s.getBoundingClientRect(); return r.top + r.height / 2; });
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

/* ---------- The ground: a map of the page, with MEMO walking on it ---------- */
const names = steps.map((s) => s.dataset.name);
const ground = document.createElement('div');
ground.className = 'ground';
ground.innerHTML = `<div class="ground-line"></div><nav aria-label="Places on this page">${steps.map((s, i) => `<a href="#${s.id}" data-i="${i}" ${s.dataset.stop ? '' : 'class="minor"'} aria-label="${names[i]}"><span>${s.dataset.stop || names[i]}</span></a>`).join('')}</nav>
<p class="memo-says" aria-hidden="true"></p>
<div class="memo" role="slider" tabindex="0" aria-label="MEMO. Move to another part of the page" aria-orientation="horizontal" aria-valuemin="1" aria-valuemax="${steps.length}" aria-valuenow="1">
<svg viewBox="0 0 44 50" aria-hidden="true"><g class="legs" stroke="${INK}" stroke-width="3.6" stroke-linecap="round" fill="none"><path/><path/></g>
<g class="top"><path d="M22 12V6" stroke="${INK}" stroke-width="2.2"/><circle cx="22" cy="4.4" r="3" fill="${BLUE}"/><rect x="7" y="11" width="30" height="26" rx="7" fill="${WARM}"/><rect x="11.5" y="16.5" width="21" height="11.5" rx="5.75" fill="${INK}"/><g class="eyes" fill="#f4efe6"><rect x="16.6" y="19.6" width="2.9" height="5.2" rx="1.45"/><rect x="24.5" y="19.6" width="2.9" height="5.2" rx="1.45"/></g></g></svg></div>`;
$('.home-world').append(ground);
document.body.classList.add('has-memo');
const memo = $('.memo', ground), legs = [...ground.querySelectorAll('.legs path')], topG = $('.top', ground), eyes = $('.eyes', ground), say = $('.memo-says', ground), stops = [...ground.querySelectorAll('nav a')];
const M = { x: 0, lift: 0, vy: 0, dx: 0, phase: 0, face: 1, mode: 'walk', idle: 0, off: 0 };
let pad, lineY, sayW = 0, sayText = '', sayH = 0, now = -1;
const spot = (v) => pad + v / last * (W2 - 2 * pad);
let W2 = innerWidth;

function talk(q) {
  const i = Math.round(q), s = says[i], t = M.mode === 'held' && M.lift > 50 ? 'Drop me in. The shape will find its way back.' : typeof s === 'function' ? s() : s;
  if (t !== sayText) { sayText = t; say.textContent = t; sayW = say.offsetWidth; sayH = say.offsetHeight; }
  if (i !== now) {
    now = i; memo.setAttribute('aria-valuenow', i + 1); memo.setAttribute('aria-valuetext', names[i]);
    stops.forEach((a, k) => k === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  }
}

memo.addEventListener('pointerdown', (e) => {
  e.preventDefault(); memo.focus({ preventScroll: true }); memo.setPointerCapture(e.pointerId);
  M.mode = 'held'; M.moved = 0; M.vy = 0; M.from = [e.clientX, e.clientY]; M.off = e.clientX - M.x;
});
memo.addEventListener('pointermove', (e) => {
  if (M.mode !== 'held') return;
  M.moved = Math.max(M.moved, Math.hypot(e.clientX - M.from[0], e.clientY - M.from[1]));
  if (M.moved < 5) return;
  const nx = clamp(e.clientX - M.off, 24, W2 - 24); M.phase += Math.abs(nx - M.x) / 7; if (nx !== M.x) M.face = Math.sign(nx - M.x); M.x = nx;
  M.lift = clamp(M.from[1] - e.clientY - 14, 0, lineY - 60);
  if (M.lift < 50) goTo(clamp((M.x - pad) / (W2 - 2 * pad)) * last, 'instant');
});
const release = () => {
  if (M.mode !== 'held') return;
  if (M.moved < 5) return jump();
  M.mode = M.lift > 0 ? 'fall' : 'walk'; M.vy = 0;
  if (M.lift > 50) shock(M.x, lineY - M.lift - 25);
};
memo.addEventListener('pointerup', release);
memo.addEventListener('pointercancel', release);
function jump() { M.mode = 'fall'; M.vy = 430; M.idle = 0; if (still) { M.mode = 'walk'; return; } M.pop = true; }
const pace = (d) => goTo(clamp(Math.round(track()) + d, 0, last));
addEventListener('keydown', (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey || e.target.closest?.('input,textarea,select,[contenteditable]') || document.body.classList.contains('menu-open')) return;
  const on = e.target === memo;
  if (e.key === 'ArrowRight') pace(1); else if (e.key === 'ArrowLeft') pace(-1);
  else if (on && (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowUp')) jump();
  else if (on && e.key === 'Home') goTo(0); else if (on && e.key === 'End') goTo(last);
  else return;
  e.preventDefault();
});
stops.forEach((a, i) => a.addEventListener('click', (e) => { e.preventDefault(); goTo(i); history.replaceState(null, '', i ? a.hash : location.pathname); }));

/* ---------- Touching the world ---------- */
const P = { x: -999, y: -999, sx: -999, sy: -999, nx: 0, ny: 0, k: 0, wx: 0, wy: 0 }, waves = [];
function shock(a, b) {
  waves.push({ x: a, y: b, r: 0 });
  if (q < .6 && F[0].wake(a, b)) { touched = true; F[0].wake(a + 60, b - 20); F[0].wake(a - 60, b + 10); }
  if (Math.round(q) === 1) F[1].next(); if (Math.round(q) === 7) F[7].poke();
}
addEventListener('pointermove', (e) => {
  P.nx = e.clientX / innerWidth - .5; P.ny = e.clientY / innerHeight - .5;
  if (e.pointerType === 'touch') return;
  P.x = e.clientX; P.y = e.clientY;
  if (q < .3 && Math.hypot(P.x - P.wx, P.y - P.wy) > 38 && !ground.contains(e.target)) { P.wx = P.x; P.wy = P.y; if (F[0].wake(P.x, P.y)) touched = true; }
}, { passive: true });
document.documentElement.addEventListener('pointerleave', () => { P.x = P.y = -999; });
addEventListener('click', (e) => { if (!e.target.closest('a,button,[role=slider],.site-menu,.ground,p,h1,h2')) shock(e.clientX, e.clientY); });

/* ---------- Drawing ---------- */
const rnd = new Float32Array(N * 3).map(() => R() * 2 - 1);
function size() {
  const d = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight, first = W !== w || H !== h;
  W2 = document.documentElement.clientWidth; W = w; H = h;
  pad = Math.max(30, W2 * .05); const g = ground.getBoundingClientRect(); lineY = g.top + $('.ground-line', ground).offsetTop;
  stops.forEach((a, i) => { a.style.left = spot(i) + 'px'; });
  sayText = '';
  if (!first) return;
  cv.width = w * d; cv.height = h * d; x.setTransform(d, 0, 0, d, 0, 0);
  const top = $('.site-header').offsetHeight + (small ? 0 : 10);
  field = { x0: 0, x1: W, y0: top, y1: small ? H - 6 : Math.max(top + 160, $('.scene-open h1').getBoundingClientRect().top + scrollY - 26) };
  F[0].build();
}
let q = 0, sway = [0, 0], T = 0, then = 0;
const place = (i) => {
  if (i === 0) return [W / 2, (field.y0 + field.y1) / 2, (field.y1 - field.y0) / 2];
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
  if (M.lift > 50 && q > .35) push.push([M.x, lineY - M.lift - 22, 105, 70]);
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
  const warm = A.warm && m < .6 ? A.warm : null;
  for (let pass = 0; pass < (warm ? 2 : 1); pass++) {
    x.fillStyle = pass ? WARM : INK; x.beginPath();
    for (let n = 0; n < N; n++) {
      const j = n * 4; if (warm && (warm[n] && a[j + 3] * r > 1.2 ? 1 : 0) !== pass) continue;
      const k = still ? Math.round(m) : smooth(m * 1.45 - (rnd[n * 3] * .5 + .5) * .45);
      dot(a[j], a[j + 1], a[j + 2], a[j + 3], b[j], b[j + 1], b[j + 2], b[j + 3], k, rnd[n * 3], rnd[n * 3 + 1], rnd[n * 3 + 2]);
      const s = O[2], X = O[0], Y = O[1]; if (s < .16) continue;
      if (sq || s < .9) x.rect(X - s, Y - s, s * 2, s * 2); else { x.moveTo(X + s, Y); x.arc(X, Y, s, 0, 6.284); }
    }
    x.fill();
  }
  const ma = A.run?.(T) || A.mark, mb = B.run?.(T) || B.mark; dot(...ma, ...mb, e, 0, 0, 0);
  x.fillStyle = BLUE; x.beginPath(); const s = O[2]; sq ? x.rect(O[0] - s, O[1] - s, s * 2, s * 2) : x.arc(O[0], O[1], s * (1 + .12 * Math.sin(T * 2.4)), 0, 6.284); x.fill();
}

function walk(dt) {
  const goal = spot(track()), before = M.x;
  if (M.mode === 'fall') {
    M.vy -= 1500 * dt; M.lift += M.vy * dt;
    if (M.lift <= 0) { M.lift = 0; M.land = 1; M.mode = 'walk'; if (M.pop || M.vy < -500) shock(M.x, lineY - 30); M.pop = false; }
  }
  if (M.mode === 'walk') M.x += clamp((goal - M.x) * (still ? 1 : 1 - Math.exp(-dt * 8)), -1500 * dt - (still ? 1e4 : 0), 1500 * dt + (still ? 1e4 : 0));
  const v = M.x - before; if (M.mode === 'walk' && Math.abs(v) > .05) { M.phase += Math.abs(v) / 6.5; M.face = Math.sign(v); }
  const go = M.mode === 'walk' ? clamp(Math.abs(v) / dt / 90) : 0; M.go = mix(M.go || 0, go, .3);
  M.idle = go > .05 || M.mode !== 'walk' ? 0 : M.idle + dt; M.land = (M.land || 0) * Math.exp(-dt * 9);
  const sit = smooth((M.idle - 14) / .8) * 6, air = M.lift > 2, bob = Math.abs(Math.sin(M.phase)) * 1.8 * M.go, low = sit + M.land * 5;
  legs.forEach((l, k) => {
    const a = M.phase + k * Math.PI, hx = k ? 27.5 : 16.5, fx = air ? Math.sin(T * 9 + k * 2) * 2.5 : Math.sin(a) * 6 * M.go * M.face + (k ? 1 : -1) * low * .6, fy = air ? 1.5 : -Math.max(0, Math.cos(a)) * 4 * M.go;
    l.setAttribute('d', `M${hx} ${34 + low - bob}L${(hx + fx).toFixed(1)} ${(47.6 + fy).toFixed(1)}`);
  });
  topG.setAttribute('transform', `translate(0 ${(low - bob).toFixed(1)}) rotate(${(M.go * M.face * 5).toFixed(1)} 22 37)`);
  const near = M.go < .1 && P.x > -900, ex = near ? clamp((P.x - M.x) / 160, -1, 1) * 3.4 : M.face * 3.2 * clamp(M.go + .3), ey = near ? clamp((P.y - lineY + M.lift) / 300, -1, 0) * 1.6 : 0, blink = T % 4.1 < .12 ? .12 : 1;
  eyes.setAttribute('transform', `translate(${ex.toFixed(1)} ${(ey + 22.2 * (1 - blink)).toFixed(1)}) scale(1 ${blink})`);
  memo.style.transform = `translate(${M.x.toFixed(1)}px,${(-M.lift).toFixed(1)}px)`;
  const right = M.x < W2 * .52, sx = right ? M.x + 36 : M.x - 36 - sayW;
  say.style.transform = `translate(${clamp(sx, 12, W2 - sayW - 12).toFixed(1)}px,${(-sayH / 2).toFixed(1)}px)`;
  if (q < .5 && M.lift > 50 && Math.hypot(M.x - P.wx, M.lift - P.wy) > 34) { P.wx = M.x; P.wy = M.lift; if (F[0].wake(M.x, lineY - M.lift - 22)) touched = true; }
}

function frame(ms) {
  const dt = clamp((ms - then) / 1000, .001, .05); then = ms; T = still ? 0 : T + dt;
  q += (track() - q) * (still ? 1 : 1 - Math.exp(-dt * 7));
  sway[0] += (P.nx - sway[0]) * .05; sway[1] += (P.ny - sway[1]) * .05;
  if (P.sx < -900) { P.sx = P.x; P.sy = P.y; } P.sx += (P.x - P.sx) * .2; P.sy += (P.y - P.sy) * .2; P.k += ((P.x > -900 ? 1 : 0) - P.k) * .1;
  for (let i = waves.length; i--;) if ((waves[i].r += dt * 900) > 900) waves.splice(i, 1);
  talk(q); walk(dt); cells(dt);
}
size(); q = track(); M.x = spot(q);
if (still) { let due = 0; const once = () => { if (!due) due = requestAnimationFrame((t) => { due = 0; waves.length = 0; frame(t); }); }; ['scroll', 'pointermove', 'pointerup', 'keydown'].forEach((n) => addEventListener(n, once, { passive: true })); addEventListener('resize', () => { size(); once(); }); once(); }
else { addEventListener('resize', size); const loop = (t) => { frame(t); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
document.fonts?.ready.then(() => { W = 0; size(); if (still) frame(0); });
