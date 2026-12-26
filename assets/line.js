// The whole page is one line, and a small robot walks it as you scroll. Everything is measured in blocks.
// s is how far he has come. Each stretch of the line knows where it is, which way is up, and how high the ground is.
import { MOUSTACHE } from './mirza.js';
import { ART, drawMouse, drawPerson, palette } from './figures.js';
const $ = (q) => document.querySelector(q), cv = $('#world'), x = cv.getContext('2d'), still = matchMedia('(prefers-reduced-motion: reduce)').matches, PI = Math.PI;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };

/* ---------- Ground ---------- */
const TOP = 12, RIGHT = 92, LUNG = -26, DEEP = 26, UNDER = LUNG - DEEP, LOW = UNDER - 36, HOLE = RIGHT + 2, EDGE = HOLE + 114, WEST = -16, FLOOR = LOW - 9;
const HILL = [[-99, 0], [19, 1], [21, 2], [23, 4], [26, 6], [29, 8], [31, 11], [35, 8], [40, 10], [43, TOP]];
const step = (list, v) => { let h = 0; for (const [a, y] of list) if (v >= a) h = y; return h; };
const left = new Map(), paint = new Set(); // what the visitor left behind
const more = (n, c) => left.get(n + c) || 0;
const land = (c) => step(HILL, c) + more('A', c);
const slide = (from, to) => (k, y, n) => { const t = k / n, a = PI + PI * smooth(t / .55), c = mix(from - 1.6, to + 1.6, t * t * (2 - t)); return [HOLE - Math.sin(a) * 1.6 + Math.sin(a) * y, c - Math.cos(a) * 1.6 + Math.cos(a) * y, a]; };
// name, length, height of the ground at k, place of a point y above it
const parts = [
  ['A', RIGHT, land, (k, y) => [k, y, 0]],
  ['p', 14, () => 0, (k, y, n) => { const t = k / n; return [mix(RIGHT, HOLE, smooth(t / .25)), mix(TOP, LUNG, t * t * (3 - 2 * t)) + y, 0]; }],
  ['C', EDGE - HOLE, (c) => more('C', c), (k, y) => [HOLE + k, LUNG + y, 0]],
  ['e', 2, () => 0, (k, y) => { const a = k / 4 * PI; return [EDGE + Math.sin(a) * y, LUNG + Math.cos(a) * y, a]; }],
  ['W', DEEP, () => 0, (k, y) => [EDGE + y, LUNG - k, PI / 2]],
  ['f', 2, () => 0, (k, y) => { const a = PI / 2 + k / 4 * PI; return [EDGE + Math.sin(a) * y, UNDER + Math.cos(a) * y, a]; }],
  ['D', EDGE - HOLE, (c) => more('D', c), (k, y) => [EDGE - k, UNDER - y, PI]],
  ['q', 18, () => 0, slide(UNDER, LOW)],
  ['F', 99, (c) => more('F', c), (k, y) => [HOLE + k, LOW + y, 0]],
].reduce((l, [n, len, h, at]) => { const a = l.length ? l.at(-1).b : 0; l.push({ n, a, b: a + len, len, h, at }); return l; }, []);
const S = parts.at(-1).b, P = Object.fromEntries(parts.map((p) => [p.n, p])), part = (s) => parts.find((p) => s < p.b) || parts.at(-1);
const ground = (s) => { const p = part(s), k = s - p.a, c = Math.floor(k - .5), d = Math.floor(k + .5); return p.n === 'A' ? Math.max(p.h(c), p.h(Math.min(d, RIGHT - 1))) : Math.max(p.h(Math.max(0, c)), d < p.len ? p.h(d) : 0); };
const pose = (s, y) => { const p = part(s); return p.at(s - p.a, y, p.len); };

// After the last step the line goes on: down, back under everything, and up to where it began
const WAY = [[HOLE + 99, LOW], [HOLE + 99, FLOOR], [WEST, FLOOR], [WEST, 0], [1, 0]], LEGS = WAY.slice(1).map((p, i) => Math.hypot(p[0] - WAY[i][0], p[1] - WAY[i][1])), HOME = LEGS.reduce((a, b) => a + b);
const homeward = (d) => { let i = 0, k = clamp(d, 0, HOME); while (i < 3 && k > LEGS[i]) k -= LEGS[i++]; const t = k / LEGS[i]; let turn = smooth(d / 4), sum = 0; for (let j = 0; j < 3; j++) { sum += LEGS[j]; turn += smooth((d - sum + 4) / 8); } return [mix(WAY[i][0], WAY[i + 1][0], t), mix(WAY[i][1], WAY[i + 1][1], t), turn * PI / 2]; };

// Where the person and the mouse stand, and the chest we look into
const PERSON = 58, MOUSE = 75, TINY = .085, CHEST = [MOUSE + 58 * TINY, TOP + 21 * TINY]; let hello = [0, 0];

// Pictures on the way. Each one opens what it shows
const SPOTS = [
  ['C', 65, 'histone', 'Gene control', 'https://www.mdpi.com/1999-4923/14/3/515', 'Protein kinases and epigenetic control in advanced prostate cancer'],
  ['C', 78, 'tumor', 'Prostate cancer', 'https://www.mdpi.com/2073-4425/13/5/840', 'NTRK1 and tumor-infiltrating immune cells in prostate cancer'],
  ['C', 91, 'heart', 'Heart muscle', 'https://www.mdpi.com/2073-4425/14/6/1243', 'CCND1 in idiopathic dilated cardiomyopathy'],
  ['C', 104, 'dna', 'DNA and ML', 'https://link.springer.com/article/10.1186/s13148-025-01967-0', 'DNA methylation and machine learning'],
  ['D', 14, 'book', 'PATOQ book', 'https://arashabadi.github.io/patoq/', 'PATOQ Book'], ['D', 35, 'tree', 'Trajectory', 'https://arashabadi.github.io/cellrank2-learning-lab/', 'CellRank 2 Learning Lab'],
  ['D', 56, 'lung', 'Mouse lung', 'https://arashabadi.github.io/mlung3d/', 'Mouse Lung Explorer'], ['D', 77, 'tubes', 'Lab protocol', 'lab/index.html', 'Lab protocol'], ['D', 98, 'arm', 'Robotics', 'projects.html', 'Projects'],
  ['F', 91, '', '', 'blog.html', 'Blog'],
].map(([n, k, art, name, href, title]) => { const a = document.createElement('a'), sp = { n, k, art, name, a, hot: 0, h: 0, on: false }; a.href = href; a.title = title; a.tabIndex = -1; a.className = 'no-external'; a.style.visibility = 'hidden'; a.addEventListener('pointerenter', () => { sp.hot = 1; }); a.addEventListener('pointerleave', () => { sp.hot = 0; }); $('.spots').append(a); return sp; });
const CARD = [11.6, 9.4], LIFT = 4.6;

/* ---------- The lung: a simplified drawing of a published iBALT section ----------
   Clusters of B cells beside an airway, T cells between and around them, air sacs beyond. Placed by hand after the figure, nothing is simulated. */
