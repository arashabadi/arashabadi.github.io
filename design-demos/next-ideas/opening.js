// Four ways to begin. Every scene is drawn in a space of 100 by 56; the line is at y = 42.
// Between two scenes we either look closer (zoom, at the point eye) or walk on (walk).
import { C, canvas, drawMirza, still } from './look.js';
import { drawMouse, drawPerson } from './figures.js';
import { drawNode, drawParty, drawVessel, drawVirus, drawWedding } from './scenes.js';
const $ = (q) => document.querySelector(q), TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); }, ONE = () => 1;
let T = 2, rs = 5; const R = () => (rs = rs * 16807 % 2147483647) / 2147483647;
const line = (x, a = -20, b = 120) => { x.strokeStyle = C.text; x.lineWidth = .7; x.beginPath(); x.moveTo(a, 42); x.lineTo(b, 42); x.stroke(); };
const box = (x, c, ...r) => { x.fillStyle = c; x.beginPath(); x.roundRect(...r); x.fill(); };
const dot = (x, c, px, py, r) => { x.fillStyle = c; x.beginPath(); x.arc(px, py, r, 0, TAU); x.fill(); };
function scope(x, px, py, k) { // a microscope, 20 units high
  x.save(); x.translate(px, py); x.scale(k, k); x.lineCap = 'round'; x.strokeStyle = C.text; x.lineWidth = 1.6; x.beginPath(); x.moveTo(-6, 0); x.lineTo(7, 0); x.stroke(); x.lineWidth = 1.5; x.beginPath(); x.arc(-1, -8, 8.4, -1.1, 1.25); x.stroke();
  x.strokeStyle = C.tee; x.beginPath(); x.moveTo(-6.5, -5); x.lineTo(1, -5); x.stroke(); x.translate(-3, -12); x.rotate(-.42); x.strokeStyle = C.text; x.lineWidth = 3; x.beginPath(); x.moveTo(0, 5); x.lineTo(0, -4); x.stroke(); x.strokeStyle = C.gold; x.lineWidth = 2.2; x.beginPath(); x.moveTo(0, -6); x.lineTo(0, -8); x.stroke(); x.restore();
}
const sacs = Array.from({ length: 90 }, (_, i) => ({ x: (i % 13) * 8.6 - 4 + R() * 3, y: Math.floor(i / 13) * 8.6 + 1 + R() * 3, r: 3.3 + R() * 1.3, a: R() * 6 }));
const tissue = (x) => { x.strokeStyle = C.stone; x.lineWidth = .35; for (const s of sacs) { x.beginPath(); for (let i = 0; i <= 8; i++) { const a = i / 8 * TAU, r = s.r * (1 + Math.sin(a * 3 + s.a) * .12); i ? x.lineTo(s.x + Math.cos(a) * r, s.y + Math.sin(a) * r) : x.moveTo(s.x + r, s.y); } x.stroke(); } };
const star = (x, px, py, s, t) => { x.strokeStyle = x.fillStyle = C.gold; x.lineCap = 'round'; x.lineWidth = .7 * s; x.beginPath(); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + Math.sin(t + i) * .12; x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(a + .3) * 2.4 * s, py + Math.sin(a + .3) * 2.4 * s, px + Math.cos(a) * 4.4 * s, py + Math.sin(a) * 4.4 * s); } x.stroke(); x.beginPath(); x.arc(px, py, 1.7 * s, 0, TAU); x.fill(); };
// The scenes of the homepage think in pixels, so they get ten times more room
const world = (x, z, ox, oy, ...draws) => { x.save(); x.scale(.1, .1); const V = { x, C, T, z: z * 10, still, at: (k, y) => [(ox + k * z) * 10, (oy - y * z) * 10] }; draws.forEach((d) => d(V)); x.restore(); };

