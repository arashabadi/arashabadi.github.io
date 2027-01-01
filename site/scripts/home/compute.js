// The other half of his work: he writes code, a supercomputer runs it, and the data becomes cells.
// It ends with one thought: every dot is a cell, and the cells come from a lung.
// s is how far Mirza has walked into the scene, come(k) lets something appear when the line has reached k.
import { clamp, mix, smooth, TAU } from "../helpers.js";
import { bell, CODE, dice, faded, inside, isIn, LOBE, pen, person, pill, reach, SCREEN } from "./kit.js";

/* ---------- What a screen can show ---------- A picture of 30 by 18 units. u goes from 0 to 1 */
const LINES = [
  // The space after import is a fixed one: tools/check-links.py would take the word for a real import
  [["import\u00a0", 1], ["scanpy ", 0], ["as ", 1], ["sc", 0]],
  [["lung = sc.", 0], ["read_h5ad", 2], ['("lung.h5ad")', 0]],
  [["sc.pp.", 0], ["pca", 2], ["(lung)", 0]],
  [["sc.pp.", 0], ["neighbors", 2], ["(lung)", 0]],
  [["sc.tl.", 0], ["umap", 2], ["(lung)", 0]],
  [["sc.pl.", 0], ["umap", 2], ["(lung)", 0]],
];
const LETTERS = LINES.flat().reduce((n, [t]) => n + t.length, 0);
function code(V, u) {
  const { x, T, z, still, at } = V, size = 1.34;
  let left = Math.round(u * LETTERS), end = [2.4, 15];
  x.font = `500 ${(size * z).toFixed(2)}px ${CODE}`;
  x.textBaseline = "middle";
  const wide = x.measureText("m").width / z;
  LINES.forEach((parts, i) => {
    let k = 2.4;
    const y = 15 - i * 2.45;
    for (const [text, kind] of parts) {
      if (left <= 0) return;
      const t = text.slice(0, left);
      left -= t.length;
      x.fillStyle = [SCREEN.text, SCREEN.tee, SCREEN.gold][kind];
      x.fillText(t, ...at(k, y));
      k += t.length * wide;
      end = [k + .15, y];
    }
  });
  x.textBaseline = "alphabetic";
  if (still || T % 1 < .55 || u < 1) pen(V).box(SCREEN.text, end[0], end[1] - .85, .7, 1.6);
}
// The cells: first a cloud of groups, as in a UMAP, then the same cells at their places in a lung
const TYPES = [SCREEN.text, SCREEN.tee, SCREEN.gold, "#8f8b92"];
const CELLS = (() => {
  const R = dice(77),
    homes = [[-7, 3.4, 2.5, 1.7], [5.6, 4, 2.7, 1.6], [-4, -3.9, 2.2, 1.6], [6.2, -3.4, 2, 2]],
    all = [];
  const nests = [[3.2, 1.4], [-3.4, -1.6], [-2.6, 2.6]];
  for (let i = 0; i < 340; i++) {
    const kind = i % 4, [a, b, c, d] = homes[kind];
    let p, q, n = 0;
    do {
      const nest = kind < 2 && R() < .7 ? nests[i % 3] : null;
      p = nest ? nest[0] + bell(R) * 1.2 : (R() - .5) * 12.6;
      q = nest ? nest[1] + bell(R) * 1.2 : (R() - .5) * 12;
    } while (!isIn(LOBE, Math.abs(p) - .55, q) && n++ < 90);
    all.push([a + bell(R) * c, b + bell(R) * d, p, q, kind, R()]);
  }
  return all;
})();
// u colours the cells, home brings them back into the lung. The middle is 0, 0
export function cells(V, u, home, { types = TYPES, plain = SCREEN.dim, r = .27, line = SCREEN.dim } = {}) {
  const { x, T, z, still, at } = V;
  if (home > .05) {
    x.save();
    x.globalAlpha *= smooth((home - .3) / .6);
    x.strokeStyle = line;
    x.lineWidth = Math.max(1, z * .16);
    x.lineJoin = "round";
    for (const f of [-1, 1]) {
      x.beginPath();
      LOBE.forEach(([a, b], i) => (i ? x.lineTo(...at(f * (a + .55), b)) : x.moveTo(...at(f * (a + .55), b))));
      x.closePath();
      x.stroke();
    }
    x.beginPath();
    x.moveTo(...at(0, 7.4));
    x.lineTo(...at(0, 3.4));
    x.lineTo(...at(-1.5, 2));
    x.moveTo(...at(0, 3.4));
    x.lineTo(...at(1.5, 2));
    x.stroke();
    x.restore();
  }
  for (const layer of [0, 1, 2, 3]) {
    for (const on of [0, 1]) {
      x.fillStyle = on ? types[layer] : plain;
      x.beginPath();
      for (const [a, b, c, d, kind, turn] of CELLS) {
        if (kind !== layer || +(u * 1.2 > turn + .1) !== on) continue;
        const t = smooth(home * 1.7 - turn * .7),
          lift = Math.sin(t * Math.PI) * 1.2,
          w = still ? 0 : Math.sin(T * 1.3 + turn * 40) * .07;
        const [p, q] = at(mix(a, c, t) + w, mix(b, d, t) + lift + w);
        x.moveTo(p + r * z, q);
        x.arc(p, q, r * z, 0, TAU);
      }
      x.fill();
    }
  }
}
// A laptop seen from the front. w is the width of its screen
export function laptop(V, k, w, show, o = {}) {
  const { x, C, at, z } = V, { box, shape } = pen(V), h = w * .6, y = o.y ?? .9, f = w / 30;
  box(C.stone, k - w / 2 - w * .022, y - .1, w * 1.044, h + w * .044 + .1, w * .03);
  box(SCREEN.bg, k - w / 2, y + w * .012, w, h, w * .015);
  x.save();
  x.beginPath();
  x.rect(...at(k - w / 2, y + w * .012 + h), w * z, h * z);
  x.clip();
  show({ ...inside(V, k - w / 2, y + w * .012, f), a: x.globalAlpha });
  x.restore();
  if (!o.keys) {
    shape(C.pale, [k - w / 2 - .2, y], [k + w / 2 + .2, y], [k + w / 2 + 1.1, .25], [k - w / 2 - 1.1, .25]);
    box(C.stone, k - w / 2 - 1.1, 0, w + 2.2, .3, .1);
  }
}

