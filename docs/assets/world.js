// Small helpers shared by the pages.
export const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
export function run(frame) {
  let then = performance.now();
  const loop = (now) => { frame(clamp((now - then) / 1000, .001, .04)); then = now; requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
}