const S = {
  bench: { say: 'Arash looks at very small things.', eye: [66.5, 18.4], draw(x, u) {
    line(x); box(x, C.mass, 50, 30, 34, 1.6, .5); box(x, C.mass, 53, 31, 1.4, 11, 0); box(x, C.mass, 79.5, 31, 1.4, 11, 0); drawPerson(x, C, 42, 42, .33, { T, still, side: true, look: 1.5, lean: .1, R: [1.15, 1.75], L: [.3, .8] }); scope(x, 69, 29.6, .95); drawMirza(x, mix(20, 57.5, smooth(u * 1.6)), mix(42, 29.8, smooth((u - .25) * 3)), 8.5, { walk: u < .6 ? 1 : 0, ph: u * 40 });
  } },
  field: { say: 'Through the eyepiece: a slice of lung.', eye: [61, 27], draw(x, u) {
    x.save(); x.beginPath(); x.arc(50, 28, 26, 0, TAU); x.clip(); x.fillStyle = C.ground; x.fillRect(0, 0, 100, 56); tissue(x); x.strokeStyle = C.tee; x.lineWidth = 1.5; x.setLineDash([1.3, .35]); x.beginPath(); x.ellipse(61, 27, 8.5, 6.5, .3, 0, TAU); x.fillStyle = C.ground; x.fill(); x.stroke(); x.setLineDash([]); x.restore(); x.strokeStyle = C.text; x.lineWidth = 1.2; x.beginPath(); x.arc(50, 28, 26, 0, TAU); x.stroke(); drawMirza(x, 38 + u * 9, 31, 7, { walk: 1, ph: u * 30 });
  } },
  airway: { say: 'Oh. We are not alone in here.', eye: [82, 41], draw(x, u) {
    box(x, C.mass, -10, 0, 120, 8, 0); for (const y of [9.5, 43.5]) for (let i = -1; i < 23; i++) { box(x, C.tee, i * 4.6, y, 4.2, 3.6, .8); x.strokeStyle = C.tee; x.lineWidth = .25; x.beginPath(); for (let j = 0; j < 4; j++) { const a = i * 4.6 + .8 + j, up = y > 20 ? -1 : 1, b = y > 20 ? y : y + 3.6; x.moveTo(a, b); x.lineTo(a + Math.sin(T * 5 + a * .5) * .6, b + up * 1.7); } x.stroke(); }
    for (let i = 0; i < 5; i++) drawVirus(x, C, mix(8, 78, clamp(u * 1.1)) + (i % 3) * 7 - i, mix(20 + i * 2.6, 34 + (i % 2) * 3, u) + Math.sin(T * 2 + i) * 1.2, 2.3, T + i); drawMirza(x, mix(-6, 52, u), 41.5, 11, { walk: 1, ph: u * 46 });
  } },
  alarm: { say: 'This cell saw it. It runs to tell the others.', draw(x, u) {
    tissue(x); drawVirus(x, C, 30, 23, 2.4, T); drawVirus(x, C, 24, 31, 2, T + 2); const p = smooth((u - .25) / .75), px = mix(36, 88, p), py = 26 + Math.sin(p * 9) * 2; star(x, px, py, 1.25, T * 2); if (u > .15) drawVirus(x, C, px + 1.6, py - 2.6, 1, 1); drawMirza(x, mix(10, 72, p), 50, 11, { walk: p > 0 && p < 1 ? 1 : 0, ph: p * 40 });
  } },
  node: { say: 'The lymph node hears the news. A wedding hall!', draw(x, u) { world(x, 1.8, 10, 14, (V) => drawNode(V, ONE), (V) => drawWedding(V, ONE, 0)); x.strokeStyle = C.text; x.lineWidth = .6; x.beginPath(); x.moveTo(-20, 14); x.lineTo(120, 14); x.stroke(); drawMirza(x, mix(6, 48, u), 14, 7.5, { walk: 1, ph: u * 36 }); } },
  vessel: { say: 'New cells travel: first lymph, then blood.', draw(x, u) { world(x, 2.2, -56, 0, (V) => drawVessel(V, ONE, 26, 71)); drawMirza(x, mix(14, 84, u), 29.5, 7.5, { walk: 1, ph: u * 44 }); } },
  party: { say: 'Back in the lung. No plan, no seats: a party!', draw(x, u) {
    for (const [a, b] of [[24, 40], [47, 45], [70, 39]]) { for (let i = 0; i < 46; i++) { const r = Math.sqrt(i / 46) * 10, q = i * 2.4; dot(x, i < 22 ? C.text : C.tee, a + Math.cos(q) * r + Math.sin(T * 7 + i) * .15, b + Math.sin(q) * r * .92, .72); } star(x, a, b, .7, T); }
    world(x, 2.1, -42, 24, (V) => drawParty(V, ONE, 0, 1)); x.strokeStyle = C.text; x.lineWidth = .6; x.beginPath(); x.moveTo(-20, 24); x.lineTo(120, 24); x.stroke(); drawMirza(x, mix(36, 58, u), 24 - Math.abs(Math.sin(T * 7)) * 1.6, 8, { turn: Math.sin(T * 7) * .22 });
  } },
  street: { say: 'Something small follows Arash home.', eye: [51.5, 18.6], draw(x, u) { line(x); drawPerson(x, C, 50, 58, .52, { T, still, look: -1.6 }); x.fillStyle = C.soft; x.fillRect(-20, 42.4, 140, 20); line(x); const p = smooth(u * 1.25); drawVirus(x, C, mix(6, 47, p), mix(30, 13, p) + Math.sin(T * 3) * 1.4, 2, T); drawMirza(x, mix(-4, 36, p), 42, 9, { walk: p < 1 ? 1 : 0, ph: p * 44 }); } },
  mouse: { say: 'He studies this in mice, so we follow one.', eye: [59, 30], draw(x, u) { line(x); drawMouse(x, C, 24, 42, .58, { T, still, chest: true, breath: Math.sin(T * 5) }); drawMirza(x, mix(4, 18, u), 42, 9, { walk: 1, ph: u * 20 }); } },
  room: { say: 'Arash builds tiny rooms by hand.', eye: [64, 33], draw(x, u) {
    line(x); x.strokeStyle = C.stone; x.lineWidth = .8; x.beginPath(); x.moveTo(22, 42); x.lineTo(22, 16); x.lineTo(50, 5); x.lineTo(78, 16); x.lineTo(78, 42); x.moveTo(50, 5); x.lineTo(50, 13); x.stroke(); x.globalAlpha = .14; x.fillStyle = C.gold; x.beginPath(); x.moveTo(48, 15); x.lineTo(33, 42); x.lineTo(67, 42); x.lineTo(52, 15); x.fill(); x.globalAlpha = 1; box(x, C.gold, 47, 13, 6, 2.4, 1); box(x, C.mass, 56, 36.5, 17, 1, .3); box(x, C.mass, 57.5, 37, .8, 5, 0); box(x, C.mass, 71, 37, .8, 5, 0); scope(x, 64.5, 36.3, .42); box(x, C.tee, 27, 22, 9, 6, .5); box(x, C.text, 28, 34, 12, 3, .8); box(x, C.text, 28, 30, 2, 6, .8); drawMirza(x, mix(-4, 46, smooth(u * 1.3)), 42, 7.5, { walk: u < .77 ? 1 : 0, ph: u * 50 });
  } },
  desk: { say: 'And in the room, a desk. And on the desk…', eye: [49.5, 14], draw(x, u) { box(x, C.mass, -10, 44, 120, 3, 0); scope(x, 53, 43.5, 1.75); drawMirza(x, mix(14, 32, u), 44, 13, { walk: 1, ph: u * 18 }); } }
};
const WAYS = {
  both: [['bench', 'field', 'airway', 'alarm', 'node', 'vessel', 'party'], 'My favourite. It shows what Arash does, and then the cells give the reason to travel: the infection starts in the lung, cells carry the news to the lymph node, and answers come back by lymph and blood.'],
  scope: [['bench', 'field', 'party'], 'The shortest way. It shows the real work first, but there is less adventure.'],
  virus: [['street', 'mouse', 'airway', 'alarm', 'node'], 'More of a chase. The mouse stays, but now it has a reason to be there.'],
  room: [['room', 'desk', 'field', 'party'], 'Small worlds inside small worlds, like the name of the blog. It shows the hands before the science.']
};
const slider = $('#walk'), says = $('#line'), why = $('#why'); let way = 'both', now = 0;
const again = canvas($('#stage'), (w) => w * .56, (x, W, H) => {
  const list = WAYS[way][0], p = now * (list.length - .001), i = Math.floor(p), f = p - i, a = S[list[i]], b = S[list[i + 1]], go = b ? smooth((f - .66) / .34) : 0, k = W / 100; x.scale(k, k); x.lineJoin = 'round';
  const u = clamp(f / .66);
  if (!go) a.draw(x, b ? u : clamp(f / .9));
  else if (a.eye) { const [ex, ey] = a.eye, s = Math.exp(go * 3); x.save(); x.translate(mix(ex, 50, go), mix(ey, 28, go)); x.scale(s, s); x.translate(-ex, -ey); a.draw(x, 1); x.restore(); x.save(); x.beginPath(); x.arc(mix(ex, 50, go), mix(ey, 28, go), 1.5 + 60 * go ** 2, 0, TAU); x.clip(); x.fillStyle = C.soft; x.fillRect(0, 0, 100, 56); x.translate(50, 28); x.scale(mix(.3, 1, go), mix(.3, 1, go)); x.translate(-50, -28); b.draw(x, 0); x.restore(); x.strokeStyle = C.text; x.lineWidth = .8; x.beginPath(); x.arc(mix(ex, 50, go), mix(ey, 28, go), 1.5 + 60 * go ** 2, 0, TAU); x.stroke(); }
  else for (const [s, d, q] of [[a, -100 * go, 1], [b, 100 - 100 * go, 0]]) { x.save(); x.translate(d, 0); x.beginPath(); x.rect(0, 0, 100, 56); x.clip(); s.draw(x, q); x.restore(); }
  const say = (go > .5 ? b : a).say; if (says.textContent !== say) says.textContent = say;
});
const choose = (name) => { way = name; now = 0; slider.value = 0; why.textContent = WAYS[name][1]; document.querySelectorAll('[data-opening]').forEach((q) => q.setAttribute('aria-pressed', q.dataset.opening === name)); again(); };
document.querySelectorAll('[data-opening]').forEach((q) => q.addEventListener('click', () => choose(q.dataset.opening)));
slider.addEventListener('input', () => { now = slider.value / 1000; again(); }); slider.setAttribute('aria-label', 'Walk through the story');
choose('both');
// The small movements run only while the picture is on the screen
let seen = false, id = 0; const tick = (ms) => { T = ms / 1000; again(); if (seen) id = requestAnimationFrame(tick); };
if (!still) new IntersectionObserver(([e]) => { seen = e.isIntersecting; cancelAnimationFrame(id); if (seen) id = requestAnimationFrame(tick); }).observe($('#stage'));
window.opening = { go: (n, v) => { choose(n); now = v; slider.value = v * 1000; again(); }, WAYS };
