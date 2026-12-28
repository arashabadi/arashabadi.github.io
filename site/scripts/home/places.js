// Two homes on the way: Persepolis in Iran, and Birmingham, Alabama. k is the middle of each place, in blocks.
import { TAU } from "../helpers.js";
const UAB = "#1e6b52", FONT = "'Host Grotesk', sans-serif";
const pen = ({ x, z, at }) => {
  const shape = (col, pts) => {
    x.fillStyle = col;
    x.beginPath();
    pts.forEach((p, i) => (i ? x.lineTo(...at(...p)) : x.moveTo(...at(...p))));
    x.closePath();
    x.fill();
  };
  return {
    shape,
    box: (col, k, y, w, h) => {
      const [a, b] = at(k, y + h);
      x.fillStyle = col;
      x.fillRect(a, b, w * z, h * z);
    },
    line: (col, wide, ...p) => {
      x.strokeStyle = col;
      x.lineWidth = wide * z;
      x.beginPath();
      p.forEach((q, i) => (i ? x.lineTo(...at(...q)) : x.moveTo(...at(...q))));
      x.stroke();
    },
    dot: (col, k, y, r) => {
      x.fillStyle = col;
      x.beginPath();
      x.arc(...at(k, y), r * z, 0, TAU);
      x.fill();
    },
  };
};
export function drawCypress(V, k, y, h) {
  const { x, C, at } = V, { line } = pen(V), w = h * .19;
  x.lineCap = "round";
  line(C.stone, .26, [k, y], [k, y + h * .2]);
  x.fillStyle = C.tee;
  x.beginPath();
  x.moveTo(...at(k, y + h));
  x.bezierCurveTo(...at(k + w, y + h * .66), ...at(k + w * 1.15, y + h * .2), ...at(k, y + h * .1));
  x.bezierCurveTo(...at(k - w * 1.15, y + h * .2), ...at(k - w, y + h * .66), ...at(k, y + h));
  x.fill();
}