let rs = 7; const R = () => (rs = rs * 16807 % 2147483647) / 2147483647;
const BX = 16, BW = 29, AIR = [[-.12, .7], [0, .61], [.09, .55], [.2, .507], [.31, .54], [.4, .65], [.45, .72], [.54, .82], [.62, .92], [.66, 1.02]];
const CLUSTERS = [[20.6, 7.4, 2.9, 3.4], [27.6, 8.6, 2.9, 3.3], [33.2, 14.6, 3, 3.2], [39.6, 8, 3.2, 3.5], [41, 17, 3.2, 3.3]].map(([a, b, p, q]) => [(a - BX) / BW, b / DEEP, p / BW, q / DEEP]);
const wall = (u) => { for (let i = 1; i < AIR.length; i++) if (u <= AIR[i][0]) { const [a, b] = [AIR[i - 1], AIR[i]]; return mix(a[1], b[1], (u - a[0]) / (b[0] - a[0])); } return 9; };
const near = (u, v) => Math.min(...CLUSTERS.map(([a, b, p, q]) => Math.hypot((u - a) / p, (v - b) / q))), cells = [], sacs = [];
for (let i = 0; i < 40000 && cells.length < 900; i++) {
  const u = R() * 1.08 - .02, v = .03 + R() * .95, d = near(u, v); if (v > wall(u) - .045 || d > 1.72 || (d > .98 && d < 1.13)) continue;
  const c = [BX + u * BW, v * DEEP]; if (cells.some((k) => Math.hypot(k[0] - c[0], k[1] - c[1]) < .96)) continue;
  cells.push([...c, d < 1 ? 1 : 2, R() * 6.28]);
}
for (let i = 0; i < 9000 && sacs.length < 120; i++) {
  const k = R() * (EDGE - HOLE + 2) - 2, y = 2 + R() * (DEEP - 4), r = 1.5 + R() * 1.1, u = (k - BX) / BW, v = y / DEEP;
  if ((u > -.16 && u < 1.1 && (near(u, v) < 2.1 || v > wall(u) - .1)) || sacs.some((q) => Math.hypot(q[0] - k, q[1] - y) < (q[2] + r) * .93)) continue;
  sacs.push([k, y, r, Array.from({ length: 7 }, () => .86 + R() * .26)]);
}
// Follicular dendritic cells: one in the middle of each B cell cluster, with long branching arms
const fdcs = CLUSTERS.map(([a, b]) => { const k = BX + a * BW, y = b * DEEP, turn = R() * 6.28; for (let i = cells.length - 1; i >= 0; i--) if (Math.hypot(cells[i][0] - k, cells[i][1] - y) < .95) cells.splice(i, 1); return { k, y, arms: Array.from({ length: 7 }, (_, i) => ({ a: turn + i / 7 * 6.283 + (R() - .5) * .35, n: 1.7 + R() * .8, bend: (R() - .5) * .9 })) }; });
for (let i = cells.length - 1; i >= 0; i--) { const [m, n] = CLUSTERS.map(([a, b, p, q]) => Math.hypot(((cells[i][0] - BX) / BW - a) / p, (cells[i][1] / DEEP - b) / q)).sort((a, b) => a - b); if (n - m < .16) cells.splice(i, 1); } // a clear path between two iBALTs
const net = []; for (let i = 0; i < cells.length; i++) for (let j = i + 1; j < cells.length; j++) if (Math.hypot(cells[i][0] - cells[j][0], cells[i][1] - cells[j][1]) < 1.5) net.push([i, j]); // who sits next to whom
// One outline for each iBALT: go out from its middle until the next one, the tissue or the airway begins
const rims = CLUSTERS.map(([a, b, p, q]) => { const reach2 = Array.from({ length: 48 }, (_, i) => { const t = i / 48 * 2 * PI; let n = 1; for (; n < 9; n += .1) { const k = BX + a * BW + Math.cos(t) * n, y = b * DEEP + Math.sin(t) * n, u = (k - BX) / BW, v = y / DEEP, d = Math.hypot((u - a) / p, (v - b) / q); if (d > 1.84 || near(u, v) < d - .001 || y < .7 || v > wall(u) - .035) break; } return n - .22; }); return reach2.map((v, i, l) => { const n = (l[(i + 47) % 48] + 2 * v + l[(i + 1) % 48]) / 4, t = i / 48 * 2 * PI; return [BX + a * BW + Math.cos(t) * n, b * DEEP + Math.sin(t) * n]; }); });
for (let i = 0; i < 14; i++) { const q = sacs[Math.floor(R() * sacs.length)], a = R() * 6.28; cells.push([q[0] + Math.cos(a) * q[2], q[1] + Math.sin(a) * q[2], 1, a]); } // a few B cells out in the tissue

/* ---------- What he says ---------- */
const at = (n, k) => P[n].a + k, go = (href, t) => `<a href="${href}" tabindex="-1">${t}</a>`;
const LINES = [
  ['A', 0, 10, 'Who is Arash? Scroll with me.'], ['A', 20, 38, 'Arash likes to build things.'], ['A', 40, 51, 'Studied biology in Iran. Now a PhD student at UAB.'],
  ['A', 53, 66, 'Arash studies the immune system.'], ['A', 68, 82, 'How do cells work together to protect a body?'], ['A', 84, RIGHT + 13, 'Let us look inside a lung.'],
  ['C', 1, 11, 'It is mostly air.'], ['C', 12, 21, 'After the flu, some B cells enter the lung.'], ['C', 22, 29, 'They gather around cells called FDCs.'], ['C', 30, 37, 'T cells settle around them.'],
  ['C', 38, 45, 'Each group is a TLS, a small immune base. In the lung it is called iBALT.'], ['C', 46, 54, 'Arash maps which cells sit side by side.'],
  ['C', 58, 84, 'Two papers on prostate cancer.'], ['C', 85, 97, 'One on the heart.'], ['C', 98, 114, 'One on DNA and machine learning. ' + go('publications.html', 'All papers')],
  ['W', 3, 24, 'Arash makes tools, too.'],
  ['D', 6, 23, 'A book for learning bioinformatics.'], ['D', 25, 45, 'An app that shows what a cell may become.'], ['D', 47, 66, 'A mouse lung in 3D.'], ['D', 68, 87, 'Lab guides, step by step.'], ['D', 89, 114, 'A robot that reads lab plates. In progress. ' + go('projects.html', 'All projects')],
  ['F', 4, 20, 'After work, Arash runs. So do I.'], ['F', 23, 33, 'We made it!'], ['F', 40, 50, 'Arash plays pickleball. My turn.'],
  ['F', 70, 84, 'Arash builds tiny rooms by hand.'], ['F', 86, 99, 'And writes here. ' + go('blog.html', 'Blog')],
].map(([n, a, b, t]) => [at(n, a), at(n, b), t]);
// The last stretch of scroll, in shares: step back, follow the line home, and the moment its ends meet, move in on that spot
const MEET = .66;
const FINALE = [[.04, .18, 'That was one line.'], [.24, MEET - .02, 'And it leads back to the start.'], [.9, 1.01, 'Now you know Arash. Say hello? ' + go('mailto:arash.bagherabadi@gmail.com?subject=Hello%20Arash', 'Write') + ' &nbsp;' + go('connect.html', 'Connect')]];

// He is surprised by what a jump does, and curious about what comes next when nobody moves. Nothing on the page mentions the jumps.
const WOW = { hill: 'Oh. A new block.', person: 'Hello to you, too!', mouse: 'It jumps back!', alive: 'Careful. It is alive.', smash: 'Smash!', other: 'Did I do that?' }, amazed = new Set();
const wow = (k) => { M.wow = 1.1; if (amazed.has(k)) return; amazed.add(k); M.note = WOW[k]; M.noteFor = 2.4; };
const nudge = (s) => { const { n, a } = part(s), k = s - a; return n === 'A' ? 'This way.' : n === 'C' && k < 54 ? 'I could watch them all day.' : n === 'C' || n === 'D' ? 'There is more this way.' : ''; };

/* ---------- View ---------- */
let W, H, headH = 60, u, narrow, per, C = {}, road = 0, end = 0; const ZOOM = 3600;
const colors = () => { const c = getComputedStyle(document.documentElement); for (const k of ['ground', 'mass', 'stone', 'tee', 'text', 'mirza']) C[k] = c.getPropertyValue('--' + k).trim(); C.cast = palette(document.documentElement.dataset.theme === 'light'); C.fdc = document.documentElement.dataset.theme === 'light' ? '#9a6a12' : '#e3b65f'; };
function size() {
  const d = Math.min(2, devicePixelRatio || 1), was = road ? scrollY / road : 0; W = document.documentElement.clientWidth; H = innerHeight; headH = $('.site-header').offsetHeight; cv.width = W * d; cv.height = H * d; x.setTransform(d, 0, 0, d, 0, 0);
  narrow = W <= 760; u = narrow ? 13.5 : clamp(Math.min(W / 66, H / 38), H < 480 ? 11.5 : 14, 27); per = Math.max(17, u * .85); road = S * per + ZOOM; $('.road').style.height = road + H + 'px'; if (was) scrollTo(0, was * road);
}
// where on the screen he stands, and how close we look
const KEYS = (narrow) => (narrow
  ? [['A', 1, .14, .7, 1], ['A', 16, .42, .7, 1], ['A', 46, .5, .66, 1], ['A', 58, .42, .68, 1], ['A', 88, .62, .58, 1], ['C', 0, .3, .36, 1], ['C', 16, .4, .34, 1], ['C', 48, .6, .34, 1], ['C', 53, .56, .36, 1], ['C', 62, .5, .6, 1], ['C', 114, .5, .6, 1], ['W', 12, .3, .5, 1], ['D', 8, .5, .42, 1], ['D', 114, .5, .42, 1], ['F', 4, .4, .62, 1], ['F', 26, .36, .62, 1], ['F', 44, .3, .62, 1], ['F', 72, .5, .62, 1], ['F', 99, .5, .62, 1]]
  : [['A', 1, .08, .74, 1], ['A', 18, .4, .74, 1], ['A', 46, .5, .7, 1], ['A', 58, .4, .74, 1.08], ['A', 88, .6, .56, 1], ['C', 0, .3, .36, .95], ['C', 16, .34, .34, 1.05], ['C', 48, .62, .34, 1.05], ['C', 53, .58, .36, 1], ['C', 62, .5, .62, 1], ['C', 114, .5, .62, 1], ['W', 12, .45, .5, 1], ['D', 8, .55, .42, 1], ['D', 114, .5, .42, 1], ['F', 4, .4, .66, 1.05], ['F', 99, .5, .66, 1.05]]).map(([n, k, ...v]) => [at(n, k), ...v]);
