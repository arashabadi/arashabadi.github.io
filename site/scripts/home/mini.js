// Arash makes dioramas and miniatures with his own hands. What makes it clear: his hands, his tweezers,
// and a room that is smaller than he is. s is how far Mirza has walked into the scene.
import { clamp, mix, smooth } from "../helpers.js";
import { drawCypress } from "./places.js";
import { faded, inside, pen, person, reach, SCREEN, tweezers } from "./kit.js";

/* ---------- The furniture of a tiny room ---------- a room is 18 by 10 units, its floor is y = 0 */
const WOOD = (C) => C.cast.hair, WOOD2 = (C) => C.cast.shade;
const THINGS = {
  window(V) {
    const { x, C, at, z } = V, { box, line, dot } = pen(V);
    box(SCREEN.text, 2, 4, 4.2, 4.4, .15);
    box(SCREEN.bg, 2.35, 4.35, 3.5, 3.7, .05);
    x.save();
    x.beginPath();
    x.rect(...at(2.35, 8.05), 3.5 * z, 3.7 * z);
    x.clip();
    dot(SCREEN.gold, 4.9, 7.1, .5);
    drawCypress(V, 3.1, 4.3, 2.6);
    drawCypress(V, 3.9, 4.3, 1.8);
    x.restore();
    line(SCREEN.text, .2, [4.1, 4.2], [4.1, 8.2]);
    line(SCREEN.text, .2, [2.2, 6.2], [6, 6.2]);
    box(SCREEN.text, 1.7, 3.7, 4.8, .4, .1);
  },
  shelf(V) {
    const { C } = V, { box } = pen(V), B = [C.tee, C.fdc, SCREEN.text, C.stone, C.tee, SCREEN.text, C.fdc];
    box(WOOD(C), 13.6, 0, 3.6, 8, .1);
    for (let j = 0; j < 4; j++) {
      box(C.ground, 13.85, .3 + j * 1.9, 3.1, 1.62);
      if (j === 1) { // a plant stands between the books
        box(SCREEN.text, 15.9, 2.2, .75, .6, .1);
        box(C.tee, 15.95, 2.8, .65, .8, .3);
      }
      for (let i = 0; i < (j === 1 ? 4 : 7); i++) {
        box(B[(i * 3 + j * 2) % 7], 13.95 + i * .42, .3 + j * 1.9, .34, 1.05 + ((i * 5 + j * 3) % 4) * .13, .04);
      }
    }
  },
  desk(V) {
    const { C } = V, { box, shape } = pen(V);
    box(WOOD2(C), 1.3, 2.15, 5, .35, .08);
    for (const k of [1.6, 5.7]) box(WOOD2(C), k, 0, .32, 2.2);
    box(C.stone, 2.5, 2.6, 1.9, 1.25, .08); // a laptop, of course
    box(SCREEN.bg, 2.6, 2.7, 1.7, 1.05);
    for (const [k, y, w] of [[2.75, 3.4, .9], [2.75, 3.15, .6], [2.95, 2.9, .9]]) box(SCREEN.tee, k, y, w, .1);
    shape(C.pale, [2.3, 2.5], [4.6, 2.5], [4.4, 2.68], [2.5, 2.68]);
    box(SCREEN.text, 5.1, 2.5, .55, .6, .1);
  },
  picture(V) {
    const { C } = V, { box, shape, dot } = pen(V);
    box(C.fdc, 8.4, 5.4, 3, 2.4, .08);
    box(C.ground, 8.62, 5.62, 2.56, 1.96);
    dot(C.fdc, 10.4, 6.9, .28);
    shape(C.tee, [8.62, 5.62], [9.7, 6.8], [10.4, 6.1], [10.8, 6.4], [11.18, 5.62]);
  },
  chair(V) {
    const { C } = V, { box } = pen(V);
    for (const k of [8.3, 11.1]) box(WOOD(C), k, 0, .3, .6);
    box(C.cast.shirt, 8.3, .9, 3.1, 2.7, .7);
    box(C.tee, 8, .5, 3.7, 1.15, .35);
    box(C.tee, 7.8, .6, .85, 1.75, .4);
    box(C.tee, 11.05, .6, .85, 1.75, .4);
    box(C.fdc, 9.2, 1.6, 1.25, 1, .25);
  },
  lamp(V, lit) {
    const { x, C } = V, { box, line, shape, glow } = pen(V);
    if (lit > 0) glow(C.fdc, 12.7, 5.4, 6.2, .42 * lit);
    box(C.stone, 12, 0, 1.4, .25, .1);
    line(C.stone, .16, [12.7, .2], [12.7, 4.8]);
    const was = x.globalAlpha;
    shape(lit > .4 ? C.fdc : C.stone, [11.9, 4.7], [13.5, 4.7], [13.15, 6], [12.25, 6]);
    x.globalAlpha = was;
  },
};
// The empty room: a back wall with paper, a floor of wood, two thin sides, open to us and to the top
function shell(V) {
  const { x, C } = V, { box, line } = pen(V), was = x.globalAlpha;
  box(C.mass, 0, 0, 18, 10.4);
  x.globalAlpha = was * .22;
  for (let k = 1; k < 18; k += 1.25) line(C.stone, .12, [k, .6], [k, 10.4]);
  x.globalAlpha = was;
  box(C.stone, 0, 0, 18, .5);
  box(WOOD2(C), 0, -.5, 18, .55);
  for (let k = 2.2; k < 18; k += 2.6) line(WOOD(C), .08, [k, -.5], [k, .05]);
  box(SCREEN.text, -.45, -.5, .45, 10.9, .08);
  box(SCREEN.text, 18, -.5, .45, 10.9, .08);
  box(WOOD(C), -1.3, -1, 21, .55, .15);
}
// t says for each thing how far it is: 0 is not there, 1 is in its place. Before that it hangs above
function room(V, t, lit) {
  shell(V);
  for (const name of ["window", "picture", "shelf", "desk", "lamp", "chair"]) {
    const p = t[name] ?? 1;
    if (p <= 0) continue;
    faded(V, clamp(p * 5), () => THINGS[name]({ ...V, at: (a, b) => V.at(a, b + (1 - smooth(p)) * 8.5) }, lit));
  }
}
const TOP = {
  window: [4.1, 8.4],
  picture: [9.9, 7.8],
  shelf: [15.4, 8],
  desk: [3.8, 2.5],
  lamp: [12.7, 6],
  chair: [9.9, 3.6],
};

