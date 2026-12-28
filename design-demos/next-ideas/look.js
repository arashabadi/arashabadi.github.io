// Colours, a sharp canvas, and Mirza as a drawing. Shared by the sketches.
import { MOUSTACHE, still } from './helpers.js';
import { palette } from './figures.js';
export const C = {}, painters = new Set();
export function paint() {
  const css = getComputedStyle(document.documentElement);
  for (const k of ['ground', 'mass', 'stone', 'tee', 'text', 'mirza', 'gold']) C[k] = css.getPropertyValue('--' + k).trim();
  C.soft = css.getPropertyValue('--ground-soft').trim(); C.fdc = C.gold; C.cast = palette(document.documentElement.dataset.theme === 'light');
  painters.forEach((f) => f());
}
// ratio(width) gives the height. draw(x, W, H) gets CSS pixels
export function canvas(el, ratio, draw) {
  const x = el.getContext('2d'); let W = 0, H = 0;
  const again = () => { if (!W || !C.text) return; x.setTransform(1, 0, 0, 1, 0, 0); const d = el.width / W; x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H); draw(x, W, H); };
  new ResizeObserver(() => { W = el.clientWidth; H = Math.round(ratio(W)); const d = Math.min(2, devicePixelRatio || 1); el.style.height = H + 'px'; el.width = W * d; el.height = H * d; again(); }).observe(el);
  painters.add(again); return again;
}
const lip = new Path2D(MOUSTACHE);
// Feet at px, py. h is his height
export function drawMirza(x, px, py, h, o = {}) {
  const k = h / 49, { face = 1, walk = 0, ph = 0, turn = 0, paddle = false, swing = 0 } = o; x.save(); x.translate(px, py); x.rotate(turn); x.scale(k * face, k); x.translate(-22, -49);
  x.strokeStyle = x.fillStyle = C.text; x.lineCap = 'round'; x.lineWidth = 3.6; x.beginPath(); for (const n of [0, 1]) { const a = Math.sin(ph + n * Math.PI) * 7 * walk, l = n ? 27.5 : 16.5; x.moveTo(l, 34); x.lineTo(l + a, 47.4 - Math.max(0, Math.cos(ph + n * Math.PI)) * 4 * walk); } x.stroke();
  x.lineWidth = 2.2; x.beginPath(); x.moveTo(22, 12); x.lineTo(22, 6); x.stroke(); x.beginPath(); x.arc(22, 4.4, 3, 0, 7); x.fill();
  x.fillStyle = C.mirza; x.beginPath(); x.roundRect(7, 11, 30, 26, 7); x.fill(); x.fillStyle = '#10171c'; x.beginPath(); x.roundRect(11.5, 14.5, 21, 10.5, 5.25); x.fill(); x.fillStyle = '#f4efe6'; for (const e of [18, 26]) { x.beginPath(); x.roundRect(e - .4, 17.2, 2.9, 5.2, 1.4); x.fill(); } x.strokeStyle = '#10171c'; x.lineWidth = .8; x.fill(lip); x.stroke(lip);
  if (paddle) { x.translate(38, 31); x.rotate(.5 - swing * 1.8); x.strokeStyle = x.fillStyle = C.tee; x.lineWidth = 2.8; x.beginPath(); x.moveTo(0, 0); x.lineTo(8, -5); x.stroke(); x.beginPath(); x.ellipse(14, -9, 7.5, 6, -.6, 0, 7); x.fill(); }
  x.restore();
}
export { still };