const wide = KEYS(false), slim = KEYS(true);
const key = (list, s) => { const i = list.findIndex((k) => k[0] > s); if (i < 0) return list.at(-1).slice(1); if (!i) return list[0].slice(1); const a = list[i - 1], b = list[i], t = smooth((s - a[0]) / (b[0] - a[0])); return [1, 2, 3].map((n) => mix(a[n], b[n], t)); };

/* ---------- The robot ---------- */
const M = { s: 1, y: 0, vy: 0, phase: 0, face: 1, go: 0, flap: 0, fs: 0, jumped: false, air: false, note: '', noteFor: 0, glide: 0, ball: 0, smash: 0, tilt: 0, idle: 0, talk: 0, ex: 0, ey: 0, home: 0, party: 0 }, cam = { x: 1, y: 0 };
let built = false, reach = 12, far = 0, focus = { b: .3, t: .3, net: 0, rim: 0, air: 1, fdc: 0 }, marks = 0, T = 0, shock = null, clear = 0;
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
  if (part(M.s).n === 'p' && !still) { O.spin = T * 24; O.legs = 1; } if (M.glide > 0) { O.spin = T * 30; O.legs = 1; }
}
function drawRobot(px, py, k, ang) {
  x.save(); x.translate(px, py); x.rotate(ang); x.translate(O.dx * k * 15, -O.dy * k * 15); x.scale(k * M.face, k); x.translate(0, -24); x.rotate((O.turn || 0) * M.face); x.translate(0, 24); x.rotate(M.tilt + (O.sport === 'run' ? .09 : 0)); x.translate(-22, -49);
  const air = M.air || O.legs, run = O.sport === 'run' && !still, walk = O.step ? .8 : run ? 1 : M.go, ph = O.step ? T * 12 : run ? T * 15 : M.phase, low = O.low || 0;
  x.lineCap = 'round'; x.strokeStyle = x.fillStyle = C.text; x.lineWidth = 3.6; x.beginPath();
  [0, 1].forEach((n) => { const a = (O.legs ? T * 16 : ph) + n * PI, hx = n ? 27.5 : 16.5; x.moveTo(hx, 34 + low); x.lineTo(hx + (O.legs ? Math.sin(a) * 5 : air ? (n ? 5 : -5) : Math.sin(a) * 7 * walk + (n ? 1 : -1) * low * .6), 47.4 - (air ? 3 : Math.max(0, Math.cos(a)) * 5 * walk)); }); x.stroke();
  x.translate(0, low - (air ? 0 : Math.abs(Math.sin(ph)) * 1.8 * walk));
  x.lineWidth = 2.2; x.beginPath(); x.moveTo(22, 12); x.lineTo(22, 6); x.stroke(); x.beginPath(); x.arc(22, 4.4, 3, 0, 7); x.fill();
  x.fillStyle = C.mirza; x.beginPath(); x.roundRect(7, 11, 30, 26, 7); x.fill();
  if (O.sport === 'run') { const w = still ? 0 : Math.sin(T * 14) * 2; x.fillStyle = x.strokeStyle = C.tee; x.fillRect(6.6, 11, 30.8, 3); x.lineWidth = 2; x.beginPath(); x.moveTo(7, 12.4); x.quadraticCurveTo(2, 11 + w, -4, 13 - w); x.moveTo(7, 12.8); x.quadraticCurveTo(3, 15 - w, -2, 18 + w); x.stroke(); }
  x.fillStyle = '#10171c'; x.beginPath(); x.roundRect(11.5, 14.5, 21, 10.5, 5.25); x.fill();
  const blink = Math.max(.14, (!still && T % 4.1 < .12 ? .14 : 1) * (1 - (O.lid || 0))), ex = clamp(M.ex * M.face + (O.eye || 0), -4, 4), ey = O.up ? -1.5 : M.ey; x.fillStyle = '#f4efe6';
  const big = 1 + .45 * smooth((M.wow || 0) / .3); for (const e of [18.05, 25.95]) { x.beginPath(); x.roundRect(e + ex - 1.45 * big, 19.8 + ey - 2.6 * blink * big, 2.9 * big, 5.2 * blink * big, 1.4 * Math.min(1, blink * 2) * big); x.fill(); }
  const talk = M.talk > 0 ? Math.sin(T * 24) * .16 : 0, twitch = still ? 0 : Math.sin(M.phase * 2) * .05 * M.go; x.translate(22, 29); const spin = O.spin || 0;
  x.rotate(twitch); x.scale(spin ? Math.cos(spin) : 1, clamp(1 + M.flap + (O.flap || 0) + talk, .3, 2.2)); x.translate(-22, -29); x.strokeStyle = '#10171c'; x.lineWidth = .8; x.fill(lip); x.stroke(lip);
  if (O.sport === 'ball') { const near = Math.min(M.ball % 2, 2 - M.ball % 2); x.translate(39, 31); x.rotate(still ? 0 : .5 - 1.3 * Math.exp(-near * 7)); x.strokeStyle = C.tee; x.fillStyle = C.tee; x.lineWidth = 2.6; x.beginPath(); x.moveTo(0, 0); x.lineTo(7, -4); x.stroke(); x.beginPath(); x.ellipse(12, -8, 6.4, 5.2, -.6, 0, 7); x.fill(); }
  x.restore();
  if (O.box) { x.save(); x.translate(px, py); x.rotate(ang); x.translate((O.dx + O.box[0]) * k * 15, -O.box[1] * k * 15); x.rotate(O.box[2]); x.fillStyle = C.text; x.fillRect(-k * 5, -k * 5, k * 10, k * 10); x.restore(); }
  if (O.z) { x.fillStyle = C.text; for (const n of [0, 1]) { const t = (O.z * .5 + n * .5) % 1; x.globalAlpha = 1 - t; x.font = `500 ${(k * (8 + t * 8)).toFixed(1)}px 'Host Grotesk', sans-serif`; x.fillText('z', px + k * (16 + t * 14), py - Math.cos(ang) * k * (38 + t * 26)); } x.globalAlpha = 1; }
}
function jump() {
  if (still || M.s > S - 1 || !['A', 'C', 'W', 'D', 'F'].includes(part(M.s).n)) return;
  if (M.air) { if (M.jumped && !M.glide) M.glide = .9; return; } // once more in the air: the moustache is a propeller
  M.vy = 17; M.jumped = true; M.air = true;
}
function mark() {
  const p = part(M.s), c = Math.floor(M.s - p.a), who = p.n === 'A' && c >= 52 ? (c < 67 ? 'person' : 'mouse') : '', hill = p.n === 'A' && c >= 19 && c < 47; marks++;
  wow(who || (p.n === 'C' && c < 54 ? 'alive' : O.sport === 'ball' ? 'smash' : hill ? 'hill' : 'other'));
  if (who) hello[who === 'mouse' ? 1 : 0] = 1.8; if (O.sport === 'ball') M.smash = 3; if (p.n === 'C') shock = { x: HOLE + c, t: 0 };
  if (hill || p.n === 'D') { if (more(p.n, c) < 2) left.set(p.n + c, more(p.n, c) + 1); } else { paint.add(p.n + c); if (c) paint.add(p.n + (c - 1)); }
}
// Straight to a place, with nothing in between
function leap(s) { const o = $('.opening'); o.style.transition = 'none'; setTimeout(() => { o.style.transition = ''; }, 80); M.s = s; M.y = ground(s); M.vy = 0; M.air = M.jumped = false; M.glide = M.go = 0; scrollTo({ top: s <= 1 ? 0 : s * per, behavior: 'instant' }); const [a] = pose(s, M.y), [, b] = pose(s, M.y); cam.x = a; cam.y = b; }