/* ---------- Persepolis ---------- */
export function drawPersepolis(V, k, g) {
  if (g <= 0) return;
  const { x, C, T, z, still, at } = V, { shape, box, line, dot } = pen(V), top = 1.7;
  x.save();
  x.lineJoin = "round";
  x.lineCap = "butt";
  x.save();
  x.beginPath();
  x.rect(at(k - 12, 0)[0], at(0, 20)[1], 24 * z, 20 * z);
  x.clip();
  x.globalAlpha = g * .16;
  dot(C.fdc, k + .4, 6.4, 5.4);
  x.globalAlpha = g * .1;
  dot(C.fdc, k + .4, 6.4, 7.2 + (still ? 0 : Math.sin(T * .7) * .15));
  x.restore();
  x.globalAlpha = g;
  drawCypress(V, k - 7.5, 0, 7.6);
  drawCypress(V, k + 7.6, 0, 6.2);
  // A column: a bell at the foot, a fluted shaft, and two bulls that once carried the roof
  const column = (c, h, whole = true) => {
    shape(C.text, [[c - .72, top], [c + .72, top], [c + .42, top + .75], [c - .42, top + .75]]);
    box(C.text, c - .37, top + .7, .74, h - .7);
    for (const f of [-.2, 0, .2]) line(C.stone, .07, [c + f, top + .9], [c + f, top + h - .1]);
    if (!whole) {
      return shape(C.text, [[c - .37, top + h - .05], [c + .37, top + h - .05], [c + .3, top + h + .35], [
        c + .02,
        top + h + .1,
      ], [c - .22, top + h + .5]]);
    }
    const y = top + h;
    box(C.text, c - .55, y, 1.1, .5);
    box(C.stone, c - .55, y + .5, 1.1, .12);
    box(C.text, c - .42, y + .62, .84, .4);
    for (const d of [-1, 1]) { // one bull looks each way: chest, folded legs, neck, head, horn
      const p = (a, b) => [c + d * a, y + 1 + b];
      shape(C.text, [
        p(-.05, 0),
        p(1.02, 0),
        p(1.3, .16),
        p(1.16, .42),
        p(1.05, .85),
        p(1.26, .84),
        p(1.62, .76),
        p(1.74, .9),
        p(1.68, 1.14),
        p(1.42, 1.5),
        p(1.02, 1.56),
        p(.72, 1.18),
        p(.45, .72),
        p(-.05, .62),
      ]);
      line(C.fdc, .2, p(1.2, 1.5), p(1.14, 1.86), p(1.34, 2.16), p(1.66, 2.2));
      shape(C.text, [p(.98, 1.46), p(.56, 1.72), p(.92, 1.2)]);
      dot(C.ground, ...p(1.36, 1.17), .08);
    }
  };
  // The terrace with its double stairway, and stepped battlements at both ends
  box(C.stone, k - 6.3, 0, 12.6, top);
  shape(C.mass, [[k - 5.2, 0], [k - 1.3, top], [k + 1.3, top], [k + 5.2, 0]]);
  for (let i = 1; i < 8; i++) {
    for (const d of [-1, 1]) {
      line(C.ground, .06, [k + d * (5.2 - i * .49), 0], [k + d * (5.2 - i * .49), top * i / 8]);
    }
  }
  for (const d of [-1, 1]) {
    for (let i = 0; i < 2; i++) {
      const c = k + d * (5.8 - i * 1.15);
      box(C.stone, c - .45, top, .9, .28);
      box(C.stone, c - .28, top + .28, .56, .26);
      box(C.stone, c - .12, top + .54, .24, .24);
    }
  }
  column(k - 5, 8.2);
  column(k - 1.2, 8.2);
  column(k + .9, 4.4, false);
  column(k + 5, 8.2);
  // A doorway of the palace, with its curved crown
  box(C.stone, k + 2.1, top, .6, 4.2);
  box(C.stone, k + 3.6, top, .6, 4.2);
  box(C.stone, k + 2.1, top + 4.2, 2.1, .55);
  shape(C.stone, [[k + 2, top + 4.75], [k + 4.3, top + 4.75], [k + 4.65, top + 5.5], [k + 1.65, top + 5.5]]);
  for (let i = 0; i < 6; i++) line(C.ground, .06, [k + 2.2 + i * .38, top + 4.85], [k + 2.1 + i * .42, top + 5.4]);
  // Twelve petals, the flower of its walls
  for (const c of [-.62, .62]) {
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * TAU;
      line(C.fdc, .09, [k + c, .85], [k + c + Math.cos(a) * .4, .85 + Math.sin(a) * .4]);
    }
  }
  x.restore();
}

