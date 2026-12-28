// The people, the mouse and the pictures along the line. Plain canvas shapes: nothing is loaded.
import { clamp, mix, PI, smooth, TAU } from "../scripts/helpers.js";
const DARK = {
  skin: "#d3a27c",
  shade: "#b98861",
  hair: "#6b4a36",
  shirt: "#2f7470",
  sleeve: "#286561",
  pants: "#8d8b90",
  leg: "#7a787e",
  shoe: "#f6f2ea",
  fur: "#b9b7b3",
  far: "#96948f",
  belly: "#dad7d0",
  ear: "#8c7a6c",
  ink: "#10171c",
};
const LIGHT = {
  ...DARK,
  skin: "#c8946c",
  shade: "#ad7a53",
  hair: "#4a3226",
  shirt: "#2c7a74",
  sleeve: "#246660",
  pants: "#5b6367",
  leg: "#4c5357",
  shoe: "#101214",
  fur: "#858b8d",
  far: "#6b7173",
  belly: "#b3b8b9",
  ear: "#6d5a4d",
};
export const palette = (light) => (light ? LIGHT : DARK);

// A window into the chest: two lungs that breathe
function lens(x, C, cx, cy, r, breath) {
  x.fillStyle = "#10171c";
  x.strokeStyle = C.text;
  x.lineWidth = r * .13;
  x.beginPath();
  x.arc(cx, cy, r, 0, TAU);
  x.fill();
  x.stroke();
  x.save();
  x.translate(cx, cy + r * .06);
  x.scale(r / 10, r / 10);
  x.strokeStyle = "#f6f2ea";
  x.lineWidth = 1.1;
  x.lineCap = "round";
  x.beginPath();
  x.moveTo(0, -7);
  x.lineTo(0, -2.6);
  x.lineTo(-2.2, -.4);
  x.moveTo(0, -2.6);
  x.lineTo(2.2, -.4);
  x.stroke();
  x.fillStyle = "#5fa39d";
  const b = 1 + breath * .09;
  for (const f of [-1, 1]) {
    x.save();
    x.translate(f * 1.3, 0);
    x.scale(f * b, b);
    x.beginPath();
    x.moveTo(0, -1.6);
    x.bezierCurveTo(.4, -5.4, 2.4, -6, 3.8, -3.6);
    x.bezierCurveTo(5.4, -.8, 6, 2.8, 5.2, 4.8);
    x.bezierCurveTo(4.2, 6, 1.4, 5.2, .3, 4);
    x.closePath();
    x.fill();
    x.restore();
  }
  x.restore();
}

