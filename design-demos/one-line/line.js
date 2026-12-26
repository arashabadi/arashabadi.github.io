// The whole page is one line, and a small robot walks it as you scroll. Everything is measured in blocks.
// s is how far he has come. Each stretch of the line knows where it is, which way is up, and how high the ground is.
import { MOUSTACHE } from './robot.js';
const $ = (q) => document.querySelector(q), cv = $('#world'), x = cv.getContext('2d'), still = matchMedia('(prefers-reduced-motion: reduce)').matches, PI = Math.PI;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };

/* ---------- Ground ---------- */
const TOP = 14, APEX = 142, ROWS = 32, RIGHT = APEX + ROWS, BASE = TOP - ROWS, LUNG = -46, DEEP = 26, UNDER = LUNG - DEEP, LOW = UNDER - 28, EDGE = 240, HOLE = 104;
const HILL = [[-99, 0], [50, 1], [53, 2], [55, 4], [58, 6], [61, 8], [64, 10], [69, 8], [71, 6], [74, 5], [84, 6], [86, 8], [88, 10], [90, 12], [96, 10], [103, 12], [105, 14], [109, TOP]];
const COUNT = [[0, 0], [86, 2], [89, 5], [92, 3], [95, 6], [98, 4], [101, 1], [104, 0], [110, 4], [113, 5], [116, 3], [119, 4], [122, 0]]; // cells in columns, then four books
const HANG = [[0, 0], [16, 3], [22, 2], [24, 3], [30, 0], [72, 2], [73, 4], [75, 5], [78, 3], [79, 1], [81, 3], [82, 5], [85, 4], [87, 2], [88, 0], [100, 1], [104, 2], [108, 3], [112, 0]]; // a book, two lungs, three steps
const PARK = [[0, 0], [24, 1], [26, 2], [31, 1], [33, 0]];
const step = (list, v) => { let h = 0; for (const [a, y] of list) if (v >= a) h = y; return h; };
const gaps = [[33, 35], [78, 80], [119, 121]].map(([a, b]) => ({ a, b, seen: false, mended: false }));
const left = new Map(), paint = new Set(); let bare = false; // what the visitor left behind, and the view without it
const more = (n, c) => bare ? 0 : left.get(n + c) || 0;
const land = (c) => c < APEX ? step(HILL, c) + more('A', c) : TOP - (c - APEX);
const slide = (from, to) => (k, y, n) => { const t = k / n, a = PI + PI * smooth(t / .55), c = mix(from - 1.6, to + 1.6, t * t * (2 - t)); return [HOLE - Math.sin(a) * 1.6 + Math.sin(a) * y, c - Math.cos(a) * 1.6 + Math.cos(a) * y, a]; };
// name, length, height of the ground at k, place of a point y above it
const parts = [
  ['A', RIGHT, land, (k, y) => [k, y, 0]],
  ['t', 3, () => .5, (k, y) => { const a = k / 3 * PI; return [RIGHT + Math.sin(a) * y, BASE + .5 + Math.cos(a) * y, a]; }],
  ['B', RIGHT - HOLE, (c) => more('B', c), (k, y) => [RIGHT - k, BASE - y, PI]],
  ['p', 18, () => 0, slide(BASE, LUNG)],
  ['C', EDGE - HOLE, (c) => step(COUNT, c) + more('C', c), (k, y) => [HOLE + k, LUNG + y, 0]],
  ['e', 2, () => 0, (k, y) => { const a = k / 4 * PI; return [EDGE + Math.sin(a) * y, LUNG + Math.cos(a) * y, a]; }],
  ['W', DEEP, () => 0, (k, y) => [EDGE + y, LUNG - k, PI / 2]],
  ['f', 2, () => 0, (k, y) => { const a = PI / 2 + k / 4 * PI; return [EDGE + Math.sin(a) * y, UNDER + Math.cos(a) * y, a]; }],
  ['D', EDGE - HOLE, (c) => step(HANG, c) + more('D', c), (k, y) => [EDGE - k, UNDER - y, PI]],
  ['q', 18, () => 0, slide(UNDER, LOW)],
  ['F', 58, (c) => step(PARK, c) + more('F', c), (k, y) => [HOLE + k, LOW + y, 0]],
].reduce((l, [n, len, h, at]) => { const a = l.length ? l.at(-1).b : 0; l.push({ n, a, b: a + len, len, h, at }); return l; }, []);
const S = parts.at(-1).b, P = Object.fromEntries(parts.map((p) => [p.n, p])), part = (s) => parts.find((p) => s < p.b) || parts.at(-1);
const ground = (s) => { const p = part(s), k = s - p.a, c = Math.floor(k - .5), d = Math.floor(k + .5); return p.n === 'A' ? (d >= RIGHT ? p.h(c) : Math.max(p.h(c), p.h(d))) : Math.max(p.h(Math.max(0, c)), d < p.len ? p.h(d) : 0); };
const pose = (s, y) => { const p = part(s); return p.at(s - p.a, y, p.len); };

// Rule 126 from a single block
const next = (a) => a.map((v, i) => { const n = (a[i - 1] || 0) + v + (a[i + 1] || 0); return n === 0 || n === 3 ? 0 : 1; });
const seed = Array(ROWS * 2 + 1).fill(0); seed[ROWS] = 1; const plain = [seed]; for (let r = 1; r < ROWS; r++) plain.push(next(plain[r - 1])); const rows = plain.map((r) => [...r]);

/* ---------- The lung: a simplified drawing of a published iBALT section ----------
   Clusters of B cells beside an airway, T cells between and around them, air sacs beyond. Placed by hand after the figure, nothing is simulated. */