function update(dt) {
  T += dt; const want = clamp(scrollY / per, 1, S) || 1;
  const was = M.s, d = want - M.s;
  if (still) { M.s = want; M.y = ground(M.s); M.air = false; }
  else {
    const top = Math.max(60, Math.abs(d) * 3), to = M.s + clamp(d * (1 - Math.exp(-dt * 7)), -top * dt, top * dt);
    if (part(M.s) !== part(to)) M.y += ground(to) - ground(M.s); // height is measured from a new place, he has not moved
    M.s = to; const h = ground(M.s);
    if (M.y < h) { M.y += (h - M.y) * (1 - Math.exp(-dt * 24)); if (M.vy < 0) M.vy = 0; if (h - M.y < .03) M.y = h; }
    if (M.glide > 0) { M.glide -= dt; M.vy = Math.max(M.vy - 20 * dt, 3.5); } else M.vy -= 50 * dt; M.y += M.vy * dt; if (!M.jumped) M.y = Math.min(M.y, h + 1.6);
    if (M.y <= h + .001 && M.vy <= 0) {
      if (M.y > h - .6) M.y = h; if (M.air && M.vy < -4) M.fs -= 5;
      M.vy = 0; if (M.jumped) { M.jumped = false; mark(); } M.air = false; M.glide = 0;
    } else M.air = M.y > h + .3;
  }
  const pn = part(M.s).n, v = (M.s - was) / dt; if (!M.air) { M.phase += Math.abs(v) * dt * 1.25; M.go = mix(M.go, still || pn === 'p' || pn === 'q' ? 0 : clamp(Math.abs(v) / 5), .25); } if (Math.abs(v) > .4) M.face = Math.sign(v);
  M.fs += ((M.air ? clamp(-M.vy / 17, -1, 1) * .5 : 0) - M.flap) * dt * 260; M.fs *= Math.exp(-dt * 9); M.flap = clamp(M.flap + M.fs * dt, -.6, .9); M.tilt += ((M.air ? 0 : M.go * .07) - M.tilt) * .2;
  reach = Math.max(reach, M.s + 11 + clamp((M.s - 10) / 14) * 8); hello = hello.map((v) => Math.max(0, v - dt)); M.smash = Math.max(0, M.smash - dt); if (!still) M.ball += dt * (M.smash > 0 ? 1.7 : 1);
  { const k = M.s - P.F.a; O.sport = end > .02 ? '' : k > 3 && k < 23 ? 'run' : k >= 23 && k < 33 ? 'cheer' : k > 40 && k < 50 ? 'ball' : ''; if (O.sport === 'ball') M.face = 1; M.party = still ? +(O.sport === 'cheer') : mix(M.party, +(O.sport === 'cheer'), 1 - Math.exp(-dt * 5)); }
  if (shock && (shock.t += dt) > 1.6) shock = null;
  { const k = M.s - P.C.a, to = k < 11 ? [.3, .3, 0, 0, 1, 0] : k < 21.5 ? [1, .14, 0, 0, 0, 0] : k < 29.5 ? [.8, .14, 0, 0, 0, 1] : k < 37.5 ? [.3, 1, 0, 0, 0, .5] : k < 45.5 ? [1, 1, 0, 1, 0, 1] : [1, 1, 1, .5, 0, .8], q = still ? 1 : 1 - Math.exp(-dt * 6); Object.keys(focus).forEach((n, i) => { focus[n] = mix(focus[n], to[i], q); }); }
  end = clamp((scrollY - S * per) / ZOOM); { const was2 = M.home, walk = clamp((end - .17) / (MEET - .17)), goal = (walk < .2 ? walk * walk * 2.5 : walk - .1) / .9 * HOME; M.home = still || Math.abs(goal - was2) < .02 ? goal : mix(was2, goal, 1 - Math.exp(-dt * 9)); far = Math.max(far, Math.min(HOME, M.home + 9 * +(end > .17))); if (end > .02) { const v = (M.home - was2) / dt; M.go = still ? 0 : clamp(Math.abs(v) / 12); M.phase += clamp(Math.abs(v), 0, 22) * dt * .9; if (Math.abs(v) > 1) M.face = Math.sign(v); else if (end > .95) M.face = 1; } } play(dt, !still && !M.air && Math.abs(d) < .5 && end < .02 && !O.sport && pn !== 'p' && pn !== 'q');

  M.noteFor -= dt; M.talk -= dt; M.wow = Math.max(0, (M.wow || 0) - dt); let say = M.noteFor > 0 ? M.note : LINES.find(([a, b]) => M.s >= a && M.s < b)?.[2] || ''; if (M.noteFor <= 0 && M.idle % 32 > 10 && M.idle % 32 < 15 && !say.includes('<a') && act?.n !== 'nap') say = nudge(M.s) || say;
  if (end > .02) say = FINALE.find(([a, b]) => end >= a && end < b)?.[2] || '';
  if (say !== M.said) { M.said = say; const el = $('.says'); if (say) { el.classList.toggle('big', end > .8); el.getAnimations().forEach((a) => a.cancel()); el.style.width = ''; el.innerHTML = `<span>${say}</span><i></i>`; const q = document.createRange(); q.selectNodeContents(el.firstChild); const cs = getComputedStyle(el); el.style.width = Math.ceil(q.getBoundingClientRect().width + parseFloat(cs.paddingLeft) * 2 + 1) + 'px'; M.talk = clamp(say.replace(/<[^>]+>/g, '').length * .028, .4, 1.6); if (!still) el.animate([{ opacity: 0, scale: .92 }, { opacity: 1, scale: 1 }], { duration: 170, easing: 'ease-out' }); } el.style.opacity = say ? 1 : 0; el.style.visibility = say ? 'visible' : 'hidden'; }
}