/* ---------- The way of the data ---------- laptop, supercomputer, cells, one after another */
const DESK = { k: 27, foot: 14, size: .31, face: -1 };
function rack(V, k, n, u) {
  const { T, still } = V, { box, dot } = pen(V), C = V.C;
  box(C.stone, k, 0, 4.2, 12.4, .35);
  box(SCREEN.bg, k + .3, .5, 3.6, 11.5, .2);
  for (let i = 0; i < 8; i++) {
    const y = .9 + i * 1.38, on = u > ((i * 5 + n * 3) % 11) / 11;
    box(on ? "#24484a" : "#232b30", k + .55, y, 3.1, 1.02, .15);
    for (let j = 0; j < 3; j++) {
      const beat = still ? 1 : Math.sin(T * (4 + j) + i * 2.1 + n * 1.3 + j) > -.2;
      dot(
        on && beat ? [SCREEN.tee, SCREEN.gold, SCREEN.text][(i + j + n) % 3] : SCREEN.dim,
        k + 1 + j * .55,
        y + .5,
        .17,
      );
    }
    box(on ? SCREEN.tee : SCREEN.dim, k + 2.7, y + .4, .65, .2, .1);
  }
}
const pipe = (V, from, to, go, t) => { // a cable on the ground, with data in it
  const { C, T, still } = V, { line, box } = pen(V);
  if (t <= 0) return;
  V.x.lineCap = "round";
  line(C.stone, .22, [from, .75], [mix(from, to, t), .75]);
  if (!go) return;
  for (let i = 0; i < 5; i++) {
    const f = still ? (i + .5) / 5 : (T * .32 + i / 5) % 1;
    box([C.fdc, C.tee][i % 2], mix(from, to, f) - .28, .47, .56, .56, .1);
  }
};
export function drawData(V, s, come) {
  const { C, still } = V, { box } = pen(V), full = (a, b) => still ? 1 : clamp((s - a) / (b - a));
  faded(V, come(5), () => {
    const typing = s > 8 && s < 26 && !still ? Math.sin(V.T * 13) * .28 : 0;
    laptop(V, 13, 14, (S) => code(S, full(6, 23)));
    person(V, DESK, {
      R: reach(DESK, 1, [21.2, 1.5 + typing]).arm,
      L: reach(DESK, -1, [25, 1.3 - typing]).arm,
      happy: s > 22,
    });
    box(C.stone, 20.6, .25, 5.6, .5, .15); // the keyboard, on his side
    for (let i = 0; i < 6; i++) box(C.text, 20.9 + i * .87, .62, .66, .32, .08);
  });
  const a = come(38);
  pipe(V, 32, 38.5, s > 22, come(33));
  faded(V, a, () => {
    for (let n = 0; n < 3; n++) rack(V, 38.5 + n * 4.5, n, full(30, 44));
    pill(V, 45.2, 14.4, "HPC", 1);
  });
  pipe(V, 52, 57, s > 42, come(54));
  faded(V, come(54), () => {
    cells(inside(V, 66, 8.6, .95), full(44, 54), full(58, 66), {
      types: [C.text, C.tee, C.fdc, C.stone],
      plain: C.stone,
      line: C.stone,
    });
  });
}