let rs = 7; const R = () => (rs = rs * 16807 % 2147483647) / 2147483647;
const BX = 32, BW = 29, AIR = [[-.12, .7], [0, .61], [.09, .55], [.2, .507], [.31, .54], [.4, .65], [.45, .72], [.54, .82], [.62, .92], [.66, 1.02]];
const CLUSTERS = [[.15, .31, .095, .2], [.37, .33, .088, .17], [.54, .42, .1, .105], [.54, .645, .095, .12], [.8, .57, .115, .17], [.7, .78, .1, .125], [.95, .35, .065, .12]];
const wall = (u) => { for (let i = 1; i < AIR.length; i++) if (u <= AIR[i][0]) { const [a, b] = [AIR[i - 1], AIR[i]]; return mix(a[1], b[1], (u - a[0]) / (b[0] - a[0])); } return 9; };
const near = (u, v) => Math.min(...CLUSTERS.map(([a, b, p, q]) => Math.hypot((u - a) / p, (v - b) / q))), cells = [], sacs = [];
for (let i = 0; i < 40000 && cells.length < 900; i++) {
  const u = R() * 1.08 - .02, v = .03 + R() * .95, d = near(u, v) + (R() - .5) * .1; if (v > wall(u) - .02 || d > 1.42) continue;
  const c = [BX + u * BW, v * DEEP]; if (cells.some((k) => Math.hypot(k[0] - c[0], k[1] - c[1]) < .72)) continue;
  cells.push([...c, d < 1 ? (R() < .05 ? 2 : 1) : R() < .8 ? 2 : 1, R() * 6.28]);
}
for (let i = 0; i < 9000 && sacs.length < 150; i++) {
  const k = R() * (EDGE - HOLE + 2) - 2, y = 2 + R() * (DEEP - 4), r = 1.5 + R() * 1.1, u = (k - BX) / BW, v = y / DEEP;
  if ((u > -.16 && u < 1.1 && (near(u, v) < 1.75 || v > wall(u) - .1)) || sacs.some((q) => Math.hypot(q[0] - k, q[1] - y) < (q[2] + r) * .93)) continue;
  sacs.push([k, y, r, Array.from({ length: 7 }, () => .86 + R() * .26)]);
}
for (let i = 0; i < 14; i++) { const q = sacs[Math.floor(R() * sacs.length)], a = R() * 6.28; cells.push([q[0] + Math.cos(a) * q[2], q[1] + Math.sin(a) * q[2], 1, a]); } // a few B cells out in the tissue

/* ---------- What he says ---------- */
const at = (n, k) => P[n].a + k, go = (href, t) => `<a href="${href}" tabindex="-1">${t}</a>`;
const LINES = [
  ['A', 0, 11, 'Scroll. I will build the way.'], ['A', 13, 20, 'Almost straight.'], ['A', 22, 33, 'Tap, and I jump.'],
  ['A', 48, 74, 'Some worlds you design, block by block.'], ['A', 88, 104, 'This one needed a castle.'],
  ['A', 124, 139, 'Some worlds build themselves.'], ['A', 141, 157, 'I put down one block. The rest is not me.'], ['A', 159, 173, 'So where did the pattern come from?'],
  ['B', 3, 20, 'Now the other way round.'], ['B', 22, 42, 'You are given the pattern. Can you tell which rules made it?'], ['B', 45, 64, 'That is much harder. It is also how Arash works.'],
  ['C', 2, 15, 'This world is alive. I did not build it.'], ['C', 17, 32, 'After flu, some memory B cells stay in the lung.'], ['C', 34, 48, 'They can gather in small neighborhoods, called iBALT.'],
  ['C', 50, 64, 'B cells sit in clusters. T cells fill the space between and around them.'], ['C', 66, 82, 'How do they organize, and what do they remember? Arash studies that.'],
  ['C', 85, 95, 'Count the cells, and you lose where they lived.'], ['C', 96, 107, 'So Arash keeps the map, and reads it with code.'], ['C', 110, 126, 'Four papers so far. I only stand on them. ' + go('https://arashabadi.github.io/publications.html', 'Read them')],
  ['W', 2, 24, 'Arash also likes to build things.'],
  ['D', 10, 34, 'A book to start with bioinformatics. ' + go('https://arashabadi.github.io/patoq/', 'Open PATOQ')], ['D', 40, 64, 'One cell, several possible futures. ' + go('https://arashabadi.github.io/cellrank2-learning-lab/', 'CellRank 2 Learning Lab')],
  ['D', 69, 92, 'A mouse lung you can slice. ' + go('https://arashabadi.github.io/mlung3d/', 'Mouse Lung Explorer')], ['D', 97, 118, 'And lab protocols, one step at a time. ' + go('https://arashabadi.github.io/lab/index.html', 'Open protocols')],
  ['F', 2, 19, 'Then Arash goes outside.'], ['F', 21, 40, 'Running, nature, pickleball, and tiny worlds made by hand.'],
].map(([n, a, b, t]) => [at(n, a), at(n, b), t]);

// He is surprised by what a jump does, once for each kind of place, and curious about what comes next when nobody moves
const WOW = { hill: 'An orange one. Was that you?', pattern: 'Oh! One block, and look how far it goes.', alive: 'Careful. This one is alive.', other: 'Hm. That was not there before.' }, amazed = new Set();
const wow = (k) => { M.wow = 1.1; if (amazed.has(k)) return; amazed.add(k); M.note = WOW[k]; M.noteFor = 2.8; };
const nudge = (s) => { const { n, a } = part(s), k = s - a; return n === 'A' ? (k < 44 ? 'I wonder what is over that hill.' : k < APEX ? 'What happens if I put down just one block?' : 'Want to see what is underneath?') : n === 'B' ? 'There is something further down. Coming?' : n === 'C' ? 'Where does this line end?' : n === 'D' ? 'One more floor below. Coming?' : n === 'F' ? 'What would all this look like from far away?' : ''; };

/* ---------- View ---------- */
let W, H, headH = 60, u, narrow, per, C = {}, road = 0, end = 0; const ZOOM = 2600;
const colors = () => { const c = getComputedStyle(document.documentElement); for (const k of ['ground', 'mass', 'stone', 'tee', 'text', 'mirza']) C[k] = c.getPropertyValue('--' + k).trim(); };
function size() {
  const d = Math.min(2, devicePixelRatio || 1), was = road ? scrollY / road : 0; W = document.documentElement.clientWidth; H = innerHeight; headH = $('.site-header').offsetHeight; cv.width = W * d; cv.height = H * d; x.setTransform(d, 0, 0, d, 0, 0);
  narrow = W <= 760; u = narrow ? 13.5 : clamp(Math.min(W / 66, H / 38), 14, 27); per = Math.max(17, u * .85); road = S * per + ZOOM; $('.road').style.height = road + H + 'px'; if (was) scrollTo(0, was * road);
}
const KEYS = (narrow) => (narrow
  ? [['A', 1, .14, .7], ['A', 24, .5, .7], ['A', 105, .5, .7], ['A', APEX, .42, .6], ['A', RIGHT - 6, .5, .66], ['B', 6, .5, .5], ['B', 66, .5, .5], ['C', 0, .4, .4], ['C', 30, .4, .33], ['C', 66, .62, .33], ['C', 86, .5, .5], ['C', 130, .5, .5], ['W', 12, .3, .5], ['D', 8, .5, .5], ['D', 130, .5, .5], ['F', 4, .4, .62], ['F', 58, .5, .62]]
  : [['A', 1, .08, .74], ['A', 30, .52, .74], ['A', 48, .56, .7], ['A', 105, .56, .66], ['A', APEX, .45, .5], ['A', RIGHT - 6, .5, .56], ['B', 6, .6, .58], ['B', 66, .5, .58], ['C', 0, .4, .4], ['C', 28, .34, .33], ['C', 66, .66, .33], ['C', 86, .5, .5], ['C', 130, .5, .5], ['W', 12, .45, .5], ['D', 8, .55, .5], ['D', 130, .5, .5], ['F', 4, .4, .66], ['F', 58, .5, .66]]).map(([n, k, a, b]) => [at(n, k), a, b]);