// Things on his table
function jar(V, k) {
  const { C } = V, { box, line, dot } = pen(V);
  V.x.lineCap = "round";
  for (const [a, h, col] of [[.5, 6.2, C.tee], [1.2, 7, C.fdc], [1.9, 5.8, SCREEN.text]]) {
    line(WOOD2(C), .2, [k + 1.2 + (a - 1.2) * .5, 1], [k + a * 1.5 - .6, h - .8]);
    line(col, .46, [k + a * 1.5 - .6, h - .7], [k + a * 1.56 - .66, h]);
    dot(C.stone, k + a * 1.5 - .6, h - .9, .2);
  }
  box(C.pale, k, .1, 2.5, 3.1, .3);
  box(C.stone, k, 1.3, 2.5, .5);
}
function pots(V, k) {
  const { C } = V, { box, shape } = pen(V);
  [C.tee, C.fdc, SCREEN.text].forEach((col, i) => {
    box(C.stone, k + i * 2.1, .1, 1.7, 1.5, .2);
    box(col, k + i * 2.1, 1.15, 1.7, .55, .15);
  });
  box(SCREEN.text, k + 6.8, .1, 1.5, 2.8, .25); // glue
  shape(C.fdc, [k + 7.1, 2.9], [k + 8, 2.9], [k + 7.65, 4.3], [k + 7.45, 4.3]);
}
function ruler(V, k, h) {
  const { C } = V, { box } = pen(V);
  box(C.fdc, k, 0, 1.25, h, .12);
  for (let i = 1; i < h * 2; i++) box(C.ground, k, i / 2 - .04, i % 2 ? .4 : .75, .09);
}
const MAT = (V, k, w) => {
  const { C } = V, { box } = pen(V);
  box(C.cast.sleeve, k, -.02, w, .34, .12);
  for (let i = 1; i < w; i++) box(C.tee, k + i, .2, .1, .12);
};

/* ---------- The worktable ---------- a half-finished room, his tools, and the next small thing in his tweezers */
const MAKER = { k: 41, foot: 20, size: .4, face: -1 };
export function drawMiniature(V, s, come) {
  const g = come(13);
  if (g <= 0) return;
  const { C, T, still } = V, { glow } = pen(V), F = 1.08, K = 11, Y = 1.1;
  const step = (a, b) => still ? 1 : clamp((s - a) / (b - a));
  // One thing after the other. The last ones we see coming
  const t = {
    window: 1,
    shelf: 1,
    desk: step(8, 14),
    picture: step(14, 20),
    lamp: step(20, 26),
    chair: step(26, 34),
  };
  const now = ["desk", "picture", "lamp", "chair"].find((n) => t[n] < 1), lit = step(36, 38);
  faded(V, g, () => {
    MAT(V, 1, 50);
    const R = inside(V, K, Y, F);
    // Where the tweezers go: to the thing that is on its way, or up and away
    let tip = [27.6, 15 + (still ? 0 : Math.sin(T * 1.2) * .3)], open = 1;
    if (now && t[now] > 0) {
      const [a, b] = TOP[now], p = smooth(t[now]);
      tip = [K + a * F, Y + (b + (1 - p) * 8.5) * F];
      open = 0;
    }
    const arm = reach(MAKER, 1, [tip[0] + 3.4, tip[1] + (open ? 0 : 3)]);
    room(R, t, lit);
    if (lit > 0) glow(C.fdc, K + 10, Y + 5, 13, .12 * lit);
    ruler(V, K + 21.6 * F - .8, 11.4);
    person(V, MAKER, {
      R: arm.arm,
      L: reach(MAKER, -1, [47.4, 1.6]).arm,
      happy: lit > 0,
      look: 1.9,
    });
    tweezers(V, arm.hand, open ? [arm.hand[0] - 3.9, arm.hand[1] + 1.2] : tip, open);
    pen(V).dot(C.cast.skin, ...arm.hand, 1.42);
    jar(V, 3.2);
    pots(V, 50);
  });
}