/* ---------- Birmingham ---------- */
const TOWERS = [[-7.6, 1.9, 5.4], [-5.5, 2.2, 8.8], [-3.1, 1.7, 6.2], [-1.2, 2.4, 10.4], [1.4, 1.8, 7.2]]; // left side, width, height
export function drawBirmingham(V, k, g, wave = 0) {
  if (g <= 0) return;
  const { x, C, T, z, still, at } = V, { shape, box, line, dot } = pen(V);
  x.save();
  x.lineJoin = "round";
  x.lineCap = "round";
  x.globalAlpha = g;
  // Red Mountain, where the iron came from
  x.fillStyle = C.cast.sleeve;
  x.beginPath();
  x.moveTo(...at(k + 1.6, 0));
  x.bezierCurveTo(...at(k + 4.6, .6), ...at(k + 5.4, 4), ...at(k + 8.6, 4));
  x.bezierCurveTo(...at(k + 11.6, 4), ...at(k + 12.6, .8), ...at(k + 15, 0));
  x.fill();
  TOWERS.forEach(([a, w, h], i) => {
    box(i % 2 ? C.stone : C.mass, k + a, 0, w, h);
    if (i === 3) {
      box(C.stone, k + a + .5, h, w - 1, .7);
      line(C.stone, .12, [k + a + w / 2, h + .7], [k + a + w / 2, h + 2.2]);
      dot(C.mirza, k + a + w / 2, h + 2.2, .14);
    }
    for (let r = 1; r < h - .6; r += .95) {
      for (let c = 0; c < 3; c++) {
        if ((r * 7 + c * 5 + i * 3) % 4 > 1.1) box(C.fdc, k + a + .3 + c * (w - .6) / 3 + .06, r, .3, .42);
      }
    }
  });
  // The furnaces that built the city
  for (const c of [-9.8, -8.7]) {
    box(C.stone, k + c, 0, .6, 6.6);
    box(C.mirza, k + c, 5.6, .6, .35);
  }
  box(C.mass, k - 10.4, 0, 2.5, 1.7);
  // Vulcan, god of the forge, on his tower. He holds up a new spear point
  const a = k + 8.6;
  box(C.stone, a - .75, 3.7, 1.5, 4.7);
  box(C.text, a - 1.25, 8.2, 2.5, .42);
  for (const c of [-.35, .05, .4]) line(C.mass, .06, [a + c, 4], [a + c, 8]);
  const y = 8.6, iron = C.text, p = (m, n) => [a + m, y + n];
  line(iron, .5, p(-.32, 0), p(-.27, 1.5));
  line(iron, .5, p(.34, 0), p(.24, 1.5));
  shape(C.stone, [p(-.62, 1), p(.6, 1), p(.45, 2.5), p(-.45, 2.5)]);
  shape(iron, [p(-.46, 2.4), p(.46, 2.4), p(.72, 4), p(-.72, 4)]);
  dot(iron, a, y + 4.5, .42);
  shape(C.stone, [p(-.3, 4.4), p(.3, 4.4), p(0, 3.8)]);
  const up = wave > 0 ? Math.sin(T * 9) * .12 : 0;
  line(iron, .38, p(-.62, 3.85), p(-1.12, 4.7), p(-1.05 + up, 5.9));
  shape(C.fdc, [p(-1.05 + up, 7.5), p(-.72 + up, 6.6), p(-1.05 + up, 5.9), p(-1.38 + up, 6.6)]);
  line(iron, .38, p(.62, 3.8), p(1.02, 3), p(1.1, 2.1));
  line(C.fdc, .16, p(1.1, 2.3), p(1.1, 1.2));
  box(C.fdc, a + .72, y + .95, .76, .36);
  shape(C.stone, [p(.7, 0), p(1.6, 0), p(1.45, .4), p(1.8, .92), p(.6, .92), p(.88, .4)]);
  // The flag of the university, in its green and gold
  const f = k - 3.3, w = 4.4, h = 2.5, b = 11.2;
  line(C.text, .16, [f, 0], [f, b + h + .3]);
  dot(C.fdc, f, b + h + .4, .2);
  const sway = (i) => (still ? 0 : Math.sin(T * 2.6 - i * .9) * .16 * i / 4);
  const cloth = (col, lo, hi) => {
    x.fillStyle = col;
    x.beginPath();
    for (let i = 0; i <= 8; i++) x.lineTo(...at(f + i / 8 * w, b + hi + sway(i / 2)));
    for (let i = 8; i >= 0; i--) x.lineTo(...at(f + i / 8 * w, b + lo + sway(i / 2)));
    x.fill();
  };
  cloth(UAB, 0, h);
  cloth("#e3b65f", 0, .32);
  x.fillStyle = "#fff";
  x.textAlign = "center";
  x.textBaseline = "middle";
  x.font = `800 ${(z * 1.5).toFixed(1)}px ${FONT}`;
  x.fillText("UAB", ...at(f + w / 2, b + h / 2 + .12 + sway(2)));
  x.restore();
}