const wide = KEYS(false), slim = KEYS(true);
const key = (list, s) => { const i = list.findIndex((k) => k[0] > s); if (i < 0) return list.at(-1).slice(1); if (!i) return list[0].slice(1); const a = list[i - 1], b = list[i], t = smooth((s - a[0]) / (b[0] - a[0])); return [mix(a[1], b[1], t), mix(a[2], b[2], t)]; };

/* ---------- The robot ---------- */
const M = { s: 1, y: 0, vy: 0, phase: 0, face: 1, go: 0, flap: 0, fs: 0, jumped: false, air: false, boost: 0, over: null, hang: 0, gap: null, ahead: false, note: '', noteFor: 0, tilt: 0, idle: 0, talk: 0, ex: 0, ey: 0 }, cam = { x: 1, y: 0 };
let front = 12, grown = -1, bend = 1, bendV = 0, marks = 0, T = 0, shock = null, clear = 0;
const lip = new Path2D(MOUSTACHE);

// Left alone, he finds something to do. Each act returns offsets: dx, dy, turn, spin (moustache), eye, lid, flap, legs, box (a small block to play with), low.
const ACTS = {
  look: [2.6, (t) => ({ eye: Math.sin(t * 2.4) * 3.6, turn: Math.sin(t * 2.4) * .05 })],
  copter: [3.4, (t) => { const k = smooth(t / .7) * smooth((3.4 - t) / .8); return { dy: k * 2.6 + Math.sin(t * 5) * .15 * k, spin: t * 26 * smooth(t / .4) * (t < 3.1 ? 1 : 0), dx: Math.sin(t * 1.8) * k, legs: 1 }; }],
  flip: [1.1, (t) => { const k = t / 1.1; return { dy: 4 * k * (1 - k) * 2.6, turn: smooth(k) * 2 * PI, legs: 1 }; }],
  juggle: [4.2, (t) => { const k = t % .84 / .84; return { box: t < 3.9 ? [Math.sin(t * 2) * .3, 3.5 + 4 * k * (1 - k) * 2.4, t * 3] : [mix(.3, 2.4, (t - 3.9) / .3), 2.6, t * 3], low: k > .9 || k < .1 ? 3 : 0, up: 1 }; }],
  dance: [3.2, (t) => ({ dx: Math.sin(t * 5.9) * .7, turn: Math.sin(t * 5.9) * .16, dy: Math.abs(Math.sin(t * 5.9)) * .35, step: 1 })],
  sneeze: [2, (t) => t < 1.3 ? { turn: -.12 * smooth(t / 1.3), lid: .4, flap: Math.sin(t * 30) * .08 } : { turn: .3 * Math.exp(-(t - 1.3) * 5), flap: 1.3 * Math.exp(-(t - 1.3) * 4) * Math.cos((t - 1.3) * 20), dx: -.6 * smooth((t - 1.3) / .1) * smooth((2 - t) / .3) }],
  nap: [9, (t) => ({ low: 6 * smooth(t / .8) * smooth((9 - t) / .3), lid: 1 * smooth(t / .8) * (t < 8.7 ? 1 : 0), flap: Math.sin(t * 2.2) * .14, z: t > 1.2 && t < 8.5 ? t : 0 })],
};
let act = null, bag = [], rest = 2.2, O = {}; const calm = { dx: 0, dy: 0, turn: 0, spin: 0, eye: 0, lid: 0, flap: 0, low: 0 };
function play(dt, free) {
  if (!free) { if (act) { act = null; } rest = 2.2; M.idle = 0; } else { M.idle += dt; if (!act && (rest -= dt) < 0) { if (!bag.length) bag = Object.keys(ACTS).filter((k) => k !== 'nap').sort(() => Math.random() - .5); act = { n: M.idle > 24 && Math.random() < .5 ? 'nap' : bag.pop(), t: 0 }; } }
  let to = calm; if (act) { act.t += dt; const [len, f] = ACTS[act.n]; if (act.t >= len) { act = null; rest = 1.6 + Math.random() * 2.6; O.turn = 0; } else to = { ...calm, ...f(act.t) }; }
  const quick = act ? 1 : 1 - Math.exp(-dt * 16); for (const k in calm) O[k] = mix(O[k] || 0, to[k], quick); O.box = to.box; O.legs = to.legs; O.step = to.step; O.z = to.z; O.up = to.up;
}
function drawRobot(px, py, k, ang) {
  x.save(); x.translate(px, py); x.rotate(ang); x.translate(O.dx * k * 15, -O.dy * k * 15); x.scale(k * M.face, k); x.translate(0, -24); x.rotate((O.turn || 0) * M.face); x.translate(0, 24); x.rotate(M.tilt); x.translate(-22, -49);
  const kick = M.hang > 0, air = M.air || kick || O.legs, walk = O.step ? .8 : M.go, ph = O.step ? T * 12 : M.phase, low = O.low || 0;
  x.lineCap = 'round'; x.strokeStyle = x.fillStyle = C.text; x.lineWidth = 3.6; x.beginPath();
  [0, 1].forEach((n) => { const a = (kick || O.legs ? T * 16 : ph) + n * PI, hx = n ? 27.5 : 16.5; x.moveTo(hx, 34 + low); x.lineTo(hx + (kick || O.legs ? Math.sin(a) * 5 : air ? (n ? 5 : -5) : Math.sin(a) * 7 * walk + (n ? 1 : -1) * low * .6), 47.4 - (kick ? 0 : air ? 3 : Math.max(0, Math.cos(a)) * 5 * walk)); }); x.stroke();
  x.translate(0, low - (air ? 0 : Math.abs(Math.sin(ph)) * 1.8 * walk));
  x.lineWidth = 2.2; x.beginPath(); x.moveTo(22, 12); x.lineTo(22, 6); x.stroke(); x.beginPath(); x.arc(22, 4.4, 3, 0, 7); x.fill();
  x.fillStyle = C.mirza; x.beginPath(); x.roundRect(7, 11, 30, 26, 7); x.fill();
  x.fillStyle = '#10171c'; x.beginPath(); x.roundRect(11.5, 14.5, 21, 10.5, 5.25); x.fill();
  const blink = Math.max(.14, (!still && T % 4.1 < .12 ? .14 : 1) * (1 - (O.lid || 0))), ex = clamp(M.ex * M.face + (O.eye || 0), -4, 4), ey = O.up ? -1.5 : M.ey; x.fillStyle = '#f4efe6';
  const big = 1 + .45 * smooth((M.wow || 0) / .3); for (const e of [18.05, 25.95]) { x.beginPath(); x.roundRect(e + ex - 1.45 * big, 19.8 + ey - 2.6 * blink * big, 2.9 * big, 5.2 * blink * big, 1.4 * Math.min(1, blink * 2) * big); x.fill(); }
  const talk = M.talk > 0 ? Math.sin(T * 24) * .16 : 0, twitch = still ? 0 : Math.sin(M.phase * 2) * .05 * M.go; x.translate(22, 29); const spin = O.spin || 0;
  x.rotate(twitch); x.scale((kick ? 1.12 : 1) * (spin ? Math.cos(spin) : 1), clamp(1 + M.flap + (O.flap || 0) + talk, .3, 2.2)); x.translate(-22, -29); x.strokeStyle = '#10171c'; x.lineWidth = .8; x.fill(lip); x.stroke(lip); x.restore();
  if (O.box) { x.save(); x.translate(px, py); x.rotate(ang); x.translate((O.dx + O.box[0]) * k * 15, -O.box[1] * k * 15); x.rotate(O.box[2]); x.fillStyle = C.text; x.fillRect(-k * 5, -k * 5, k * 10, k * 10); x.restore(); }
  if (O.z) { x.fillStyle = C.text; for (const n of [0, 1]) { const t = (O.z * .5 + n * .5) % 1; x.globalAlpha = 1 - t; x.font = `500 ${(k * (8 + t * 8)).toFixed(1)}px 'Host Grotesk', sans-serif`; x.fillText('z', px + k * (16 + t * 14), py - Math.cos(ang) * k * (38 + t * 26)); } x.globalAlpha = 1; }
}
function jump() {
  if (still || M.air || M.hang > 0 || M.s > S - 1 || !['A', 'B', 'C', 'W', 'D', 'F'].includes(part(M.s).n)) return;
  M.vy = 17; M.jumped = true; M.air = true; const g = gaps.find((k) => !k.mended && k.a - M.s > 0 && k.a - M.s < 5); if (g) cross(g, true);
}
function cross(g, mine) { M.boost = (g.b + 1 - M.s) / .56; M.over = { g, mine, to: g.b + 1 }; }
function mark() {
  const p = part(M.s), c = Math.floor(M.s - p.a); marks++; wow(p.n === 'C' && c < 84 ? 'alive' : p.n === 'A' && c >= APEX && grown < ROWS - 2 ? 'pattern' : p.n === 'A' && c >= 46 && c < 109 ? 'hill' : 'other');
  if (p.n === 'C') shock = { x: HOLE + c, t: 0 };
  if (p.n === 'A' && c >= 109 && c >= APEX) { // one block in a coming row is flipped, and the rule does the rest
    const r = Math.max(Math.floor(grown) + 1, c - APEX + 1); if (r >= ROWS) { paint.add('A' + c); return; } rows[r][ROWS + Math.round((Math.random() * 1.5 - .75) * r)] ^= 1; for (let i = r + 1; i < ROWS; i++) rows[i] = next(rows[i - 1]);
  } else if (p.n === 'W' || (p.n === 'A' && (c < 46 || c >= 109)) || p.n === 'C') { paint.add(p.n + c); if (c) paint.add(p.n + (c - 1)); }
  else if ('ABDF'.includes(p.n) && more(p.n, c) < 2) left.set(p.n + c, more(p.n, c) + 1);
}
// Straight to a place, with nothing in between
function leap(s) { const o = $('.opening'); o.style.transition = 'none'; setTimeout(() => { o.style.transition = ''; }, 80); M.s = s; M.y = ground(s); M.vy = 0; M.air = M.jumped = M.ahead = false; M.over = null; M.boost = M.hang = M.go = 0; scrollTo({ top: s <= 1 ? 0 : s * per, behavior: 'instant' }); const [a] = pose(s, M.y), [, b] = pose(s, M.y); cam.x = a; cam.y = b; }

