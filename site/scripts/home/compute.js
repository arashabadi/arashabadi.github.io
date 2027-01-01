// The other half of his work: code and a supercomputer. Arash stands between his computer and his tubes.
// It ends with one thought: every dot is a cell, and the cells come from a lung.
// s is how far Mirza has walked into the scene, come(k) lets something appear when the line has reached k.
import { clamp, mix, smooth, TAU } from "../helpers.js";
import { bell, between, CODE, dice, faded, inside, isIn, LOBE, pen, person, pill, reach, SCREEN } from "./kit.js";

/* ---------- What a screen can show ---------- A picture of 30 by 18 units. u goes from 0 to 1 */
const LINES = [
  [["import scanpy as sc", 1]],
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
// Many computers at once: each square is one of them, and a job takes some
function cluster(V, u) {
  const { T, still } = V, { box } = pen(V);
  for (let i = 0; i < 13; i++) {
    for (let j = 0; j < 7; j++) {
      const turn = ((i * 7 + j * 11) % 23) / 23,
        on = u * 1.25 > turn + .08,
        beat = still ? 1 : .72 + .28 * Math.sin(T * 3 + i * 1.7 + j * 2.3);
      box(SCREEN.dim, 2.5 + i * 1.95, 2.1 + j * 2.02, 1.5, 1.5, .3);
      if (on) {
        V.x.save();
        V.x.globalAlpha *= beat;
        box([SCREEN.tee, SCREEN.tee, SCREEN.gold][(i + (j >> 1)) % 3], 2.5 + i * 1.95, 2.1 + j * 2.02, 1.5, 1.5, .3);
        V.x.restore();
      }
    }
  }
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
/* ---------- Two hands ---------- Arash between his computer and his tubes, and the data goes around */
const HANDS = { k: 31, foot: 12.6, size: .28, face: 1 };
const arc = (t, top) => [mix(41.5, 16, t), mix(5.4, 7, t) + 4 * top * t * (1 - t)];
export function drawHands(V, s, come) {
  const g = come(12);
  if (g <= 0) return;
  const { x, C, T, still } = V,
    { box, line, dot, shape } = pen(V),
    full = (a, b) => still ? 1 : clamp((s - a) / (b - a));
  const q = still ? 50 : s;
  faded(V, g, () => {
    // The computers
    faded(V, come(8), () => {
      for (const n of [0, 1]) rack(inside(V, 1.2 + n * 3.3, 0, .74), 0, n, full(19, 27));
    });
    const typing = q < 30 && !still ? Math.sin(T * 13) * .25 : 0;
    const code1 = reach(HANDS, -1, [23.4, 1.3 + typing]), drop = still ? .4 : T * .55 % 1;
    const lab = reach(HANDS, 1, [38.6 + (q > 30 ? 1.2 : 0), q > 29 ? 10.6 : 8]);
    laptop(V, 16, 12.5, (S) => {
      const a = S.a,
        show = (p, r, draw) => {
          const t = smooth((q - p) / 1.6) * (1 - smooth((q - r) / 1.6));
          if (t < .02) return;
          x.save();
          x.globalAlpha = a * t;
          draw({ ...S, a: a * t });
          x.restore();
        };
      show(-99, 21, (D) => code(D, full(8, 19)));
      show(21, 41, (D) => cluster(D, full(20, 27)));
      show(
        41,
        999,
        (D) => cells({ ...D, at: (k, y) => D.at(k + 15, y + 8.6) }, full(42, 47), full(50, 56), { r: .36 }),
      );
    });
    person(V, HANDS, { L: code1.arm, R: lab.arm, look: q < 29 ? -1.6 : q < 41 ? 1.6 : 0, happy: q > 41 });
    // The tubes, and a pipette in his hand
    faded(V, come(36), () => {
      const [hk, hy] = lab.hand;
      for (let i = 0; i < 4; i++) {
        const k = 38.4 + i * 2.6, col = [C.tee, C.fdc, C.text, C.tee][i];
        x.save();
        x.beginPath();
        x.roundRect(...V.at(k, 5.2), 1.6 * V.z, 4.6 * V.z, [0, 0, .8 * V.z, .8 * V.z]);
        x.fillStyle = C.mass;
        x.fill();
        x.clip();
        x.globalAlpha *= .85;
        box(col, k, .4, 1.6, 2.1 + (i === 0 ? full(30, 40) * 1.2 : .6));
        x.restore();
        line(C.stone, .14, [k - .15, 5.2], [k + 1.75, 5.2]);
      }
      box(C.stone, 37.4, 3.3, 11.6, .4, .15);
      box(C.stone, 37.4, 0, .4, 3.5, .1);
      box(C.stone, 48.6, 0, .4, 3.5, .1);
      x.lineCap = "round";
      line(C.pale, .75, [hk, hy + 2.1], [hk, hy - .6]);
      line(C.fdc, .5, [hk, hy + 2.9], [hk, hy + 2.3]);
      shape(C.pale, [hk - .32, hy - .6], [hk + .32, hy - .6], [hk + .08, hy - 3.6], [hk - .08, hy - 3.6]);
      dot(C.cast.skin, hk, hy, 1.04);
      if (q > 30 && q < 44) dot(C.tee, hk, mix(hy - 3.8, 3.4, drop ** 2), .26);
    });
    // Round cells fly over his head and land as square numbers. Then a question comes back
    const fly = smooth((q - 41) / 3), back = smooth((q - 50) / 3);
    for (let i = 0; i < 11 && fly > 0; i++) {
      const t = still ? (i + .5) / 11 : (T * .16 + i / 11) % 1,
        [k, y] = arc(t, 13),
        col = [C.text, C.tee, C.fdc][i % 3];
      x.globalAlpha = g * fly * smooth(t / .1) * smooth((1 - t) / .1);
      if (t < .5) dot(col, k, y, .46);
      else box(col, k - .42, y - .42, .84, .84, .1);
    }
    for (let i = 0; i < 4 && back > 0; i++) {
      const t = still ? (i + .5) / 4 : (T * .12 + i / 4) % 1, [k, y] = arc(1 - t, 16.4);
      x.globalAlpha = g * back * smooth(t / .1) * smooth((1 - t) / .1);
      x.fillStyle = C.fdc;
      x.font = `700 ${(1.9 * V.z).toFixed(1)}px 'Host Grotesk', sans-serif`;
      x.textAlign = "center";
      x.fillText("?", ...V.at(k, y - .6));
      x.textAlign = "left";
    }
    x.globalAlpha = g;
    pill(V, 4.4, 11, "HPC", between(q, 18, 30));
  });
}
