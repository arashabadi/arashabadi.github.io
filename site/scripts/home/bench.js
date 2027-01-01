// The lab bench: cells pass a laser, a slice of lung glows, and many slices become a lung in 3D. Drawings, not data.
import { clamp, mix, smooth } from "../helpers.js";
import { bell, between, dice, faded, isIn, LOBE, pen, pill } from "./kit.js";

const R = dice(41);
// Flow cytometry: each cell has a colour and a place in the plot
const COUNT = 90;
const flow = Array.from({ length: COUNT }, (_, i) => {
  const kind = [0, 1, 1, 2, 0, 1][i % 6], [a, b] = [[3, 2.6], [7.6, 7.4], [2.6, 7.8]][kind];
  return { kind, a: clamp(a + bell(R) * 1.5, .5, 10.3), b: clamp(b + bell(R) * 1.4, .5, 10) };
});
// Cells of one slice, and a nest of them that goes through many slices
const SLICES = 9, sheet = [];
for (let n = 0; n < SLICES; n++) {
  const size = .62 + .38 * Math.sin((n + .8) / SLICES * Math.PI), dots = [];
  for (let i = 0, tries = 0; i < 46 && tries < 900; tries++) {
    const nest = i < 24, a = nest ? 3.1 + bell(R) * .8 : R() * 6, b = nest ? .6 + bell(R) * .9 : (R() - .5) * 12;
    if (!isIn(LOBE, a / size, b / size) || Math.hypot(a - 2, b + 2.6) < .9) continue;
    dots.push([a, b, nest ? i % 3 ? 0 : 1 : 2 + i % 2]);
    i++;
  }
  sheet.push({ size, dots });
}
const big = [];
for (let tries = 0; big.length < 190 && tries < 5000; tries++) {
  const nest = big.length < 95, a = nest ? 3.2 + bell(R) * .85 : R() * 6, b = nest ? .5 + bell(R) * 1 : (R() - .5) * 12;
  if (!isIn(LOBE, a, b) || Math.hypot(a - 1.9, b + 2.6) < 1) continue;
  big.push([a, b, nest ? big.length % 4 ? 0 : 1 : big.length % 3 ? 3 : 2, R()]);
}