function update(dt) {
  T += dt; let want = clamp(scrollY / per, 1, S) || 1; for (const g of gaps) if (!g.mended && want > g.a - .7 && want < g.b + .7) want = M.s < g.a ? g.a - .7 : g.b + .7;
  const was = M.s, d = want - M.s; bare = false;
  if (still) { M.s = want; M.y = ground(M.s); M.air = false; }
  else if (M.hang > 0) {
    M.hang -= dt; M.y = ground(M.gap.a - 1) - 1.22 + Math.sin(T * 13) * .12 * M.hang; M.tilt = Math.sin(T * 11) * .07 * M.hang;
    if (M.hang <= 0) { M.vy = 15; M.air = true; cross(M.gap, false); }
  } else {
    if (d >= 0 || d < -6) M.ahead = false;
    const top = Math.max(60, Math.abs(d) * 3); let v = M.ahead ? 0 : clamp(d * (1 - Math.exp(-dt * 7)), -top * dt, top * dt); if (M.boost) v = Math.max(v, M.boost * dt);
    let to = M.s + v;
    for (const g of gaps) if (!g.mended && !M.over) {
      if (M.s <= g.a - .3 && to > g.a - .3 && v > 0) {
        if (M.jumped && M.air) cross(g, true);
        else if (!g.seen && d < 26) { g.seen = true; M.hang = 1.25; M.gap = g; to = (g.a + g.b) / 2; M.vy = 0; M.note = 'The moustache holds.'; M.noteFor = 2.4; }
        else { M.vy = 13; M.air = true; cross(g, false); }
      } else if (v < 0 && M.s >= g.b + .3 && to < g.b + .3 && !M.air) { M.vy = 13; M.air = true; }
    }
    if (part(M.s) !== part(to)) M.y += ground(to) - ground(M.s); // height is measured from a new place, he has not moved
    M.s = to; if (M.over && M.s >= M.over.to) { M.boost = 0; M.ahead = true; }
    const h = ground(M.s); if (M.hang <= 0) {
      if (M.y < h) { M.y += (h - M.y) * (1 - Math.exp(-dt * 24)); if (M.vy < 0) M.vy = 0; if (h - M.y < .03) M.y = h; }
      M.vy -= 50 * dt; M.y += M.vy * dt; if (!M.jumped && !M.over) M.y = Math.min(M.y, h + 1.6);
      if (M.y <= h + .001 && M.vy <= 0) {
        if (M.y > h - .6) M.y = h; if (M.air && M.vy < -4) M.fs -= 5;
        M.vy = 0; if (M.over && M.s >= M.over.g.b) { if (M.over.mine) { M.over.g.mended = true; marks++; } M.over = null; M.boost = 0; } if (M.jumped) { M.jumped = false; mark(); } M.air = false;
      } else M.air = M.y > h + .3;
    }
  }
  const pn = part(M.s).n, v = (M.s - was) / dt; if (!M.air && M.hang <= 0) { M.phase += Math.abs(v) * dt * 1.25; M.go = mix(M.go, still || pn === 'p' || pn === 'q' ? 0 : clamp(Math.abs(v) / 5), .25); } if (Math.abs(v) > .4) M.face = Math.sign(v);
  M.fs += ((M.air ? clamp(-M.vy / 17, -1, 1) * .5 : 0) - M.flap) * dt * 260; M.fs *= Math.exp(-dt * 9); M.flap = clamp(M.flap + M.fs * dt, -.6, .9); if (M.hang <= 0) M.tilt += ((M.air ? 0 : M.go * .07) - M.tilt) * .2;
  front = Math.max(front, M.s + (M.s < APEX ? 11 : 9)); grown = Math.max(grown, M.s < APEX - 3 ? -1 : Math.min(ROWS, M.s < RIGHT ? M.s - APEX + 3 : ROWS));
  if (M.s > 13.5 || still) { bendV += (-bend * 210 - bendV * 9) * dt; bend = still ? 0 : bend + bendV * dt; }
  if (shock && (shock.t += dt) > 1.6) shock = null;
  end = clamp((scrollY - S * per) / ZOOM); play(dt, !still && !M.air && M.hang <= 0 && Math.abs(d) < .5 && end < .02);

  M.noteFor -= dt; M.talk -= dt; M.wow = Math.max(0, (M.wow || 0) - dt); let say = M.noteFor > 0 ? M.note : LINES.find(([a, b]) => M.s >= a && M.s < b)?.[2] || ''; if (M.noteFor <= 0 && M.idle % 32 > 10 && M.idle % 32 < 15 && !say.includes('<a') && act?.n !== 'nap') say = nudge(M.s) || say;
  if (end > .2) say = end < .52 ? (marks ? 'It was one line. Orange is where you changed it.' : 'It was one line, and you left it exactly as it was.') : end < .74 ? (marks ? 'And this is the same world without you.' : 'Every world depends on who walks through it.') : 'You have seen some small worlds. Tell Arash about yours. ' + go('https://arashabadi.github.io/connect.html', 'Connect'); else if (end > .02) say = '';
  if (say !== M.said) { M.said = say; const el = $('.says'); if (say) { el.style.width = ''; el.innerHTML = `<span>${say}</span><i></i>`; const q = document.createRange(); q.selectNodeContents(el.firstChild); const cs = getComputedStyle(el); el.style.width = Math.ceil(q.getBoundingClientRect().width + parseFloat(cs.paddingLeft) * 2 + 1) + 'px'; M.talk = clamp(say.replace(/<[^>]+>/g, '').length * .028, .4, 1.6); if (!still) el.animate([{ opacity: 0, scale: .92 }, { opacity: 1, scale: 1 }], { duration: 170, easing: 'ease-out' }); } el.style.opacity = say ? 1 : 0; el.style.visibility = say ? 'visible' : 'hidden'; }
}

