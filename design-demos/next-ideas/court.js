// Pickleball, in feet. The net is at 0, Mirza plays on the left (below 0), Arash on the right.
import { C, canvas, drawMirza, still } from './look.js';
import { drawPerson } from './figures.js';
const $ = (q) => document.querySelector(q), TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const KITCHEN = 7, BASE = 22, EDGE = 28.5, NETH = 2.9, G = 32, WIN = 3, SPEED = 21, REACH = 3.6, FULL = 1.1; // FULL: seconds to load a full shot
export const g = { on: false, me: 0, he: 0, x: -16, want: -16, hold: 0, power: 0, swing: 0, sw: 0, ax: 16, aw: 16, ball: null, wait: 0, fall: 0, over: '', rally: 0, walk: 0, awalk: 0, t: 0 };
const says = $('#calls'), start = $('#serve'), call = (t) => { if (says.textContent !== t) says.textContent = t; };
// A shot from (x, y) that lands at spot after t seconds
const shot = (x, y, spot, t, by) => ({ x, y, vx: (spot - x) / t, vy: G * t / 2 - y / t, by, spot, bounces: 0 });
const aim = (power, x = g.x) => ({ spot: x + 9 + 35 * power, t: .62 + .6 * power });
const over = (from, y, { spot, t }) => { const s = -from / ((spot - from) / t); return s < 0 || s > t ? -1 : y + (G * t / 2 - y / t) * s - G / 2 * s * s; }; // height above the net
export const verdict = (power, x = g.x) => { const a = aim(power, x); return a.spot <= 0 || over(x + 1.5, 2.6, a) < NETH ? 'net' : a.spot > BASE ? 'out' : 'in'; };
function serve() { g.rally = 0; g.ball = shot(g.ax - 2, 3.6, -13 - Math.random() * 5, 1.35, 'he'); g.wait = 0; }
function point(mine, text) { if (!g.on) return; mine ? g.me++ : g.he++; g.ball = null; g.wait = 1.7; g.hold = 0; call(text); if (g.me >= WIN || g.he >= WIN) { g.on = false; g.over = mine ? 'won' : 'lost'; call(mine ? `${text} We won, ${g.me} to ${g.he}!` : `${text} Arash won, ${g.he} to ${g.me}.`); start.hidden = false; start.textContent = 'Play again'; } }
export function hit() { if (!g.on || !g.hold) return; g.power = clamp(g.hold / FULL); g.hold = 0; g.swing = .26; g.sw = 1; }
export function step(dt) {
  g.t += dt; g.sw = Math.max(0, g.sw - dt * 4); if (g.fall) { g.fall += dt; if (g.fall > 1.5) { g.fall = 0; g.x = g.want = -16; } }
  if (!g.on) return; if (g.hold) g.hold += dt;
  if (!g.fall) { const d = clamp(g.want - g.x, -SPEED * dt, SPEED * dt) * (g.hold ? .6 : 1); g.x += d; g.walk = Math.abs(d) > .01 ? g.walk + Math.abs(d) * 1.6 : 0; if (g.x < -EDGE) { g.fall = .01; return point(false, 'Too far back. I fell off!'); } if (g.x > -1.6) g.x = -1.6; }
  const b = g.ball; if (!b) { g.aw = 16; } else if (b.by === 'me' && !g.miss) g.aw = b.bounces ? g.aw : clamp(b.spot + b.vx * .2 + .5, 2.5, 31); // where the ball is after its bounce
  const legs = Math.max(3, 16 - g.rally * 3.4), e = clamp(g.aw - g.ax, -legs * dt, legs * dt); /* he gets tired in a long rally */ g.ax += e; g.awalk = Math.abs(e) > .01 ? g.awalk + Math.abs(e) * 1.4 : 0;
  if (!b) { if ((g.wait -= dt) < 0 && !g.fall) serve(); return; }
  const was = b.x; b.x += b.vx * dt; b.vy -= G * dt; b.y += b.vy * dt;
  if (was * b.x <= 0 && was !== b.x && b.y < NETH && b.by === 'me') return point(false, 'Into the net. More force!');
  if (g.swing > 0) { g.swing -= dt; if (b.by === 'he' && Math.abs(b.x - g.x - 1) < REACH && b.y < 7) {
    if (!b.bounces && g.x > -KITCHEN) return point(false, 'In the kitchen, let it bounce first.');
    const a = aim(g.power); g.ball = shot(g.x + 1.5, Math.max(2, Math.min(b.y, 3.4)), a.spot, a.t, 'me'); g.swing = 0; return; } }
  if (b.y <= 0 && b.vy < 0) {
    b.y = 0; b.bounces++;
    if (b.bounces > 1) return b.by === 'he' ? point(false, 'Too late. My legs are short.') : point(true, ['He could not reach it!', 'Clean!', 'He is still running.'][g.me % 3]);
    if (b.by === 'me' && b.x > BASE) return point(false, 'Out! That was too long.');
    b.vy = -b.vy * .7; b.vx *= .72;
  }
  if (b.by === 'me' && b.bounces === 1 && b.vy < 2 && Math.abs(b.x - g.ax) < (g.rally > 5 ? 0 : 3 - g.rally * .35)) { g.rally++; g.ball = shot(g.ax - 1.5, Math.max(1.6, b.y), -[4.5, 9, 13, 17, 20][Math.floor(Math.random() * 5)], 1.12 + Math.random() * .25, 'he'); }
}
const again = canvas($('#court'), (w) => Math.max(w * .42, 230), (x, W, H) => {
  const z = W / 63, X = (f) => W / 2 + (f + .5) * z, floor = H - Math.max(46, z * 4), Y = (f) => floor - f * z, small = Math.max(12, z * 1.15); x.font = `600 ${small}px 'Host Grotesk', sans-serif`; x.textAlign = 'center'; x.lineCap = 'round';
  const bar = (a, b, col, h) => { x.fillStyle = col; x.fillRect(X(a), floor, (b - a) * z, h); }; bar(-EDGE, 34, C.mass, z * 1.3); bar(-BASE, BASE, C.tee, z * 1.3); x.globalAlpha = .45; bar(-KITCHEN, KITCHEN, C.ground, z * 1.3); x.globalAlpha = 1;
  x.fillStyle = C.text; for (const f of [-BASE, -KITCHEN, KITCHEN, BASE]) x.fillRect(X(f) - 1, floor, 2, z * 1.3 + 6); x.fillText(W < 600 ? '22' : '22 ft', X(-BASE), floor + z * 1.3 + 6 + small); x.fillText(W < 600 ? '7' : 'kitchen, 7 ft', X(-KITCHEN + (W < 600 ? 0 : 1.5)), floor + z * 1.3 + 6 + small); x.fillText('out', X(BASE + 4), floor + z * 1.3 + 6 + small); x.fillStyle = C.mirza; x.fillText('edge', X(-EDGE) + small, floor + z * 1.3 + 6 + small);
  x.strokeStyle = C.text; x.lineWidth = Math.max(2, z * .25); x.beginPath(); x.moveTo(X(0), floor); x.lineTo(X(0), Y(NETH)); x.stroke(); x.fillStyle = C.text; x.fillRect(X(-.5), Y(NETH), z, z * .3);
  if (g.hold) { // where it would land
    const p = clamp(g.hold / FULL), a = aim(p), v = verdict(p), col = v === 'in' ? C.text : C.mirza, vy = G * a.t / 2 - 2.6 / a.t; x.fillStyle = col; for (let i = 1; i < 16; i++) { const s = a.t * i / 16; x.beginPath(); x.arc(X(g.x + 1.5 + (a.spot - g.x - 1.5) * i / 16), Y(2.6 + vy * s - G / 2 * s * s), Math.max(1.5, z * .16), 0, TAU); x.fill(); }
    x.beginPath(); x.ellipse(X(a.spot), floor + z * .5, z * 1.5, z * .45, 0, 0, TAU); x.fill(); x.fillStyle = C.text; x.fillText({ in: 'in', out: 'too long', net: 'net' }[v], X(clamp(a.spot, -26, 27)), floor - z * 1.2);
    const l = X(g.x) - z * 2.5, t = Y(9.5), w = z * 5; x.fillStyle = C.mass; x.fillRect(l, t, w, z * .8); x.fillStyle = col; x.fillRect(l, t, w * p, z * .8);
  }
  drawPerson(x, C, X(g.ax), floor, z * .062, { T: g.t, still, face: -1, look: 1.3, walk: g.awalk ? .9 : 0, ph: g.awalk, R: [.95, 1.7], L: [.2, .2], paddle: .6, happy: g.over === 'lost' });
  const f = g.fall; drawMirza(x, X(g.x) - f * z * 2, floor + f * f * z * 14, z * 4.4, { walk: g.walk ? 1 : 0, ph: g.walk, turn: -f * 3, paddle: true, swing: g.sw - clamp(g.hold / FULL) * .5 });
  if (g.ball) { const b = g.ball; x.globalAlpha = .35; x.fillStyle = C.ground; x.beginPath(); x.ellipse(X(b.x), floor + z * .5, z * .7, z * .2, 0, 0, TAU); x.fill(); x.globalAlpha = 1; x.fillStyle = C.gold; x.beginPath(); x.arc(X(b.x), Y(b.y + .4), Math.max(4, z * .5), 0, TAU); x.fill(); }
  x.fillStyle = C.text; x.font = `600 ${small * 1.3}px 'Host Grotesk', sans-serif`; for (const [s, n, name, col] of [[-1, g.me, 'Mirza', C.mirza], [1, g.he, 'Arash', C.tee]]) { x.textAlign = s < 0 ? 'right' : 'left'; x.fillStyle = C.text; x.fillText(name, W / 2 + s * small * 5.4, small * 2.2); for (let i = 0; i < WIN; i++) { x.fillStyle = i < n ? col : C.mass; x.beginPath(); x.arc(W / 2 + s * small * (1.2 + i * 1.3), small * 1.8, small * .45, 0, TAU); x.fill(); } }
});
const el = $('#court'), feet = (e) => { const r = el.getBoundingClientRect(); return ((e.clientX - r.left) / r.width - .5) * 63 - .5; };
let from = null; // a finger moves him by how far it slides, a mouse calls him to its place
el.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') g.want = clamp(feet(e), -30, -1.6); else if (from) g.want = clamp(from.x + (feet(e) - from.f) * 1.3, -30, -1.6); });
el.addEventListener('pointerdown', (e) => { if (!g.on || e.button) return; from = { x: g.x, f: feet(e) }; try { el.setPointerCapture(e.pointerId); } catch { /* the pointer is gone */ } g.hold = .001; });
el.addEventListener('pointerup', () => { from = null; hit(); }); el.addEventListener('pointercancel', () => { from = null; g.hold = 0; }); el.addEventListener('contextmenu', (e) => e.preventDefault());
const keys = {}; el.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') g.want = Math.max(-30, g.x - 3); else if (e.key === 'ArrowRight') g.want = Math.min(-1.6, g.x + 3); else if (e.key === ' ') { if (!e.repeat && g.on) g.hold = .001; } else return; keys[e.key] = 1; e.preventDefault(); });
el.addEventListener('keyup', (e) => { if (e.key === ' ') { e.preventDefault(); hit(); } if (e.key.startsWith('Arrow')) g.want = g.x; }); el.addEventListener('blur', () => { g.hold = 0; });
export function begin() { Object.assign(g, { on: true, me: 0, he: 0, x: -16, want: -16, ax: 16, ball: null, wait: .8, over: '', fall: 0, hold: 0 }); call('Hold to load, let go to hit.'); start.hidden = true; el.focus({ preventScroll: true }); loop(); }
start.addEventListener('click', begin);
let then = 0, id = 0, seen = true; const frame = (ms) => { const dt = Math.min(.04, (ms - then) / 1000 || .016); then = ms; step(dt * .85); again(); if ((g.on || g.fall) && seen) id = requestAnimationFrame(frame); };
const loop = () => { cancelAnimationFrame(id); then = performance.now(); id = requestAnimationFrame(frame); };
new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && g.on) loop(); }).observe(el); // the game waits when it is not on the screen
window.court = { g, step, hit, begin, verdict, again };