/* ---------- Drawing ---------- */
// Low screens, such as a phone on its side: keep room for the robot and his words between the menu and the line
const roomy = (y, up) => y + Math.max(0, Math.min(headH + 165, H * .8) - y) * clamp(up) - Math.max(0, y - (H - 165)) * clamp(-up);
function draw(dt) {
  const e = smooth(end / .16) * (1 - smooth((end - MEET) / .24)), over = end > .5, first = over ? e < .3 : M.s < 17 && e < .05, [ax, ay, az] = over ? [narrow ? .74 : H < 480 ? .5 : .57, narrow ? .62 : .74, 1.9] : key(narrow ? slim : wide, M.s), [mx, my, ang] = end > 0 ? homeward(M.home) : pose(M.s, M.y), [gx, gy] = over ? [1, 0] : pose(M.s, ground(M.s)); if (over) { cam.x = gx; cam.y = gy; }
  const k = still ? 1 : 1 - Math.exp(-dt * 7); cam.x += (gx - cam.x) * (still ? 1 : 1 - Math.exp(-dt * 14)); cam.y += (gy - cam.y) * k;
  // At the end the start itself is the fixed point of the zoom, close up, with him on the right and the name on the left. Back at the top, the hill needs room under the name
  const box = [WEST, EDGE, FLOOR - 4, TOP + 19], fit = Math.min((W - (narrow ? 104 : 150)) / (box[1] - box[0]), H * .74 / (box[3] - box[2])), mid = [(box[0] + box[1]) / 2, (box[2] + box[3]) / 2], low = roomy(ay * H, over ? 1 : Math.cos(end > 0 ? 0 : ang));
  const op = $('.opening'); if (op.classList.contains('off')) built = reach > 40;
  const room = clamp((low - headH - 40 - op.offsetHeight) / (17.5 * u), .5, .9), near1 = over ? az : built ? mix(room, az, smooth((M.s - 1) / 16)) : az, z = u * near1 * Math.pow(fit / u / near1, e);
  const cx = over ? 1 : mix(cam.x, mid[0], e), cy = over ? 0 : mix(cam.y, mid[1], e), sx = mix(ax * W, W / 2 + (over ? (1 - mid[0]) * fit : 0), e), sy = mix(low, H * .47 + (over ? mid[1] * fit : 0), e);
  const front = reach;
  const X = (v) => sx + (v - cx) * z, Y = (v) => sy - (v - cy) * z, pad = z * .06, lw = clamp(z * .17, 1.5, 4.6), L = cx - sx / z - 2, Rt = cx + (W - sx) / z + 2, Up = cy + sy / z + 2, Dn = cy - (H - sy) / z - 2, seen = (a, b, c, d) => b > L && a < Rt && d > Dn && c < Up;
  x.clearRect(0, 0, W, H); const block = (c, y, lift = 0) => x.rect(X(c) + pad, Y(y + 1) + pad - lift * z * 7, z - 2 * pad, z - 2 * pad), rise = (s) => still ? +(front > s) : smooth((front - s) / 5), fill = (c, f) => { x.fillStyle = c; x.beginPath(); f(); x.fill(); };

  // Hill and castle
  if (seen(19, 50, 0, TOP + 6)) {
    for (let c = Math.max(19, Math.floor(L)); c < Math.min(47, Rt); c++) {
      const t = rise(c); if (t <= 0) continue; const own = step(HILL, c), castle = c >= 29; x.globalAlpha = t;
      fill(C.mass, () => { for (let y = 0; y < (castle ? 4 : own); y++) block(c, y, 1 - t); });
      if (castle) fill(C.stone, () => { for (let y = 4; y < own; y++) if (!(c >= 36 && c < 39 && y < (c === 37 ? 7 : 6)) && !((c === 32 || c === 33) && y === 8)) block(c, y, 1 - t); });
      if (more('A', c)) fill(C.mirza, () => { for (let y = own; y < own + more('A', c); y++) block(c, y); });
    }
    const f = rise(46); x.globalAlpha = f; if (f > 0) { const fx = X(45), fy = Y(TOP), w = still ? 0 : Math.sin(T * 3) * z * .2; x.strokeStyle = C.text; x.lineWidth = lw * .7; x.beginPath(); x.moveTo(fx, fy); x.lineTo(fx, fy - z * 5 * f); x.stroke(); fill(C.text, () => { x.moveTo(fx, fy - z * 5 * f); x.lineTo(fx + z * 2.4, fy - z * 4.2 * f + w); x.lineTo(fx, fy - z * 3.3 * f); }); } x.globalAlpha = 1;
  }
  // A person and a mouse. The mouse breathes faster
  const breath = (v) => still ? 0 : Math.sin(T * v), show = (c, f) => { const t = rise(c); if (t <= 0) return; x.globalAlpha = t; f(.7 + .3 * t); x.globalAlpha = 1; };
  if (seen(50, 92, TOP, TOP + 19)) {
    const w = hello[0] > 0 ? 1 : 0, j = hello[1] > 0 ? Math.abs(Math.sin(hello[1] * 5.2)) * 17 : 0;
    show(PERSON + 1, (g) => drawPerson(x, C, X(PERSON), Y(TOP), z * .17 * g, { T, still, chest: true, breath: breath(1.7), happy: w, R: w ? [1.9, 2.8 + Math.sin(T * 12) * .3] : [.16 + breath(1.7) * .015, .06], look: clamp((X(gx) - X(PERSON)) / z / 12, -1, 1) * 1.3 }));
    show(MOUSE + 1, (g) => drawMouse(x, C, X(MOUSE), Y(TOP), z * TINY * g, { T, still, chest: true, breath: breath(7), hop: j }));
  }
  // Closer: from the lung of the mouse to the lung below
  { const g = still ? +(front > 92) : smooth((front - 91) / 9), [a, b] = CHEST; if (g > 0 && seen(70, EDGE, LUNG, TOP + 6)) { x.strokeStyle = C.stone; x.lineWidth = Math.max(1, z * .08); x.globalAlpha = g * .9 * (1 - smooth((M.s - P.p.b - 4) / 12) * (1 - e)); x.beginPath(); x.arc(X(a), Y(b), z * 1.35, 0, 6.284); x.stroke(); x.setLineDash([z * .5, z * .5]); x.beginPath(); for (const [p, q] of [[RIGHT, LUNG], [EDGE, LUNG]]) { const d = Math.hypot(p - a, q - b), t = 1.35 / d; x.moveTo(X(mix(a, p, t)), Y(mix(b, q, t))); x.lineTo(X(mix(a, p, mix(t, 1, g))), Y(mix(b, q, mix(t, 1, g)))); } x.stroke(); x.setLineDash([]); x.globalAlpha = 1; } }
  // The lung
  if (front > P.C.a && seen(HOLE - 2, EDGE, UNDER, LUNG)) {
    x.save(); x.beginPath(); x.rect(X(HOLE - 2), Y(LUNG), z * (EDGE - HOLE + 2), z * DEEP); x.clip();
    const come = (kk) => still ? 1 : smooth((front - P.C.a - kk + 14) / 9);
    x.strokeStyle = C.mass; x.lineWidth = Math.max(1, z * .16); x.beginPath();
    for (const [q, y, r, w] of sacs) { const t = come(q); if (t <= 0 || HOLE + q < L - 3 || HOLE + q > Rt + 3) continue; const br = r * t * (still ? 1 : 1 + Math.sin(T * 1.1) * .025); for (let i = 0; i <= 7; i++) { const a = i / 7 * 2 * PI, n = (i + 1) / 7 * 2 * PI, p = (a2, j) => [X(HOLE + q + Math.cos(a2) * br * w[j % 7]), Y(LUNG - y + Math.sin(a2) * br * w[j % 7])], A = p(a, i), B = p(n, i + 1), m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; if (!i) x.moveTo(...m); else x.quadraticCurveTo(...A, ...m); } } x.stroke();
    const t = come(BX - 2); if (t > 0) { // the airway: a wall one cell thick
      const wallPath = () => { x.beginPath(); AIR.forEach(([a, b], i) => { const p = [X(HOLE + BX + a * BW), Y(LUNG - b * DEEP)]; if (!i) x.moveTo(...p); else { const q = AIR[i + 1] || [a, b], m = [X(HOLE + BX + (a + q[0]) / 2 * BW), Y(LUNG - (b + q[1]) / 2 * DEEP)]; x.quadraticCurveTo(...p, ...m); } }); };
      x.globalAlpha = t; x.strokeStyle = C.stone; x.lineWidth = z * .95; x.setLineDash([z * .72, z * .14]); wallPath(); x.stroke(); x.setLineDash([]); x.globalAlpha = 1; }
    const shown = [0, mix(focus.b, 1, e), mix(focus.t, 1, e)], spot = cells.map(() => null), inview = z > 9;
    cells.forEach(([q, y, , ph], i) => { const g = come(q), px = HOLE + q; if (g <= 0 || px < L || px > Rt) return; let ox = still ? 0 : Math.sin(T * .9 + ph) * .07, oy = still ? 0 : Math.cos(T * .8 + ph * 2) * .07; if (shock) { const dist = Math.hypot(px - shock.x, y), f = Math.exp(-((dist - shock.t * 26) ** 2) / 14) * 1.1 * Math.exp(-shock.t * 1.2); ox += (px - shock.x) / (dist + 1) * f; oy += y / (dist + 1) * f; } spot[i] = [X(px + ox), Y(LUNG - y - oy), z * .42 * g]; });
    for (const kind of [1, 2]) { x.globalAlpha = shown[kind]; fill(kind === 1 ? C.text : C.tee, () => cells.forEach((c, i) => { const p = spot[i]; if (!p || c[2] !== kind) return; const r = p[2] * (1 - .28 * focus.net * (1 - e)); x.moveTo(p[0] + r, p[1]); x.arc(p[0], p[1], r, 0, 6.284); })); }
    { const g = mix(focus.fdc, 1, e); if (g > .02) for (const { k, y, arms } of fdcs) { const t = g * come(k), sway = still ? 0 : Math.sin(T * .8 + k) * .08; if (t < .02 || HOLE + k < L - 3 || HOLE + k > Rt + 3) continue; const px = HOLE + k, at2 = (a, n) => [X(px + Math.cos(a) * n * t), Y(LUNG - y + Math.sin(a) * n * t)]; x.globalAlpha = g; x.strokeStyle = C.fdc; x.lineCap = 'round'; x.lineWidth = Math.max(1.6, z * .2); x.beginPath(); for (const q of arms) { const a = q.a + sway, end = at2(a + q.bend * .5, q.n), mid = at2(a, q.n * .55); x.moveTo(X(px), Y(LUNG - y)); x.quadraticCurveTo(...mid, ...end); x.moveTo(...mid); x.lineTo(...at2(a - q.bend * .7 - .3, q.n * .95)); } x.stroke(); fill(C.fdc, () => x.arc(X(px), Y(LUNG - y), z * .55 * t, 0, 6.284)); } x.globalAlpha = 1; }
    if (focus.net > .02 && e < .9) { x.globalAlpha = focus.net * (1 - e); x.strokeStyle = C.mirza; x.lineWidth = Math.max(1, z * .09); x.beginPath(); for (const [i, j] of net) if (spot[i] && spot[j] && smooth((focus.net * 60 - Math.hypot(cells[i][0] - 31, cells[i][1] - 11) * 2) / 6) > .5) { x.moveTo(spot[i][0], spot[i][1]); x.lineTo(spot[j][0], spot[j][1]); } x.stroke(); }
    if (focus.rim > .02) { x.globalAlpha = focus.rim * (1 - e); x.strokeStyle = C.text; x.lineWidth = Math.max(1.5, z * .13); x.setLineDash([z * .6, z * .45]); x.beginPath(); for (const rim of rims) rim.forEach((p, i) => { const q = rim[(i + 1) % 48], m = [X(HOLE + (p[0] + q[0]) / 2), Y(LUNG - (p[1] + q[1]) / 2)]; if (!i) { const l = rim[47]; x.moveTo(X(HOLE + (p[0] + l[0]) / 2), Y(LUNG - (p[1] + l[1]) / 2)); } x.quadraticCurveTo(X(HOLE + p[0]), Y(LUNG - p[1]), ...m); }); x.stroke(); x.setLineDash([]); }
    // names, one at a time, on the thing they name
    if (inview) for (const [k, y, name, a, col] of [[4.5, 11, 'Air sacs', focus.air], [19, 21, 'Airway', focus.air], [27.6, 8.6, 'B cells', clamp(focus.b * 3 - 1.4 - focus.t * 2 - focus.fdc * 3), C.text], [27.6, 13.4, 'FDCs', clamp(focus.fdc * 3 - 1.6 - focus.t * 2), C.fdc], [34, 8.2, 'T cells', clamp(focus.t * 3 - 1.2 - focus.b * 2), C.tee], [33.8, 2.6, 'iBALTs', clamp(focus.rim * 2 - 1)]]) {
      const g = a * (1 - e) * come(k); if (g < .03) continue; const size = Math.max(15, z * .85); x.globalAlpha = g; x.font = `600 ${size.toFixed(1)}px 'Host Grotesk', sans-serif`; const w = x.measureText(name).width + size * (col ? 2.1 : 1.2), px = X(HOLE + k), py2 = Y(LUNG - y); x.fillStyle = C.ground; x.strokeStyle = C.stone; x.lineWidth = 1.5; x.beginPath(); x.roundRect(px - w / 2, py2 - size * .95, w, size * 1.9, size * .95); x.fill(); x.stroke();
      if (col) fill(col, () => x.arc(px - w / 2 + size * .95, py2, size * .36, 0, 6.284)); x.fillStyle = C.text; x.textBaseline = 'middle'; x.fillText(name, px - w / 2 + size * (col ? 1.5 : .6), py2 + size * .06); x.textBaseline = 'alphabetic';
    }
    x.globalAlpha = 1;
    x.restore();
  }
  // Papers stand on the line, projects hang from it
  for (const sp of SPOTS) {
    const up = sp.n === 'C', cx2 = up ? HOLE + sp.k : sp.n === 'D' ? EDGE - sp.k : HOLE + sp.k, t = rise(at(sp.n, sp.k - 3)) * (up && !still ? smooth((M.s - at('C', 53)) / 3) : 1), w = sp.art ? CARD[0] : 6.6, h = sp.art ? CARD[1] : 8.4, cy2 = up ? LUNG + LIFT + h / 2 : sp.n === 'D' ? UNDER - LIFT - h / 2 : LOW + h / 2;
    const near = t > 0 && seen(cx2 - w / 2, cx2 + w / 2, cy2 - h / 2, cy2 + h / 2), on = near && t > .8 && e < .02; if (on !== sp.on) { sp.on = on; sp.a.style.visibility = on ? 'visible' : 'hidden'; if (!on) sp.hot = 0; } sp.h = still ? sp.hot : mix(sp.h, sp.hot, .2);
    if (on) { sp.a.style.width = w * z + 'px'; sp.a.style.height = h * z + 'px'; sp.a.style.transform = `translate(${X(cx2 - w / 2).toFixed(1)}px,${Y(cy2 + h / 2).toFixed(1)}px)`; } if (!near || !sp.art) continue;
    x.save(); x.globalAlpha = t; x.strokeStyle = C.stone; x.lineWidth = lw * .8; x.beginPath(); const base = up ? LUNG : UNDER, edge = up ? cy2 - h / 2 : cy2 + h / 2; for (const d of [-3.6, 3.6]) { x.moveTo(X(cx2 + d), Y(base)); x.lineTo(X(cx2 + d), Y(edge)); } x.stroke();
    x.translate(X(cx2), Y(cy2) + (up ? 1 : -1) * (1 - t) * z * -4); x.scale(z * (1 + sp.h * .045), z * (1 + sp.h * .045)); x.fillStyle = C.mass; x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, .55); x.fill(); if (sp.h > .02) { x.globalAlpha = t * sp.h; x.strokeStyle = C.mirza; x.lineWidth = .2; x.stroke(); x.globalAlpha = t; }
    x.fillStyle = C.ground; x.beginPath(); x.roundRect(-w / 2 + .3, -h / 2 + .3, w - .6, 7, .35); x.fill(); x.save(); x.clip(); x.translate(-5.5, -h / 2 + .3); x.lineCap = 'round'; ART[sp.art](x, C, still ? 2 : T, still); x.restore();
    if (z > 9) { const size = Math.max(1, 13 / z); x.fillStyle = C.text; x.textBaseline = 'middle'; x.font = `600 ${size.toFixed(3)}px 'Host Grotesk', sans-serif`; x.fillText(sp.name, -w / 2 + .6, h / 2 - 1.03); x.textBaseline = 'alphabetic'; x.strokeStyle = sp.h > .5 ? C.mirza : C.text; x.lineWidth = .17; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(w / 2 - 1.55, h / 2 - .65); x.lineTo(w / 2 - .75, h / 2 - 1.45); x.moveTo(w / 2 - 1.45, h / 2 - 1.45); x.lineTo(w / 2 - .75, h / 2 - 1.45); x.lineTo(w / 2 - .75, h / 2 - .75); x.stroke(); }
    x.restore();
  }
  // Outside
  if (front > P.F.a && seen(HOLE, HOLE + 99, LOW, LOW + 14)) {
    for (const [c, h] of [[4.5, 4.4], [10.5, 6.2], [16.5, 5]]) { const t = rise(at('F', c)); if (t <= 0) continue; const px = X(HOLE + c), g = z * t, sway = still ? 0 : Math.sin(T * .9 + c) * .12; x.strokeStyle = C.stone; x.lineCap = 'round'; x.lineWidth = g * .42; x.beginPath(); x.moveTo(px, Y(LOW) - g * .2); x.lineTo(px, Y(LOW) - g * (h - 1.6)); x.moveTo(px, Y(LOW) - g * (h - 3)); x.lineTo(px + g * .9, Y(LOW) - g * (h - 2.1)); x.stroke(); fill(C.cast.sleeve, () => { for (const [a, b, q] of [[0, .3, 1.5], [-1.1, -.7, 1.05], [1.15, -.6, 1.1]]) { x.moveTo(px + g * (a + sway + q), Y(LOW) - g * (h - .6 + b)); x.arc(px + g * (a + sway), Y(LOW) - g * (h - .6 + b), g * q, 0, 6.284); } }); fill(C.cast.shirt, () => x.arc(px + g * (-.35 + sway), Y(LOW) - g * (h + .1), g * .85, 0, 6.284)); }
    x.globalAlpha = 1; const f = (k) => rise(at('F', k)), G = (k) => X(HOLE + k), V = (y) => Y(LOW + y);
    // The finish: a chequered banner, and friends on the other side
    if (f(21) > 0) {
      x.globalAlpha = f(23); x.fillStyle = C.stone; x.fillRect(G(20.4), V(9.4), z * .3, z * 9.4); x.fillRect(G(27.3), V(9.4), z * .3, z * 9.4); x.fillStyle = '#f6f2ea'; x.fillRect(G(20.4), V(9.6), z * 7.2, z * 1.8); x.fillStyle = '#10171c'; for (let i = 0; i < 12; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2) x.fillRect(G(20.4 + i * .6), V(9.6 - j * .6), z * .6, z * .6); x.globalAlpha = 1;
    }
    const kk = M.s - P.F.a, go3 = smooth((kk - 32) / 7), walk = still || go3 <= 0 || go3 >= 1 ? 0 : clamp(M.go * 1.4), cheer = M.party, on = O.sport === 'ball', ph = still ? .5 : M.ball % 2, k1 = ph < 1 ? ph : 2 - ph, from = kk + 2.2, sz = z * .082;
    // Pickleball with a friend. The mouse keeps its eyes on the ball
    if (f(48) > 0) { x.globalAlpha = f(50); fill(C.text, () => { x.rect(G(50.9), V(2.9), z * .24, z * 2.9); x.rect(G(50.6), V(3.1), z * .84, z * .24); }); x.globalAlpha = 1; }
    if (f(32) > 0) {
      const pk = mix(34, 57.5, go3), hit = on && !still ? Math.exp(-Math.abs(ph - 1) * 7) : 0, wave = still ? 0 : Math.sin(T * 9) * .18, ready = smooth((go3 - .85) / .15);
      x.globalAlpha = f(33); drawPerson(x, C, G(pk), V(0), sz, { T, still, face: go3 > 0 && go3 < 1 && M.face > 0 ? 1 : -1, ph: pk * 1.15, walk, look: 1.4, happy: cheer > .4 || M.smash > 0, hop: still ? 0 : cheer * Math.abs(Math.sin(T * 6 + 1)) * 9, L: [mix(.2, 2.5 + wave, cheer), mix(.1, 2.85 + wave, cheer)], R: ready ? [mix(.2, .95 - hit * .5, ready), mix(.1, 1.7 + hit * .5, ready)] : [mix(.2, 2.5 - wave, cheer), mix(.1, 2.85 - wave, cheer)], paddle: ready > .3 ? .5 + hit * .9 : 0 });
      const mk = mix(38.4, 62, go3), left2 = !(go3 > 0 && go3 < 1 && M.face > 0), jolly = cheer > .3 ? Math.abs(Math.sin(T * 7)) * 22 * cheer : M.smash > 0 ? Math.abs(Math.sin(T * 8)) * 16 : walk * Math.abs(Math.sin(mk * 1.4)) * 8;
      drawMouse(x, C, G(mk + (left2 ? 1.5 : -1.5)), V(0), z * .03, { T, still, face: left2 ? -1 : 1, breath: breath(7), hop: still ? 0 : jolly, look: on ? (k1 - .5) * -1.4 : 0 }); x.globalAlpha = 1;
    }
    if (f(50) > 0) { x.globalAlpha = f(52); fill(M.smash > 0 && on ? C.mirza : C.text, () => x.arc(on ? G(mix(from, 54.2, k1)) : G(53), on ? V(mix(2.2, 5.4, k1) + 4 * k1 * (1 - k1) * (M.smash > 0 ? 1 : 2.6)) : V(.45), z * .4, 0, 6.284)); x.globalAlpha = 1; }
    if (cheer > .02) for (let i = 0; i < 70; i++) { const [h1, h2, h3] = [12.9898, 78.233, 39.425].map((q) => { const v = Math.sin((i + 1) * q) * 43758.5453; return v - Math.floor(v); }), t = (h2 + (still ? 0 : T * (.16 + h3 * .12))) % 1, px = G(17 + h1 * 27 + Math.sin(T * 2 + i) * .5), py = V(17 * (1 - t)); x.save(); x.globalAlpha = cheer * smooth((1 - t) / .15) * smooth(t / .1); x.translate(px, py); x.rotate(T * (1 + h3 * 3) + i); x.fillStyle = [C.text, C.tee, C.mirza, C.stone][i % 4]; x.fillRect(-z * .22, -z * .13 * Math.cos(T * 4 + i), z * .44, z * .26 * Math.cos(T * 4 + i)); x.restore(); }
    const G2 = (k) => G(k + 18), G3 = (k) => G(k + 16);
    // A tiny room. The lamp comes on when he walks in
    if (f(71) > 0) {
      const lit = still ? 1 : clamp(1 - (Math.abs(M.s - at('F', 77)) - 6) / 2), a = f(76); x.globalAlpha = a; x.strokeStyle = C.stone; x.lineWidth = lw * .9; x.beginPath(); x.moveTo(G2(53), V(4.2)); x.lineTo(G2(53), V(7.4)); x.lineTo(G2(59), V(10.8)); x.lineTo(G2(65), V(7.4)); x.lineTo(G2(65), V(4.2)); x.moveTo(G2(53), V(7.4)); x.lineTo(G2(65), V(7.4)); x.moveTo(G2(59), V(7.4)); x.lineTo(G2(59), V(6.4)); x.stroke();
      x.globalAlpha = a * .16 * lit; fill(C.text, () => { x.moveTo(G2(58.4), V(6)); x.lineTo(G2(55.4), V(0)); x.lineTo(G2(62.6), V(0)); x.lineTo(G2(59.6), V(6)); }); x.globalAlpha = a;
      fill(lit > .5 ? C.text : C.stone, () => { x.moveTo(G2(58.6), V(6.6)); x.lineTo(G2(59.4), V(6.6)); x.lineTo(G2(60), V(5.8)); x.lineTo(G2(58), V(5.8)); });
      fill(C.stone, () => { x.rect(G2(61.2), V(1.8), z * 3, z * .3); x.rect(G2(61.4), V(1.5), z * .25, z * 1.5); x.rect(G2(63.7), V(1.5), z * .25, z * 1.5); x.rect(G2(54.2), V(5.9), z * 1.8, z * .14); x.rect(G2(54.2), V(4.3), z * 1.8, z * .14); x.rect(G2(54.2), V(5.9), z * .14, z * 1.7); x.rect(G2(55.9), V(5.9), z * .14, z * 1.7); });
      fill(C.text, () => { for (const [p, q] of [[0, 0], [1, 0], [2, 0], [0, 1], [2, 1], [2, 2]]) x.rect(G2(61.9 + p * .5), V(2.3 + q * .5), z * .44, z * .44); }); x.globalAlpha = 1;
    }
    // A notebook, a line at a time
    if (f(87) > 0) { x.globalAlpha = f(88); fill(C.text, () => { x.moveTo(G3(72), V(0)); x.lineTo(G3(72), V(8)); x.lineTo(G3(76.8), V(8)); x.lineTo(G3(78), V(6.8)); x.lineTo(G3(78), V(0)); }); fill(C.stone, () => { x.moveTo(G3(76.8), V(8)); x.lineTo(G3(76.8), V(6.8)); x.lineTo(G3(78), V(6.8)); [3.4, 4.4, 3.8, 4.4, 2.6].forEach((w, i) => { const t = still ? 1 : clamp(T * .5 % 7 - i); if (t > 0) x.rect(G3(72.8), V(6.3 - i * 1.1), z * w * t, z * .22); }); }); x.globalAlpha = 1; }
  }
  for (const n of ['D']) for (const [id] of left) if (id[0] === n) { const c = +id.slice(1), own = 0; fill(C.mirza, () => { for (let y = own; y < own + more(n, c); y++) { const [a, b] = P[n].at(c + .5, y + .5); x.rect(X(a - .5) + pad, Y(b + .5) + pad, z - 2 * pad, z - 2 * pad); } }); }

  // The line itself
  x.strokeStyle = C.text; x.lineWidth = lw; x.lineJoin = 'miter'; x.lineCap = 'butt'; x.beginPath(); let pen = false, last = 0;
  if (L < RIGHT && Up > -2) { const stop = Math.min(front, RIGHT); for (let c = Math.max(WEST, Math.floor(L)); c < Math.min(stop, Rt); c++) {
    const h = land(c), w = Math.min(1, stop - c);
    if (!pen) x.moveTo(X(c), Y(h)); else if (h !== last) x.lineTo(X(c), Y(h)); x.lineTo(X(c + w), Y(h)); pen = true; last = h;
  } }
  const trail = (p, x0) => { const len = Math.min(front - p.a, p.len); if (len <= 0) return; let h0 = p.h(0); x.moveTo(X(x0), Y(p.at(0, 0)[1])); { const q = p.at(0, h0); x.lineTo(X(q[0]), Y(q[1])); } for (let c = 0; c < len; c++) { const h = p.h(c), w = Math.min(1, len - c); let q; if (h !== h0) { q = p.at(c, h); x.lineTo(X(q[0]), Y(q[1])); } q = p.at(c + w, h); x.lineTo(X(q[0]), Y(q[1])); h0 = h; } if (len >= p.len) { const q = p.at(p.len, 0); x.lineTo(X(q[0]), Y(q[1])); } };
  const post = (p, from, to, tail) => { if (front > p.a) { x.moveTo(X(HOLE), Y(from)); x.lineTo(X(HOLE - 2), Y(from)); x.lineTo(X(HOLE - 2), Y(mix(from, to, clamp((front - p.a) / p.len)))); } };
  if (front > P.p.a) { x.moveTo(X(RIGHT), Y(TOP)); x.lineTo(X(RIGHT), Y(mix(TOP, LUNG, clamp((front - P.p.a) / P.p.len)))); } trail(P.C, HOLE - 2); trail(P.W, EDGE); trail(P.D, EDGE); post(P.q, UNDER, LOW); trail(P.F, HOLE - 2); if (far > 0) { let d = far; x.moveTo(X(WAY[0][0]), Y(LOW)); LEGS.forEach((n, i) => { if (d <= 0) return; if (i === 3) { x.lineTo(X(WEST + 1), Y(0)); return; } const t = Math.min(1, d / n); x.lineTo(X(mix(WAY[i][0], WAY[i + 1][0], t)), Y(mix(WAY[i][1], WAY[i + 1][1], t))); d -= n; }); } x.stroke();
  { x.strokeStyle = C.mirza; x.lineWidth = lw * 1.9; x.beginPath(); for (const id of paint) { const p = P[id[0]], c = +id.slice(1), a = p.at(c, p.h(c)), b = p.at(c + 1, p.h(c)); x.moveTo(X(a[0]), Y(a[1])); x.lineTo(X(b[0]), Y(b[1])); } x.stroke(); }

  // Where the two ends meet, a light runs out along the line
  if (over && !still) { const t = clamp((end - MEET + .01) / .13); if (t > 0 && t < 1) { x.globalAlpha = 1 - t * t; x.strokeStyle = C.mirza; x.lineWidth = lw * 2.2; x.beginPath(); x.moveTo(X(1 - 17 * t), Y(0)); x.lineTo(X(1 + 17 * t), Y(0)); x.stroke(); x.globalAlpha = 1; } }

  // The robot and what he says
  const px = X(mx), py = Y(my), k1 = Math.max(z * 3.3, narrow ? 34 : 46) / 50; if (!M.air && P2.x > -900) { M.ex = mix(M.ex, clamp((P2.x - px) / 90, -1, 1) * 3.2, .15); M.ey = mix(M.ey, clamp((P2.y - py + 30) / 200, -1, 1) * 1.6 * Math.cos(ang), .15); } if (M.go > .1) { M.ex = mix(M.ex, 3 * M.face, .2); M.ey = mix(M.ey, 0, .2); }
  { const free = Math.cos(ang) > .7 && M.said && e < .05 ? clamp((py - 50 * k1 - $('.says').offsetHeight - clear - 12 - (headH + 8)) / (k1 * 15), .3, 9) : 9; O.dy = Math.min(O.dy || 0, free); if (O.box && free < 2.4) O.box = [O.box[0], Math.min(O.box[1], 3.5 + free), O.box[2]]; }
  if (O.sport === 'run' && !still) for (let i = 0; i < 3; i++) { const t = (T * 1.6 + i / 3) % 1; x.globalAlpha = (1 - t) * .5; fill(C.stone, () => x.arc(px - M.face * (14 + t * 34) * k1, py - (2 + t * 8) * k1, (1.5 + t * 3) * k1, 0, 6.284)); } x.globalAlpha = 1;
  M.near = mix(M.near || 0, +(Math.hypot(P2.x - px, P2.y - py + Math.cos(ang) * 25 * k1) < 30 * k1), .15); if (M.near > .05) { x.globalAlpha = M.near; x.fillStyle = C.text; x.font = "600 15px 'Host Grotesk', sans-serif"; x.textAlign = 'center'; x.fillText('Mirza', px + Math.sin(ang) * -34, py + Math.cos(ang) * 14 + 8); x.textAlign = 'left'; x.globalAlpha = 1; }
  drawRobot(px, py - (O.sport === 'cheer' && !still && M.go < .5 ? Math.abs(Math.sin(T * 7)) * 20 * k1 : 0), k1, ang); const tall = 50 * k1, hx = px + Math.sin(ang) * tall * .5, hy = py - Math.cos(ang) * tall * .5; $('#jumper').style.transform = `translate(${hx - 25}px,${hy - 30}px)`;
  const el = $('.says'), w = el.offsetWidth, h = el.offsetHeight, up = Math.cos(ang), lift = Math.max(0, O.dy || 0) * k1 * 15 + (O.box ? k1 * 38 : 0); let qx, qy, tx, ty;
  if (!first && e > .5) { qx = px - w / 2; qy = Y(FLOOR) + tall + 14; tx = null; ty = -5; }
  else if (first || Math.abs(up) < .7) { const side = px + tall * .5 + w + 24 < W || Math.abs(up) < .7 && px < W * .6; qx = side ? (Math.abs(up) < .7 ? px + tall + 16 : px + tall * .5 + 14) : px - w / 2; qy = side ? hy - h / 2 - 4 : py + 18; tx = side ? -5 : over ? null : w / 2 - 6; if (over && !side) qx = W - w - W * .05; ty = side ? h / 2 - 6 : -5; }
  else {
    const p = part(M.s); let peak = 0; if (e < .05) for (let j = -w / 2 / z; j <= w / 2 / z; j++) if (M.s + j > p.a && M.s + j < Math.min(p.b, front) && true) peak = Math.max(peak, ground(M.s + j) - ground(M.s));
    if (e < .05) { const k = M.s - P.F.a; peak = Math.max(peak, k > 69 && k < 85 ? 11.4 : k >= 85 ? 8.8 : k > 17 && k < 34 ? 10.4 : k > 1 && k < 69 ? 6.4 : 0); }
    clear += (Math.max(0, peak * z - tall) - clear) * (1 - Math.exp(-dt * 10)); const shelf = e < .05 && (p.n === 'D' ? 2 : M.s > 50 && M.s < 87 || p.n === 'C' && M.s > at('C', 53) ? 1 : 0), beside = shelf > 0, below = shelf ? shelf === 1 : up < 0 || e > .5, off = beside ? 14 : 12 + lift + clear;
    qx = px - w / 2; qy = shelf === 2 ? Y(UNDER) - h - 14 : below ? (beside ? Y(gy) : py) + (up < 0 ? tall : 0) + off : py - tall - h - off; tx = null; ty = below ? -5 : h - 7;
  }
  const qx2 = clamp(qx, 12, Math.max(12, W - w - 12)), qy2 = clamp(qy, headH + 8, H - h - 12); el.style.transform = `translate(${qx2.toFixed(1)}px,${qy2.toFixed(1)}px)`; const tip = el.querySelector('i'); if (tip) { tip.style.left = (tx ?? clamp(px - qx2 - 6, 12, w - 26)).toFixed(1) + 'px'; tip.style.top = ty.toFixed(1) + 'px'; }