/* ---------- Drawing ---------- */
// Low screens, such as a phone on its side: keep room for the robot and his words between the menu and the line
const roomy = (y, up) => y + Math.max(0, Math.min(headH + 165, H * .8) - y) * clamp(up) - Math.max(0, y - (H - 165)) * clamp(-up);
function draw(dt) {
  const e = smooth(end / .2), [ax, ay] = key(narrow ? slim : wide, M.s), [mx, my, ang] = pose(M.s, M.y), [gx, gy] = pose(M.s, ground(M.s)); bare = marks > 0 && end >= .52 && end < .74;
  const k = still ? 1 : 1 - Math.exp(-dt * 7); cam.x += (gx - cam.x) * (still ? 1 : 1 - Math.exp(-dt * 14)); cam.y += (gy - cam.y) * k;
  const box = [-6, EDGE + 5, LOW - 3, TOP + 6], fit = Math.min(W * .94 / (box[1] - box[0]), H * .74 / (box[3] - box[2])), z = u * Math.pow(fit / u, e), cx = mix(cam.x, (box[0] + box[1]) / 2, e), cy = mix(cam.y, (box[2] + box[3]) / 2, e), sx = mix(ax * W, W / 2, e), sy = mix(roomy(ay * H, Math.cos(ang)), H * .47, e);
  const X = (v) => sx + (v - cx) * z, Y = (v) => sy - (v - cy) * z, pad = z * .06, lw = Math.max(1.5, z * .17), L = cx - sx / z - 2, Rt = cx + (W - sx) / z + 2, Up = cy + sy / z + 2, Dn = cy - (H - sy) / z - 2, seen = (a, b, c, d) => b > L && a < Rt && d > Dn && c < Up;
  x.clearRect(0, 0, W, H); const block = (c, y, lift = 0) => x.rect(X(c) + pad, Y(y + 1) + pad - lift * z * 7, z - 2 * pad, z - 2 * pad), rise = (s) => still ? 1 : smooth((front - s) / 5), fill = (c, f) => { x.fillStyle = c; x.beginPath(); f(); x.fill(); };

  // Hill and castle
  if (seen(50, 109, 0, 24)) {
    for (let c = Math.max(50, Math.floor(L)); c < Math.min(109, Rt); c++) {
      const t = rise(c); if (t <= 0) continue; const own = step(HILL, c), castle = c >= 88; x.globalAlpha = t;
      fill(C.mass, () => { for (let y = 0; y < (castle ? 6 : own); y++) block(c, y, 1 - t); });
      if (castle) fill(C.stone, () => { for (let y = 6; y < own; y++) if (!(c >= 98 && c < 101 && y < (c === 99 ? 9 : 8)) && !((c === 92 || c === 93) && y === 9)) block(c, y, 1 - t); });
      if (more('A', c)) fill(C.mirza, () => { for (let y = own; y < own + more('A', c); y++) block(c, y); });
    }
    const f = rise(108); x.globalAlpha = f; if (f > 0) { const fx = X(107), fy = Y(TOP), w = still ? 0 : Math.sin(T * 3) * z * .2; x.strokeStyle = C.text; x.lineWidth = lw * .7; x.beginPath(); x.moveTo(fx, fy); x.lineTo(fx, fy - z * 5 * f); x.stroke(); fill(C.text, () => { x.moveTo(fx, fy - z * 5 * f); x.lineTo(fx + z * 2.4, fy - z * 4.2 * f + w); x.lineTo(fx, fy - z * 3.3 * f); }); } x.globalAlpha = 1;
  }
  // The pattern that builds itself
  if (seen(APEX - ROWS, RIGHT, BASE, TOP)) for (const mine of [false, true]) fill(mine ? C.mirza : C.text, () => {
    const src = bare ? plain : rows; for (let r = 0; r <= grown && r < ROWS; r++) { const t = still ? 1 : smooth(grown - r + .4), g = z * (.5 - .44 * t); for (let i = ROWS - r; i <= ROWS + r; i++) { const c = APEX + i - ROWS; if (c < L || c > Rt || !src[r][i] || (src[r][i] !== plain[r][i]) !== mine) continue; x.rect(X(c) + g, Y(TOP - r) + g, z - 2 * g, z - 2 * g); } }
  });
  // The lung
  if (front > P.C.a && seen(HOLE - 2, EDGE, UNDER, LUNG)) {
    x.save(); x.beginPath(); x.rect(X(HOLE - 2), Y(LUNG), z * (EDGE - HOLE + 2), z * DEEP); x.clip();
    const come = (kk) => still ? 1 : smooth((front - P.C.a - kk + 14) / 9);
    x.strokeStyle = C.mass; x.lineWidth = Math.max(1, z * .16); x.beginPath();
    for (const [q, y, r, w] of sacs) { const t = come(q); if (t <= 0 || HOLE + q < L - 3 || HOLE + q > Rt + 3) continue; const br = r * t * (still ? 1 : 1 + Math.sin(T * 1.1) * .025); for (let i = 0; i <= 7; i++) { const a = i / 7 * 2 * PI, n = (i + 1) / 7 * 2 * PI, p = (a2, j) => [X(HOLE + q + Math.cos(a2) * br * w[j % 7]), Y(LUNG - y + Math.sin(a2) * br * w[j % 7])], A = p(a, i), B = p(n, i + 1), m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; if (!i) x.moveTo(...m); else x.quadraticCurveTo(...A, ...m); } } x.stroke();
    const t = come(BX - 2); if (t > 0) { x.strokeStyle = C.text; x.globalAlpha = t; x.lineWidth = Math.max(1, z * .13); x.setLineDash([z * .7, z * .5]); x.beginPath(); AIR.forEach(([a, b], i) => { const p = [X(HOLE + BX + a * BW), Y(LUNG - b * DEEP)]; if (!i) x.moveTo(...p); else { const q = AIR[i + 1] || [a, b], m = [X(HOLE + BX + (a + q[0]) / 2 * BW), Y(LUNG - (b + q[1]) / 2 * DEEP)]; x.quadraticCurveTo(...p, ...m); } }); x.stroke(); x.setLineDash([]); x.globalAlpha = 1; }
    for (const kind of [1, 2]) fill(kind === 1 ? C.text : C.tee, () => { for (const [q, y, n, ph] of cells) {
      if (n !== kind) continue; const g = come(q), px = HOLE + q, r = z * .37 * g; if (g <= 0 || px < L || px > Rt) continue; let ox = still ? 0 : Math.sin(T * .9 + ph) * .1, oy = still ? 0 : Math.cos(T * .8 + ph * 2) * .1;
      if (shock) { const dist = Math.hypot(px - shock.x, y), f = Math.exp(-((dist - shock.t * 26) ** 2) / 14) * 1.1 * Math.exp(-shock.t * 1.2); ox += (px - shock.x) / (dist + 1) * f; oy += y / (dist + 1) * f; }
      const a = X(px + ox), b = Y(LUNG - y - oy); x.moveTo(a + r, b); x.arc(a, b, r, 0, 6.284); } });
    x.restore();
  }
  // The same cells, counted into columns, and four books
  if (front > at('C', 80) && seen(HOLE + 86, HOLE + 122, LUNG, LUNG + 8)) {
    [[86, C.text], [89, C.tee], [92, C.text], [95, C.stone], [98, C.tee], [101, C.stone]].forEach(([c0, col]) => fill(col, () => { for (let c = c0; c < c0 + 3; c++) { const t = rise(at('C', c)); for (let y = 0; y < step(COUNT, c) && t > 0; y++) { const a = X(HOLE + c + .5), b = Y(LUNG + y + .5) - (1 - t) * z * 6; x.moveTo(a + z * .37 * t, b); x.arc(a, b, z * .37 * t, 0, 6.284); } } }));
    [110, 113, 116, 119].forEach((c, i) => { const t = rise(at('C', c + 1)), h = step(COUNT, c); if (t <= 0) return; x.globalAlpha = t; fill(i % 2 ? C.mass : C.stone, () => x.rect(X(HOLE + c) + pad, Y(LUNG + h) + (1 - t) * -z * 5, 3 * z - 2 * pad, h * z)); fill(C.text, () => { x.rect(X(HOLE + c + 1), Y(LUNG + h - .8) - (1 - t) * z * 5, z, z * .3); x.rect(X(HOLE + c + 1.3), Y(LUNG + h - 1.5) - (1 - t) * z * 5, z * .4, (h - 2.2) * z); }); x.globalAlpha = 1; });
  }
  // Things that hang from the ceiling
  if (front > P.D.a && seen(HOLE, EDGE, UNDER - 12, UNDER)) {
    const DX = (c) => EDGE - c - 1, cut = still ? 79 : 80 + Math.sin(T * .9) * 7;
    for (let c = 0; c < 114; c++) { const n = step(HANG, c), t = rise(at('D', c)); if (!n || t <= 0) continue; x.globalAlpha = t; const lung = c >= 72 && c < 88; fill(lung && Math.abs(c - cut) < .5 ? C.text : c < 72 ? C.stone : C.mass, () => { for (let y = 0; y < n; y++) x.rect(X(DX(c)) + pad, Y(UNDER - y) + pad + (1 - t) * z * 6, z - 2 * pad, z - 2 * pad); }); }
    x.globalAlpha = 1;
    // One cell, several possible futures
    const g = still ? 1 : smooth((front - at('D', 42)) / 16); if (g > 0) { const ox = EDGE - 46, oy = UNDER - (narrow ? 18 : 15), tree = [[0, 0, -5, 0], [-5, 0, -11, 2.6], [-5, 0, -11, -2.6], [-11, 2.6, -17, 4], [-11, 2.6, -17, 1.4], [-11, -2.6, -17, -1.4], [-11, -2.6, -17, -4]]; x.strokeStyle = C.stone; x.lineWidth = lw * .8; x.beginPath(); for (const [a, b, c, d] of tree) { const t = clamp((g * 17 + a) / 6); if (t <= 0) continue; const mxx = mix(a, c, .5); x.moveTo(X(ox + a), Y(oy + b)); x.bezierCurveTo(X(ox + mix(a, mxx, t)), Y(oy + b), X(ox + mix(a, mxx, t)), Y(oy + mix(b, d, t)), X(ox + mix(a, c, t)), Y(oy + mix(b, d, t))); } x.stroke(); fill(C.text, () => { x.arc(X(ox), Y(oy), z * .7, 0, 6.284); }); [[4, C.text], [1.4, C.tee], [-1.4, C.stone], [-4, C.text]].forEach(([d, col]) => { const r = z * .6 * smooth((g - .85) / .15); if (r > 0) fill(col, () => x.arc(X(ox - 17), Y(oy + d), r, 0, 6.284)); }); }
  }
  // Outside
  if (front > P.F.a && seen(HOLE, HOLE + 70, LOW, LOW + 12)) {
    for (const [c, h] of [[11, 4], [18, 6], [37, 5], [43, 3], [50, 6]]) { const t = rise(at('F', c + 2)); if (t <= 0) continue; x.globalAlpha = t; const px = HOLE + c, lift = 1 - t; fill(C.stone, () => { for (let y = 0; y < h - 2; y++) block(px + 1, LOW + y, lift); }); fill(C.mass, () => { for (const [a, y] of [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [1, 2]]) block(px + a, LOW + h - 2 + y, lift); }); }
    x.globalAlpha = 1; for (let c = 24; c < 33; c++) { const t = rise(at('F', c)); if (t > 0) fill(C.mass, () => { for (let y = 0; y < step(PARK, c); y++) block(HOLE + c, LOW + y, 1 - t); }); }
    if (front > at('F', 34)) { const t = still ? .5 : T * .9 % 2, k1 = t < 1 ? t : 2 - t, yy = 4 * k1 * (1 - k1) * 4 + 1; fill(C.text, () => x.arc(X(HOLE + 37 + k1 * 14), Y(LOW + yy), z * .42, 0, 6.284)); } // the ball
  }
  for (const n of ['B', 'D', 'F']) for (const [id] of left) if (id[0] === n) { const c = +id.slice(1), own = n === 'D' ? step(HANG, c) : n === 'F' ? step(PARK, c) : 0; fill(C.mirza, () => { for (let y = own; y < own + more(n, c); y++) { const [a, b] = P[n].at(c + .5, y + .5); x.rect(X(a - .5) + pad, Y(b + .5) + pad, z - 2 * pad, z - 2 * pad); } }); }

  // The line itself
  x.strokeStyle = C.text; x.lineWidth = lw; x.lineJoin = 'miter'; x.lineCap = 'butt'; x.beginPath(); let pen = false, last = 0;
  if (L < RIGHT && Up > BASE) { const stop = Math.min(front, RIGHT); for (let c = Math.max(-30, Math.floor(L)); c < Math.min(stop, Rt); c++) {
    const g = gaps.find((q) => c >= q.a && c < q.b), h = land(c), w = Math.min(1, stop - c); if (g || (c >= APEX && c - APEX < grown - .6) || (c >= 14 && c < 20 && Math.abs(bend) > .004)) { pen = false; continue; }
    if (!pen) x.moveTo(X(c), Y(h)); else if (h !== last) x.lineTo(X(c), Y(h)); x.lineTo(X(c + w), Y(h)); pen = true; last = h;
  } }
  if (front > RIGHT) { x.moveTo(X(RIGHT), Y(BASE + 1)); x.lineTo(X(RIGHT), Y(BASE)); }
  const trail = (p, x0) => { const len = Math.min(front - p.a, p.len); if (len <= 0) return; let h0 = p.h(0); x.moveTo(X(x0), Y(p.at(0, 0)[1])); { const q = p.at(0, h0); x.lineTo(X(q[0]), Y(q[1])); } for (let c = 0; c < len; c++) { const h = p.h(c), w = Math.min(1, len - c); let q; if (h !== h0) { q = p.at(c, h); x.lineTo(X(q[0]), Y(q[1])); } q = p.at(c + w, h); x.lineTo(X(q[0]), Y(q[1])); h0 = h; } if (len >= p.len) { const q = p.at(p.len, 0); x.lineTo(X(q[0]), Y(q[1])); } };
  const post = (p, from, to, tail) => { if (front > p.a) { x.moveTo(X(HOLE), Y(from)); x.lineTo(X(HOLE - 2), Y(from)); x.lineTo(X(HOLE - 2), Y(mix(from, to, clamp((front - p.a) / p.len)))); } };
  trail(P.B, RIGHT); post(P.p, BASE, LUNG); trail(P.C, HOLE - 2); trail(P.W, EDGE); trail(P.D, EDGE); post(P.q, UNDER, LOW); trail(P.F, HOLE - 2); x.stroke();
  if (Math.abs(bend) > .004) { x.save(); x.translate(X(17), Y(0)); x.rotate(bend * .13); x.beginPath(); x.moveTo(-3 * z, 0); x.lineTo(3 * z, 0); x.stroke(); x.restore(); }
  if (!bare) { x.strokeStyle = C.mirza; x.lineWidth = lw * 1.9; x.beginPath(); for (const id of paint) { const p = P[id[0]], c = +id.slice(1), a = p.at(c, p.h(c)), b = p.at(c + 1, p.h(c)); x.moveTo(X(a[0]), Y(a[1])); x.lineTo(X(b[0]), Y(b[1])); } for (const g of gaps) if (g.mended) { x.moveTo(X(g.a), Y(land(g.a))); x.lineTo(X(g.b), Y(land(g.a))); } x.stroke(); }

  // The robot and what he says
  const px = X(mx), py = Y(my), k1 = Math.max(z * 3.3, narrow ? 34 : 46) / 50; if (!M.air && P2.x > -900) { M.ex = mix(M.ex, clamp((P2.x - px) / 90, -1, 1) * 3.2, .15); M.ey = mix(M.ey, clamp((P2.y - py + 30) / 200, -1, 1) * 1.6 * Math.cos(ang), .15); } if (M.go > .1) { M.ex = mix(M.ex, 3 * M.face, .2); M.ey = mix(M.ey, 0, .2); }
  { const free = Math.cos(ang) > .7 && M.said && e < .05 ? clamp((py - 50 * k1 - $('.says').offsetHeight - clear - 12 - (headH + 8)) / (k1 * 15), .3, 9) : 9; O.dy = Math.min(O.dy || 0, free); if (O.box && free < 2.4) O.box = [O.box[0], Math.min(O.box[1], 3.5 + free), O.box[2]]; }
  drawRobot(px, py, k1, ang); const tall = 50 * k1, hx = px + Math.sin(ang) * tall * .5, hy = py - Math.cos(ang) * tall * .5; $('#jumper').style.transform = `translate(${hx - 25}px,${hy - 30}px)`;
  const el = $('.says'), w = el.offsetWidth, h = el.offsetHeight, up = Math.cos(ang), lift = Math.max(0, O.dy || 0) * k1 * 15 + (O.box ? k1 * 38 : 0); let qx, qy, tx, ty;
  if (M.s < 42 && e < .05 || Math.abs(up) < .7) { const side = px + tall * .5 + w + 24 < W || Math.abs(up) < .7 && px < W * .6; qx = side ? (Math.abs(up) < .7 ? px + tall + 16 : px + tall * .5 + 14) : px - w / 2; qy = side ? hy - h / 2 - 4 : py + 18 + (M.hang > 0 ? tall * .5 : 0); tx = side ? -5 : w / 2 - 6; ty = side ? h / 2 - 6 : -5; }
  else {
    const p = part(M.s); let peak = 0; if (e < .05) for (let j = -w / 2 / z; j <= w / 2 / z; j++) if (M.s + j > p.a && M.s + j < Math.min(p.b, front) && !(p.n === 'A' && M.s + j > APEX)) peak = Math.max(peak, ground(M.s + j) - ground(M.s));
    clear += (Math.max(0, peak * z - tall) - clear) * (1 - Math.exp(-dt * 10)); const below = up < 0 || e > .5, off = 12 + lift + clear;
    qx = px - w / 2; qy = below ? py + (up < 0 ? tall : 0) + off : py - tall - h - off; tx = null; ty = below ? -5 : h - 7;
  }
  const qx2 = clamp(qx, 12, Math.max(12, W - w - 12)), qy2 = clamp(qy, headH + 8, H - h - 12); el.style.transform = `translate(${qx2.toFixed(1)}px,${qy2.toFixed(1)}px)`; const tip = el.querySelector('i'); if (tip) { tip.style.left = (tx ?? clamp(px - qx2 - 6, 12, w - 26)).toFixed(1) + 'px'; tip.style.top = ty.toFixed(1) + 'px'; }
  $('.opening').classList.toggle('off', M.s > 31 || end > 0); $('.source').classList.toggle('on', M.s > at('C', 26) && M.s < at('C', 74) && end === 0);
}