export function drawBench(V, s, come) {
  const { x, C, T, z, still } = V, { box, line, dot, shape, ring, glow } = pen(V);
  const full = (a, b) => still ? 1 : clamp((s - a) / (b - a)), cols = [C.text, C.tee, C.fdc], t0 = still ? 2.2 : T;
  /* One by one through the laser */
  faded(V, come(9), () => {
    const k = 12, beam = 8.4;
    shape(C.pale, [k - 2.8, 17.4], [k + 2.8, 17.4], [k + .55, 13.4], [k - .55, 13.4]);
    box(C.stone, k - 3.2, 17.3, 6.4, .7, .2);
    box(C.stone, k - .55, 12, .25, 1.5);
    box(C.stone, k + .3, 12, .25, 1.5);
    box(C.stone, 3, beam - 1.3, 5.2, 2.6, .5); // the laser
    box(C.tee, 8, beam - .5, .8, 1, .15);
    box(C.stone, 17, beam - 1.6, 1.6, 3.2, .4); // the eye that sees the signal
    box(C.stone, 4.6, 0, .5, beam - 1.2);
    box(C.stone, 17.5, 0, .5, beam - 1.5);
    x.globalAlpha *= .55 + (still ? 0 : Math.sin(T * 9) * .07);
    line(C.tee, .3, [8.8, beam], [17, beam]);
    x.globalAlpha = come(9);
    shape(C.mass, [k - 1.9, 0], [k + 1.9, 0], [k + 2.3, 3], [k - 2.3, 3]);
    for (let i = 0; i < 6; i++) {
      const p = (t0 * .55 + i / 6) % 1, n = Math.floor(t0 * .55 + i / 6) * 6 - i, y = 15.8 - p * 13.4;
      const col = cols[flow[((n % COUNT) + COUNT) % COUNT].kind], hit = Math.exp(-((y - beam) ** 2) * 1.6);
      if (hit > .05) glow(col, k, y, 3.2, hit * .8);
      dot(col, k, y, .48 + hit * .16);
    }
    pill(V, k, 20, "Flow cytometry", between(s, 8, 36));
  });
  faded(V, come(22), () => {
    const k = 23, y = 2.6;
    line(C.stone, .2, [k, y + 11.4], [k, y], [k + 12, y]);
    const seen = Math.round(full(9, 30) * COUNT);
    for (let i = 0; i < seen; i++) dot(cols[flow[i].kind], k + flow[i].a, y + flow[i].b, .24);
    const gate = full(23, 28);
    if (gate > 0) {
      x.globalAlpha *= gate;
      ring(C.fdc, .18, k + 7.6, y + 7.4, 3.5 * mix(1.3, 1, gate), 3.3 * mix(1.3, 1, gate), [.6, .45]);
    }
  });
  /* One slice: grey, until the light has passed */
  faded(V, come(44), () => {
    const k = 50, y = 7.5, f = 1.08, lit = full(50, 60), edge = mix(-7.2, 7.2, lit);
    x.globalAlpha *= .45; // the glass it lies on
    box(C.mass, k - 2.2, .15, 11.4, 16.6, .4);
    box(C.stone, k - 2.2, 14.6, 11.4, 2.15, .4);
    x.globalAlpha = come(44);
    const path = () => {
      x.beginPath();
      LOBE.forEach((
        [a, b],
        i,
      ) => (i ? x.lineTo(...V.at(k + a * f, y + b * f)) : x.moveTo(...V.at(k + a * f, y + b * f))));
      x.closePath();
    };
    path();
    x.fillStyle = C.mass;
    x.fill();
    x.strokeStyle = C.stone;
    x.lineWidth = Math.max(1, z * .2);
    x.stroke();
    dot(C.ground, k + 1.9 * f, y - 2.6 * f, .8 * f);
    ring(C.stone, .25, k + 1.9 * f, y - 2.6 * f, .8 * f);
    for (const [a, b, kind, turn] of big) {
      const on = b < edge || still, beat = still ? 1 : .85 + .15 * Math.sin(T * 2 + turn * 30);
      if (on && turn < .22) glow([C.text, C.fdc, C.tee, C.stone][kind], k + a * f, y + b * f, .95, .55 * beat);
      dot(on ? [C.text, C.fdc, C.tee, C.stone][kind] : C.stone, k + a * f, y + b * f, on ? .25 : .15);
    }
    if (lit > 0 && lit < 1) {
      x.globalAlpha *= .8;
      line(C.fdc, .16, [k - 1.6, y + edge * f], [k + 8.6, y + edge * f]);
    }
    x.globalAlpha = come(44);
    pill(V, k + 3.4, 18, "One slice, 2D", between(s, 44, 66));
  });
  /* Many slices: they come down on each other, and the nest goes through all of them */
  faded(V, come(68), () => {
    const k = 77, join = full(64, 76), gap = mix(1.95, 1.02, smooth(join)), turn = still ? .5 : T * .35;
    const cos = Math.cos(turn), sin = Math.sin(turn), f = 1.18;
    const put = (a, b, n) => { // a, b on the slice, n its floor: turned around and seen from above
      const p = (a - 2.9) * f, q = b * f * .9;
      return [k + p * cos - q * sin, 2.6 + n * gap + (p * sin + q * cos) * .34];
    };
    sheet.forEach(({ size, dots }, n) => {
      const t = smooth(join * 2.4 - n * .16 + .2);
      if (t <= 0) return;
      const up = (1 - t) * 5;
      x.globalAlpha = come(68) * t;
      x.beginPath();
      LOBE.forEach(([a, b], i) => {
        const [p, q] = put(2.9 + (a - 2.9) * size, b * size, n);
        i ? x.lineTo(...V.at(p, q + up)) : x.moveTo(...V.at(p, q + up));
      });
      x.closePath();
      x.fillStyle = C.mass;
      x.globalAlpha *= .62;
      x.fill();
      x.globalAlpha = come(68) * t;
      x.strokeStyle = C.stone;
      x.lineWidth = Math.max(1, z * .12);
      x.stroke();
      for (const [a, b, kind] of dots) {
        const [p, q] = put(a, b, n);
        dot([C.text, C.fdc, C.tee, C.stone][kind], p, q + up, kind < 2 ? .27 : .17);
      }
    });
    x.globalAlpha = come(68);
    pill(V, k, mix(21.4, 16.6, smooth(join)), "Many slices, 3D", between(s, 66, 92));
  });
}