op.classList.toggle('off', M.s > 8 && end < .88 || end > 0 && end < .88); op.style.display = M.s > 24 && end < .5 ? 'none' : ''; op.classList.toggle('high', built); op.style.bottom = over ? `${Math.round(H - low + u * 6.3 + (narrow ? 70 : 34))}px` : built ? `${Math.round(H - low + 17.5 * z + 8)}px` : ''; $('.source').classList.toggle('on', M.s > at('C', 11) && M.s < at('C', 54) && end === 0);
}

/* ---------- Input ---------- */
const P2 = { x: -999, y: -999 };
addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { P2.x = e.clientX; P2.y = e.clientY; } }, { passive: true });
addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && e.button === 0 && !e.target.closest('a,button,.words,.site-menu')) jump(); });
addEventListener('click', (e) => { if (e.pointerType !== 'mouse' && !e.target.closest('a,button,.words,.site-menu')) jump(); });
$('#jumper').addEventListener('click', jump);
addEventListener('keydown', (e) => { if (e.key === ' ' && !e.target.closest?.('a,button,input') && marks) { e.preventDefault(); if (!e.repeat) jump(); } }); // space scrolls as usual until the visitor has started to jump
const PLACES = { '#top': 1, '#about': at('A', 45), '#practice': at('C', 28), '#compute': at('C', 49), '#publications': at('C', 65), '#build': at('W', 8), '#projects': at('D', 14), '#patoq': at('D', 14), '#cellrank': at('D', 35), '#mouse-lung': at('D', 56), '#explore': at('F', 12) };
const visit = (hash) => { if (hash === '#connect') { leap(S - 1); scrollTo({ top: road, behavior: 'instant' }); } else if (PLACES[hash]) leap(PLACES[hash]); };
document.querySelectorAll('.site-header a').forEach((a) => { const to = new URL(a.href); if (to.origin !== location.origin || to.pathname.replace(/index\.html$/, '') !== location.pathname.replace(/index\.html$/, '')) return; a.addEventListener('click', (e) => { e.preventDefault(); history.replaceState(null, '', to.hash || location.pathname); visit(to.hash || '#top'); }); });
addEventListener('hashchange', () => visit(location.hash));
addEventListener('themechange', colors);
addEventListener('resize', size);
const frame = (dt) => { for (let n = Math.ceil(dt / .03), i = 0; i < n; i++) update(dt / n); // a slow screen must not slow the walk
  draw(dt); };
let then = 0; const loop = (ms) => { frame(clamp((ms - then) / 1000, .001, .25)); then = ms; requestAnimationFrame(loop); };
// Coming back from another page continues where the visitor left the line
addEventListener('pagehide', () => { try { sessionStorage.setItem('line', scrollY / road); } catch { /* storage is off */ } });
const back = () => { try { return performance.getEntriesByType('navigation')[0]?.type === 'back_forward' ? +sessionStorage.getItem('line') || 0 : 0; } catch { return 0; } };
history.scrollRestoration = 'manual'; colors(); size(); const place = back(); if (place) { leap(Math.min(S - 1, place * road / per)); scrollTo({ top: place * road, behavior: 'instant' }); } else visit(location.hash); requestAnimationFrame(loop);
window.line = { M, P, S, ZOOM, frame, jump, leap, get per() { return per; }, get marks() { return marks; } };