/* ---------- Input ---------- */
const P2 = { x: -999, y: -999 };
addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { P2.x = e.clientX; P2.y = e.clientY; } }, { passive: true });
addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && e.button === 0 && !e.target.closest('a,button,.words,.site-menu')) jump(); });
addEventListener('click', (e) => { if (e.pointerType !== 'mouse' && !e.target.closest('a,button,.words,.site-menu')) jump(); });
$('#jumper').addEventListener('click', jump);
addEventListener('keydown', (e) => { if (e.key === ' ' && !e.target.closest?.('a,button,input') && marks) { e.preventDefault(); if (!e.repeat) jump(); } }); // space scrolls as usual until the visitor has started to jump
const PLACES = { '#top': 1, '#about': at('C', 6), '#practice': at('C', 20), '#compute': at('C', 88), '#publications': at('C', 114), '#build': at('W', 8), '#projects': at('D', 14), '#patoq': at('D', 16), '#cellrank': at('D', 46), '#mouse-lung': at('D', 76), '#explore': at('F', 8) };
const visit = (hash) => { if (hash === '#connect') { leap(S - 1); scrollTo({ top: road, behavior: 'instant' }); } else if (PLACES[hash]) leap(PLACES[hash]); };
document.querySelectorAll('.site-header a').forEach((a) => { const to = new URL(a.href); if (to.origin !== location.origin || to.pathname.replace(/index\.html$/, '') !== location.pathname.replace(/index\.html$/, '')) return; a.addEventListener('click', (e) => { e.preventDefault(); history.replaceState(null, '', to.hash || location.pathname); visit(to.hash || '#top'); }); });
addEventListener('hashchange', () => visit(location.hash));
addEventListener('themechange', colors);
addEventListener('resize', size);
const frame = (dt) => { update(dt); draw(dt); };
let then = 0; const loop = (ms) => { frame(clamp((ms - then) / 1000, .001, .034)); then = ms; requestAnimationFrame(loop); };
// Coming back from another page continues where the visitor left the line
addEventListener('pagehide', () => { try { sessionStorage.setItem('line', scrollY / road); } catch { /* storage is off */ } });
const back = () => { try { return performance.getEntriesByType('navigation')[0]?.type === 'back_forward' ? +sessionStorage.getItem('line') || 0 : 0; } catch { return 0; } };
history.scrollRestoration = 'manual'; colors(); size(); const place = back(); if (place) { leap(Math.min(S - 1, place * road / per)); scrollTo({ top: place * road, behavior: 'instant' }); } else visit(location.hash); requestAnimationFrame(loop);
window.line = { M, P, S, ZOOM, frame, jump, leap, get per() { return per; }, get marks() { return marks; } };