const CURLS = [
  [-7.6, -4.6, 2.5],
  [-6.6, -8.4, 2.9],
  [-3.6, -11.2, 3],
  [.4, -12.4, 3.1],
  [4.2, -11, 3],
  [7, -8, 2.8],
  [7.8, -4.4, 2.4],
  [-3.8, -6.6, 2.3],
  [-.4, -7.2, 2.5],
  [3, -6.8, 2.4],
];
// A person, 100 units tall, feet at 0,0. Arms are [upper, lower] angles away from hanging straight down.
export function drawPerson(x, C, px, py, k, o = {}) {
  const c = C.cast,
    {
      face = 1,
      L = [.16, .06],
      R = [.16, .06],
      ph = 0,
      walk = 0,
      breath = 0,
      chest = false,
      paddle = 0,
      hop = 0,
      look = 0,
      T = 0,
      lean = 0,
    } = o;
  x.save();
  x.translate(px, py - hop * k);
  x.scale(k * face, k);
  x.lineCap = x.lineJoin = "round";
  const limb = (pts, w, col) => {
    x.strokeStyle = col;
    x.lineWidth = w;
    x.beginPath();
    pts.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p)));
    x.stroke();
  };
  const bob = walk * Math.abs(Math.sin(ph)) * 1.6;
  x.translate(0, -bob);
  if (!o.desk) {
    [1, -1].forEach((s, i) => {
      const a = Math.sin(ph + i * PI) * .5 * walk,
        b = a - (.5 + .5 * Math.cos(ph + i * PI)) * .75 * walk,
        h = [s * 4.7, -48],
        n = [h[0] + s * 1.1 * (1 - walk) + Math.sin(a) * 22, -48 + Math.cos(a) * 22],
        f = [n[0] + s * .4 * (1 - walk) + Math.sin(b) * 21, n[1] + Math.cos(b) * 21];
      limb([h, n, f], 9.4, i ? c.pants : c.leg);
      x.fillStyle = c.shoe;
      x.save();
      x.translate(f[0], f[1] + 1.2);
      x.rotate(-b * .5 * walk);
      x.beginPath();
      const d = walk || o.side ? 1 : s;
      x.roundRect(d > 0 ? -4.6 : -7.4, -1.2, 12, 5.4, [4, 4, 1.6, 1.6]);
      x.fill();
      x.restore();
    });
  }
  x.rotate(lean);
  const arm = (s, [a, b], col) => {
    const p = [s * 12.6, -76],
      e = [p[0] + s * Math.sin(a) * 16, p[1] + Math.cos(a) * 16],
      h = [e[0] + s * Math.sin(b) * 15.5, e[1] + Math.cos(b) * 15.5];
    limb([e, h], 5.6, c.skin);
    limb([p, [mix(p[0], e[0], .92), mix(p[1], e[1], .92)]], 8, col);
    x.fillStyle = c.skin;
    x.beginPath();
    x.arc(...h, 3.7, 0, TAU);
    x.fill();
    return h;
  };
  arm(-1, L, c.sleeve);
  x.fillStyle = c.shade;
  x.beginPath();
  x.roundRect(-3.6, -87, 7.2, 10, 2);
  x.fill();
  if (o.desk) { // the rest of him is behind the desk
    x.fillStyle = c.shirt;
    x.fillRect(-11.4, -48, 22.8, 40);
  }
  x.fillStyle = c.shirt;
  x.beginPath();
  x.moveTo(-4.6, -81.6);
  x.quadraticCurveTo(0, -78.4, 4.6, -81.6);
  x.bezierCurveTo(10, -81.4, 15.6, -80, 15.8, -74);
  x.bezierCurveTo(14.6, -66, 11.4, -58, 11, -45.6);
  x.quadraticCurveTo(0, -43.4, -11, -45.6);
  x.bezierCurveTo(-11.4, -58, -14.6, -66, -15.8, -74);
  x.bezierCurveTo(-15.6, -80, -10, -81.4, -4.6, -81.6);
  x.fill();
  if (chest) lens(x, C, 0, -67.5, 9.2, breath);
  const h = arm(1, R, c.sleeve);
  if (paddle) {
    x.save();
    x.translate(...h);
    x.rotate(paddle);
    x.strokeStyle = C.text;
    x.lineWidth = 2.4;
    x.beginPath();
    x.moveTo(0, 0);
    x.lineTo(0, -6);
    x.stroke();
    x.fillStyle = C.tee;
    x.beginPath();
    x.roundRect(-6.4, -20, 12.8, 15.4, 5);
    x.fill();
    x.restore();
  }
  // head
  x.translate(0, -92.6);
  const t = look;
  x.fillStyle = c.shade;
  for (const s of [-1, 1]) {
    x.beginPath();
    x.ellipse(s * 7.6 - t * .5, .8, 1.7, 2.3, 0, 0, TAU);
    x.fill();
  }
  x.fillStyle = c.skin;
  x.beginPath();
  x.moveTo(-7.4, -3);
  x.bezierCurveTo(-7.6, 5, -4.4, 9.4, 0, 9.4);
  x.bezierCurveTo(4.4, 9.4, 7.6, 5, 7.4, -3);
  x.bezierCurveTo(6.6, -9, -6.6, -9, -7.4, -3);
  x.fill();
  x.fillStyle = c.hair;
  x.beginPath();
  x.moveTo(-8, 1);
  x.bezierCurveTo(-10, -8, -5.4, -12.4, 1, -12);
  x.bezierCurveTo(8, -12, 9.6, -6, 8, 1);
  x.bezierCurveTo(7.4, -1.4, 7, -3, 6, -4.6);
  x.bezierCurveTo(2.4, -3.8, -2, -4.2, -4.6, -5.4);
  x.bezierCurveTo(-6.4, -4, -7.4, -2, -8, 1);
  for (const [a, b, r] of CURLS) {
    x.moveTo(a + r, b);
    x.arc(a, b, r, 0, TAU);
  }
  x.fill();
  // Glasses
  x.strokeStyle = c.ink;
  x.lineWidth = .55;
  x.beginPath();
  for (const s of [-1, 1]) x.roundRect(s * 3.2 + t - 2.5, -1.7, 5, 4.4, 1.7);
  x.moveTo(t - .7, .1);
  x.quadraticCurveTo(t, -.5, t + .7, .1);
  x.moveTo(-5.7 + t, 0);
  x.lineTo(-7.4, -.6);
  x.moveTo(5.7 + t, 0);
  x.lineTo(7.4, -.6);
  x.stroke();
  const blink = !o.still && (T + 1.3) % 3.7 < .12 ? .2 : 1;
  x.fillStyle = c.ink;
  for (const s of [-1, 1]) {
    x.beginPath();
    x.ellipse(s * 2.9 + t, .6, .95, 1.35 * blink, 0, 0, TAU);
    x.fill();
  }
  x.strokeStyle = c.hair;
  x.lineWidth = .9;
  x.beginPath();
  for (const s of [-1, 1]) {
    x.moveTo(s * 1.7 + t, -2.3);
    x.quadraticCurveTo(s * 3 + t, -2.9, s * 4.4 + t, -2);
  }
  x.stroke();
  x.strokeStyle = c.shade;
  x.lineWidth = .9;
  x.beginPath();
  x.moveTo(t * 1.3, 1.4);
  x.lineTo(t * 1.3 + .7, 3.2);
  x.lineTo(t * 1.3 - .2, 3.4);
  x.stroke();
  if (o.happy) {
    x.fillStyle = "#fbf7f0";
    x.beginPath();
    x.moveTo(-2.7 + t, 4.8);
    x.quadraticCurveTo(t, 8.6, 2.7 + t, 4.8);
    x.closePath();
    x.fill();
  } else {
    x.strokeStyle = "#7a4a33";
    x.beginPath();
    x.moveTo(-2 + t, 5.5);
    x.quadraticCurveTo(t + .2, 6.8, 2.2 + t, 5.3);
    x.stroke();
  }
  x.restore();
}

// A mouse, about 100 units from rump to nose, looking right
export function drawMouse(x, C, px, py, k, o = {}) {
  const c = C.cast,
    { face = 1, hop = 0, breath = 0, chest = false, T = 0, look = 0, still = false } = o,
    sway = still ? 0 : Math.sin(T * 1.6) * 3;
  x.save();
  x.translate(px, py - hop * k);
  x.scale(k * face, k);
  x.lineCap = x.lineJoin = "round";
  // tail, thinner towards the tip
  x.fillStyle = c.ear;
  x.beginPath();
  x.moveTo(12, -13);
  x.bezierCurveTo(-10, -9, -22, 1, -38, -5);
  x.bezierCurveTo(-49, -9, -51, -18, -45, -24 + sway);
  x.bezierCurveTo(-49, -17, -47, -11, -37, -8.6);
  x.bezierCurveTo(-22, -5, -10, -16, 12, -20);
  x.fill();
  // far ear and far feet
  x.fillStyle = c.far;
  x.beginPath();
  x.ellipse(81, -41, 7, 9, .25, 0, TAU);
  x.fill();
  x.beginPath();
  x.ellipse(36, -2.4, 8, 2.6, 0, 0, TAU);
  x.ellipse(75, -2.4, 6, 2.4, 0, 0, TAU);
  x.fill();
  const b = 1 + breath * .015;
  x.save();
  x.scale(1, b);
  x.fillStyle = c.fur;
  x.beginPath();
  x.moveTo(6, -13);
  x.bezierCurveTo(3, -34, 20, -48, 41, -46);
  x.bezierCurveTo(54, -45, 62, -40, 70, -38);
  x.bezierCurveTo(80, -39, 90, -34, 96, -26);
  x.bezierCurveTo(100, -21, 104, -18, 103.4, -15);
  x.bezierCurveTo(102, -11, 92, -10, 86, -9.6);
  x.bezierCurveTo(80, -5, 72, -3, 62, -2.6);
  x.lineTo(20, -2.6);
  x.bezierCurveTo(11, -3, 7, -7, 6, -13);
  x.fill();
  x.fillStyle = c.belly;
  x.beginPath();
  x.moveTo(30, -2.6);
  x.bezierCurveTo(42, -10, 62, -11, 86, -9.6);
  x.bezierCurveTo(80, -5, 72, -3, 62, -2.6);
  x.fill();
  x.strokeStyle = c.far;
  x.lineWidth = 1.5;
  x.beginPath();
  x.moveTo(15, -21);
  x.bezierCurveTo(21, -31, 36, -28, 37, -15);
  x.bezierCurveTo(37, -9, 33, -6, 29, -4.6);
  x.stroke();
  x.restore();
  // near feet
  x.fillStyle = c.ear;
  x.beginPath();
  x.ellipse(28, -2.3, 10, 2.8, 0, 0, TAU);
  x.fill();
  x.beginPath();
  x.ellipse(69, -2.3, 6.6, 2.5, 0, 0, TAU);
  x.fill();
  if (chest) lens(x, C, 58, -21, 11.5, breath);
  // near ear
  const tw = still ? 0 : Math.max(0, Math.sin(T * 2.3) - .9) * 2;
  x.save();
  x.translate(72, -36);
  x.rotate(-.28 - tw);
  x.fillStyle = c.fur;
  x.strokeStyle = c.far;
  x.lineWidth = 1.4;
  x.beginPath();
  x.ellipse(0, -9, 9.4, 11.4, 0, 0, TAU);
  x.fill();
  x.stroke();
  x.fillStyle = c.ear;
  x.beginPath();
  x.ellipse(.6, -8, 5.8, 7.8, 0, 0, TAU);
  x.fill();
  x.restore();
  // face
  const blink = !still && T % 3.1 < .1 ? .15 : 1;
  x.fillStyle = c.ink;
  x.beginPath();
  x.ellipse(88, -26, 2.7, 3 * blink, 0, 0, TAU);
  x.fill();
  if (blink === 1) {
    x.fillStyle = "#fff";
    x.beginPath();
    x.arc(88.9 + look, -27.1, .95, 0, TAU);
    x.fill();
  }
  x.fillStyle = c.ink;
  x.beginPath();
  x.ellipse(102.4, -17, 2.3, 1.9, .4, 0, TAU);
  x.fill();
  x.strokeStyle = C.text;
  x.lineWidth = .7;
  x.beginPath();
  const w = still ? 0 : Math.sin(T * 11) * .8;
  for (const [dx, dy] of [[-3, -7], [0, -.5], [-3, 5]]) {
    x.moveTo(97, -15);
    x.quadraticCurveTo(104, -15 + dy * .4, 113 + dx, -15 + dy + w);
  }
  x.stroke();
  x.restore();
}

/* ---------- Pictures on the cards. Each is drawn in a field of 11 by 7 ---------- */
const disc = (x, col, a, b, r) => {
    x.fillStyle = col;
    x.beginPath();
    x.arc(a, b, r, 0, TAU);
    x.fill();
  },
  path = (x, col, w, f) => {
    x.strokeStyle = col;
    x.lineWidth = w;
    x.beginPath();
    f();
    x.stroke();
  };
let seed = 5;
const R = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const blob = [], guests = [];
for (let i = 0; i < 4000 && blob.length < 26; i++) {
  const a = R() * TAU, r = Math.sqrt(R()) * 1.75, p = [5.5 + Math.cos(a) * r * 1.15, 3.5 + Math.sin(a) * r];
  if (blob.every((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) > .58)) blob.push(p);
}
for (let i = 0; i < 15; i++) guests.push([i / 15 * TAU + R() * .3, R(), .7 + R() * .6]);
export const ART = {
  // DNA wound around histones, with marks added and removed
  histone(x, C, T) {
    path(x, C.stone, .22, () => {
      x.moveTo(-.2, 5);
      x.bezierCurveTo(1, 5.4, 1.2, 4.6, 1.8, 4.3);
      x.moveTo(3.4, 4.3);
      x.quadraticCurveTo(4.1, 5.6, 4.7, 4.3);
      x.moveTo(6.3, 4.3);
      x.quadraticCurveTo(7, 5.6, 7.6, 4.3);
      x.moveTo(9.2, 4.3);
      x.quadraticCurveTo(10, 5.4, 11.2, 5);
    });
    [2.6, 5.5, 8.4].forEach((a, i) => {
      const on = .5 + .5 * Math.sin(T * 1.1 + i * 2.1);
      path(x, C.stone, .14, () => {
        x.moveTo(a, 3);
        x.quadraticCurveTo(a + .5, 2.4, a + .1, 1.7);
      });
      x.globalAlpha *= .25 + .75 * on;
      disc(x, C.tee, a + .1, 1.4, .46);
      x.globalAlpha /= .25 + .75 * on;
      disc(x, C.text, a, 4, 1.15);
      path(x, C.stone, .24, () => {
        for (const d of [-.42, .3]) {
          x.moveTo(a - 1.08, 4 + d + .25);
          x.quadraticCurveTo(a, 4 + d + .55, a + 1.08, 4 + d - .2);
        }
      });
    });
  },
  // Immune cells moving into a tumor
  tumor(x, C, T) {
    for (const [a, b] of blob) disc(x, C.stone, a, b, .36);
    for (const [a, off, sp] of guests) {
      const t = (T * .07 * sp + off) % 1, r = mix(3.9, 1.5, smooth(t));
      x.save();
      x.globalAlpha *= smooth(t / .12) * smooth((1 - t) / .12);
      disc(x, C.tee, 5.5 + Math.cos(a) * r * 1.3, 3.5 + Math.sin(a) * r * .86, .3);
      x.restore();
    }
  },
  // A heart and its beat
  heart(x, C, T, still) {
    const p = still ? 0 : Math.exp(-(T % 1.1) * 7) * .07, s = 1 + p;
    x.save();
    x.translate(5.5, 3.6);
    x.scale(s, s);
    x.fillStyle = C.tee;
    x.beginPath();
    x.moveTo(0, 2.9);
    x.bezierCurveTo(-4.6, -.1, -3.3, -3.3, -1.5, -3);
    x.bezierCurveTo(-.6, -2.9, -.2, -2.3, 0, -1.7);
    x.bezierCurveTo(.2, -2.3, .6, -2.9, 1.5, -3);
    x.bezierCurveTo(3.3, -3.3, 4.6, -.1, 0, 2.9);
    x.fill();
    x.restore();
    const beat = [
      [.4, 3.6],
      [3.4, 3.6],
      [4, 3.1],
      [4.5, 3.6],
      [5, 3.9],
      [5.5, 1.5],
      [6, 5.4],
      [6.4, 3.6],
      [7.2, 3.6],
      [7.8, 3],
      [8.4, 3.6],
      [10.6, 3.6],
    ];
    path(x, C.text, .24, () => beat.forEach((q, i) => (i ? x.lineTo(...q) : x.moveTo(...q))));
  },
  // Marks on DNA, read by a small network
  dna(x, C, T) {
    const y = (k, s) => 3.5 + Math.sin(k * 1.5 + T * .8) * 1.5 * s;
    for (let i = 0; i <= 9; i++) {
      const k = .5 + i * .55, a = y(k, 1), b = y(k, -1);
      path(x, C.stone, .12, () => {
        x.moveTo(k, a);
        x.lineTo(k, b);
      });
      if (i % 3 === 1) disc(x, C.tee, k, Math.min(a, b) - .75, .3);
    }
    for (const [s, col] of [[1, C.text], [-1, C.stone]]) {
      path(x, col, .26, () => {
        for (let k = .3; k <= 5.7; k += .15) k === .3 ? x.moveTo(k, y(k, s)) : x.lineTo(k, y(k, s));
      });
    }
    const net = [[6.9, [1.5, 3.5, 5.5]], [8.6, [2.5, 4.5]], [10.2, [3.5]]];
    path(x, C.stone, .1, () => {
      for (const [i, j] of [[0, 1], [1, 2]]) {
        for (const a of net[i][1]) {
          for (const b of net[j][1]) {
            x.moveTo(net[i][0], a);
            x.lineTo(net[j][0], b);
          }
        }
      }
    });
    net.forEach(([a, l], i) => l.forEach((b) => disc(x, i === 2 ? C.tee : C.text, a, b, .36)));
  },
  // PATOQ: from an open book grows a strand of DNA, between two columns of old Iran
  book(x, C, T) {
    const gold = C.fdc, lapis = "#2f6796", Y = 5.75;
    x.save();
    x.globalAlpha *= .16;
    disc(x, gold, 5.5, 3.1, 2.75);
    x.restore();
    for (const f of [-1, 1]) {
      const a = 5.5 + f * 3.75;
      x.fillStyle = C.stone;
      x.fillRect(a - .75, Y, 1.5, .3);
      x.fillRect(a - .55, Y - .28, 1.1, .3);
      x.fillStyle = C.text;
      x.fillRect(a - .34, 1.95, .68, Y - 2.2);
      path(x, C.stone, .07, () => {
        for (const d of [-.17, 0, .17]) {
          x.moveTo(a + d, 2.15);
          x.lineTo(a + d, Y - .4);
        }
      });
      x.fillStyle = gold;
      x.fillRect(a - .5, 1.68, 1, .24);
      for (const g of [-1, 1]) { // two bulls, back to back, carry the beam as in Persepolis
        path(x, C.text, .42, () => {
          x.moveTo(a, 1.42);
          x.quadraticCurveTo(a + g * .5, 1.5, a + g * .56, 1.08);
        });
        path(x, C.text, .26, () => {
          x.moveTo(a + g * .58, 1.04);
          x.lineTo(a + g * .86, 1.24);
        });
        path(x, gold, .09, () => {
          x.moveTo(a + g * .56, .92);
          x.quadraticCurveTo(a + g * .84, .86, a + g * .8, .58);
        });
      }
      x.fillStyle = C.stone;
      x.fillRect(a - .5, .92, 1, .22);
    }
    const w = (k) => Math.sin(k * 1.75 + T * .9) * .85;
    for (let k = .75; k < 4.6; k += .42) {
      const v = w(k);
      path(x, Math.round(k / .42) % 2 ? C.tee : gold, .13, () => {
        x.moveTo(5.5 - v, k);
        x.lineTo(5.5 + v, k);
      });
    }
    for (const [f, col] of [[-1, C.stone], [1, C.text]]) {
      path(x, col, .22, () => {
        for (let k = .5; k <= 4.85; k += .1) k === .5 ? x.moveTo(5.5 + f * w(k), k) : x.lineTo(5.5 + f * w(k), k);
      });
    }
    for (const [d, col] of [[.32, lapis], [0, C.text]]) {
      x.fillStyle = col;
      x.beginPath();
      x.moveTo(5.5, 5.15 + d);
      x.bezierCurveTo(4.7, 4.5 + d, 3.5, 4.5 + d, 2.75, 4.85 + d);
      x.lineTo(2.75, 5.95 + d);
      x.bezierCurveTo(3.5, 5.6 + d, 4.7, 5.6 + d, 5.5, 6.2 + d);
      x.bezierCurveTo(6.3, 5.6 + d, 7.5, 5.6 + d, 8.25, 5.95 + d);
      x.lineTo(8.25, 4.85 + d);
      x.bezierCurveTo(7.5, 4.5 + d, 6.3, 4.5 + d, 5.5, 5.15 + d);
      x.fill();
    }
    path(x, C.stone, .08, () => {
      x.moveTo(5.5, 5.15);
      x.lineTo(5.5, 6.2);
      for (const f of [-1, 1]) {
        for (const d of [.32, .62]) {
          x.moveTo(5.5 + f * .5, 5 + d);
          x.bezierCurveTo(5.5 + f * 1.1, 4.72 + d, 5.5 + f * 1.7, 4.68 + d, 5.5 + f * 2.35, 4.86 + d);
        }
      }
    });
  },
  // One cell, several possible futures
  tree(x, C, T) {
    const legs = [
        [[1.2, 3.5], [4, 3.5]],
        [[4, 3.5], [7, 1.9]],
        [[4, 3.5], [7, 5.1]],
        [[7, 1.9], [9.9, .9]],
        [[7, 1.9], [9.9, 2.6]],
        [[7, 5.1], [9.9, 4.4]],
        [[7, 5.1], [9.9, 6.1]],
      ],
      pt = ([[a, b], [c, d]], t) => {
        const u = 1 - t, m = (a + c) / 2;
        return [
          u * u * u * a + 3 * u * u * t * m + 3 * u * t * t * m + t * t * t * c,
          u * u * u * b + 3 * u * u * t * b + 3 * u * t * t * d + t * t * t * d,
        ];
      };
    path(x, C.stone, .2, () => {
      for (const [[a, b], [c, d]] of legs) {
        x.moveTo(a, b);
        x.bezierCurveTo((a + c) / 2, b, (a + c) / 2, d, c, d);
      }
    });
    for (let i = 0; i < 8; i++) {
      const t = (T * .13 + i / 8) % 1 * 3,
        w = i % 4,
        way = [0, w < 2 ? 1 : 2, 3 + w],
        [a, b] = pt(legs[way[Math.min(2, Math.floor(t))]], t % 1);
      disc(x, C.text, a, b, .2);
    }
    disc(x, C.text, 1.2, 3.5, .6);
    [[.9, C.text], [2.6, C.tee], [4.4, C.tee], [6.1, C.stone]].forEach(([b, col]) => disc(x, col, 9.9, b, .46));
  },
  // A lung, and the slice that moves through it
  lung(x, C, T) {
    const cut = 5.5 + Math.sin(T * .9) * 3.1,
      both = () => {
        x.beginPath();
        for (const f of [-1, 1]) {
          const X = (v) => 5.5 + f * v;
          x.moveTo(X(.5), 2.6);
          x.bezierCurveTo(X(.6), .4, X(1.8), .1, X(2.6), 1.5);
          x.bezierCurveTo(X(3.6), 3.2, X(3.9), 5, X(3.4), 6.2);
          x.bezierCurveTo(X(2.6), 6.9, X(1), 6.3, X(.5), 5.4);
          x.closePath();
        }
      };
    path(x, C.text, .34, () => {
      x.moveTo(5.5, .1);
      x.lineTo(5.5, 2.1);
      x.lineTo(4.5, 3);
      x.moveTo(5.5, 2.1);
      x.lineTo(6.5, 3);
    });
    x.fillStyle = C.tee;
    both();
    x.fill();
    x.save();
    both();
    x.clip();
    x.fillStyle = C.text;
    x.fillRect(cut - .3, 0, .6, 7);
    x.restore();
    path(x, C.text, .1, () => {
      x.moveTo(cut, -.1);
      x.lineTo(cut, 7);
    });
  },
  // Tubes that fill one after another
  tubes(x, C, T, still) {
    const t = still ? 3.4 : T * .7 % 5;
    [2.6, 4.5, 6.4, 8.3].forEach((a, i) => {
      const f = clamp(t - i * .8), lv = mix(5.9, 2.7 + i % 2 * .6, f);
      x.save();
      x.beginPath();
      x.roundRect(a - .62, .9, 1.24, 5.4, [.1, .1, .62, .62]);
      x.clip();
      x.fillStyle = i % 2 ? C.text : C.tee;
      x.fillRect(a - .7, lv, 1.4, 4);
      x.restore();
      path(x, C.stone, .17, () => {
        x.roundRect(a - .62, .9, 1.24, 5.4, [.1, .1, .62, .62]);
        x.moveTo(a - .85, .9);
        x.lineTo(a + .85, .9);
      });
    });
    path(x, C.stone, .26, () => {
      x.moveTo(1.2, 2.2);
      x.lineTo(9.8, 2.2);
    });
  },
  // Pictures of cells become points, and cells that look alike land close together
  embed(x, C, T, still) {
    const col = [C.tee, C.fdc, C.text], home = [[7.3, 2], [9.4, 3.2], [7.6, 4.7]];
    const now = still ? 1 : Math.floor(T / 1.5 + .2) % 6, g = still ? .55 : smooth((T / 1.5 + .2) % 1);
    path(x, C.stone, .12, () => {
      x.moveTo(6, .8);
      x.lineTo(6, 6);
      x.lineTo(10.5, 6);
    });
    home.forEach(([a, b], n) => {
      for (let i = 0; i < 9; i++) {
        const r = .22 + i * .085, q = i * 2.4 + n;
        disc(x, col[n], a + Math.cos(q) * r * 1.15, b + Math.sin(q) * r, .13);
      }
    });
    for (let i = 0; i < 6; i++) {
      const a = .75 + i % 2 * 2.15, b = .55 + Math.floor(i / 2) * 1.95, n = i * 2 % 3, cx = a + .9, cy = b + .85;
      x.fillStyle = C.mass;
      x.beginPath();
      x.roundRect(a, b, 1.85, 1.7, .2);
      x.fill();
      path(x, i === now ? C.mirza : C.stone, i === now ? .14 : .06, () => x.roundRect(a, b, 1.85, 1.7, .2));
      path(x, col[n], .12, () => x.ellipse(cx, cy, .62 - n * .04, .5 + n * .05, n, 0, TAU));
      if (n === 0) disc(x, col[n], cx, cy, .24);
      else if (n === 1) {
        for (let j = 0; j < 6; j++) disc(x, col[n], cx + Math.cos(j) * .33, cy + Math.sin(j) * .3, .085);
      } else {
        path(x, col[n], .09, () => {
          for (const d of [-.2, 0, .2]) {
            x.moveTo(cx - .3, cy + d);
            x.lineTo(cx + .3, cy + d);
          }
        });
      }
      if (i !== now) continue;
      const [p, q] = home[n], u = 1 - g, m = Math.min(cy, q) - 1;
      disc(x, C.mirza, u * u * cx + 2 * u * g * 5.6 + g * g * p, u * u * cy + 2 * u * g * m + g * g * q, .2);
    }
  },
  // A camera that visits one well after another
  reader(x, C, T, still) {
    const t = still ? 7.6 : (T / 1.1 + 5) % 13, n = Math.min(11, Math.floor(t)), g = smooth((t % 1) / .4);
    const well = (i) => [2.75 + (i < 6 ? i : 11 - i) * 1.1, i < 6 ? 4.15 : 5.3];
    const [p, q] = [well(Math.max(0, n - 1)), well(n)], a = mix(p[0], q[0], g), b = mix(p[1], q[1], g);
    path(x, C.stone, .14, () => x.roundRect(.9, .45, 9.2, 5.95, .35));
    path(x, C.stone, .2, () => {
      x.moveTo(1.4, 1.15);
      x.lineTo(9.6, 1.15);
    });
    x.fillStyle = C.mass;
    x.beginPath();
    x.roundRect(1.95, 3.45, 7.1, 2.55, .25);
    x.fill();
    x.save();
    x.globalAlpha *= .22;
    x.fillStyle = C.fdc;
    x.beginPath();
    x.moveTo(a - .22, 2.6);
    x.lineTo(a - .52, b);
    x.lineTo(a + .52, b);
    x.lineTo(a + .22, 2.6);
    x.fill();
    x.restore();
    for (let i = 0; i < 12; i++) {
      const [c, d] = well(i), seen = i < n || (i === n && g > .95);
      disc(x, C.ground, c, d, .45);
      path(x, seen ? C.mirza : C.stone, seen ? .12 : .08, () => x.arc(c, d, .45, 0, TAU));
      for (let j = 0; j < 1 + i * 5 % 7; j++) {
        disc(
          x,
          seen ? C.text : C.tee,
          c + Math.cos(j * 2.4 + i) * .1 * (j % 3 + .6),
          d + Math.sin(j * 2.4 + i) * .1 * (j % 3 + .6),
          .055,
        );
      }
    }
    x.fillStyle = C.text;
    x.beginPath();
    x.roundRect(a - .62, .85, 1.24, 1.1, .16);
    x.fill();
    x.fillRect(a - .3, 1.95, .6, .5);
    disc(x, C.tee, a, 1.4, .3);
    path(x, C.fdc, .16, () => {
      x.moveTo(a - .4, 2.55);
      x.lineTo(a + .4, 2.55);
    });
  },
  // An idea: waves go into tissue, and a nest of immune cells sends a part of them back
  waves(x, C, T, still) {
    const t = still ? 6.8 : (T * 1.7 + 3.4) % 12, A = 1.55, B = 3.4, nest = [7.75, 3.5];
    x.save();
    x.beginPath();
    x.moveTo(3.4, 1.1);
    x.bezierCurveTo(5.5, .1, 9.4, .2, 10.3, 1.9);
    x.bezierCurveTo(10.9, 3.4, 10.6, 5.5, 9.2, 6.1);
    x.bezierCurveTo(7, 6.7, 4.6, 6.4, 3.5, 5.7);
    x.bezierCurveTo(2.9, 4.4, 2.9, 2.4, 3.4, 1.1);
    x.fillStyle = C.mass;
    x.fill();
    x.clip();
    for (let i = 0; i < 46; i++) {
      const a = 3.2 + i * .7549 % 1 * 7.4, b = .5 + i * .5698 % 1 * 5.8;
      if (Math.hypot(a - nest[0], b - nest[1]) > 1.55) disc(x, C.stone, a, b, .13);
    }
    x.restore();
    for (let i = 0; i < 26; i++) {
      const r = .27 * Math.sqrt(i + .4), q = i * 2.4;
      disc(x, i < 11 ? C.text : C.tee, nest[0] + Math.cos(q) * r, nest[1] + Math.sin(q) * r, .155);
    }
    const arcs = (cx, cy, r, way, wide, col) => {
      for (let i = 0; i < 4; i++) {
        const q = r - i * .5;
        if (q < .5) continue;
        x.save();
        x.globalAlpha *= clamp(1.15 - q / 7) * (1 - i * .2);
        path(x, col, .13, () => x.arc(cx, cy, q, way - wide, way + wide));
        x.restore();
      }
    };
    if (t < 8.6) arcs(A, B, t, 0, .3, C.fdc);
    if (t > 5.2) arcs(...nest, t - 5.2 + 1.3, PI, .34, C.mirza);
    x.fillStyle = C.text;
    x.beginPath();
    x.roundRect(.55, 2.35, .85, 2.1, .25);
    x.fill();
    x.fillStyle = C.fdc;
    x.beginPath();
    x.roundRect(1.4, 2.55, .2, 1.7, .08);
    x.fill();
    path(x, C.stone, .16, () => {
      x.moveTo(.95, 4.45);
      x.bezierCurveTo(.95, 5.6, .5, 5.4, .5, 6.4);
    });
  },
};
