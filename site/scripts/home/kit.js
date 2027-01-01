// Tools for the new scenes. k goes right and y goes up, in blocks, and every scene begins at its own k = 0.
import { clamp, mix, smooth, TAU } from "../helpers.js";
import { drawPerson } from "../../figures/figures.js";
export const FONT = "'Host Grotesk', sans-serif", CODE = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
// A screen is dark by day and by night
export const SCREEN = {
  bg: "#10171c",
  text: "#f6f2ea",
  tee: "#5fa39d",
  gold: "#e3b65f",
  dim: "#4b555b",
  board: "#cbc6bd",
  water: "#c9dcda",
};

export const pen = ({ x, C, z, at }) => ({
  box: (col, k, y, w, h, r = 0) => {
    const [a, b] = at(k, y + h);
    x.fillStyle = col;
    x.beginPath();
    x.roundRect(a, b, w * z, h * z, r * z);
    x.fill();
  },
  line: (col, wide, ...p) => {
    x.strokeStyle = col;
    x.lineWidth = Math.max(1, wide * z);
    x.beginPath();
    p.forEach((q, i) => (i ? x.lineTo(...at(...q)) : x.moveTo(...at(...q))));
    x.stroke();
  },
  shape: (col, ...p) => {
    x.fillStyle = col;
    x.beginPath();
    p.forEach((q, i) => (i ? x.lineTo(...at(...q)) : x.moveTo(...at(...q))));
    x.closePath();
    x.fill();
  },
  dot: (col, k, y, r) => {
    x.fillStyle = col;
    x.beginPath();
    x.arc(...at(k, y), r * z, 0, TAU);
    x.fill();
  },
  ring: (col, wide, k, y, rx, ry = rx, dash) => {
    x.strokeStyle = col;
    x.lineWidth = Math.max(1, wide * z);
    if (dash) x.setLineDash(dash.map((v) => v * z));
    x.beginPath();
    x.ellipse(...at(k, y), rx * z, ry * z, 0, 0, TAU);
    x.stroke();
    x.setLineDash([]);
  },
  glow: (col, k, y, r, a) => {
    const [p, q] = at(k, y), g = x.createRadialGradient(p, q, 0, p, q, r * z), was = x.globalAlpha;
    const hex = col === C.fdc ? SCREEN.gold : col; // light is bright by day, too
    g.addColorStop(0, hex);
    g.addColorStop(1, hex + "00");
    x.globalAlpha = was * a;
    x.fillStyle = g;
    x.beginPath();
    x.arc(p, q, r * z, 0, TAU);
    x.fill();
    x.globalAlpha = was;
  },
});
// A piece of a scene that is drawn in its own units: f blocks for one unit, from the point k, y
export const inside = (V, k, y, f) => ({ ...V, z: V.z * f, at: (a, b) => V.at(k + a * f, y + b * f) });
export const faded = (V, a, draw) => {
  if (a <= .01) return;
  V.x.save();
  V.x.globalAlpha *= a;
  draw();
  V.x.restore();
};
export const pill = ({ x, C, z, at }, k, y, name, a, col) => {
  if (a < .03) return;
  const s = Math.max(14, Math.min(z * .85, 20));
  x.save();
  x.globalAlpha *= a;
  x.font = `600 ${s.toFixed(1)}px ${FONT}`;
  const w = x.measureText(name).width + s * (col ? 2.1 : 1.2), [px, py] = at(k, y);
  x.fillStyle = C.ground;
  x.strokeStyle = C.stone;
  x.lineWidth = 1.5;
  x.beginPath();
  x.roundRect(px - w / 2, py - s * .95, w, s * 1.9, s * .95);
  x.fill();
  x.stroke();
  if (col) {
    x.fillStyle = col;
    x.beginPath();
    x.arc(px - w / 2 + s * .95, py, s * .36, 0, TAU);
    x.fill();
  }
  x.fillStyle = C.text;
  x.textBaseline = "middle";
  x.fillText(name, px - w / 2 + s * (col ? 1.5 : .6), py + s * .06);
  x.restore();
};
export const between = (s, a, b, soft = 2.5) => smooth((s - a) / soft) * smooth((b - s) / soft);
// The same numbers each time
export const dice = (seed) => () => (seed = seed * 16807 % 2147483647) / 2147483647;
export const bell = (R) => (R() + R() + R() + R() - 2) * .87;

/* ---------- Arash, and where his hands are ---------- */
// who: k is his middle, foot is how far his feet are under the line, size is blocks for one unit of the drawing (he is 105 tall)
export const spot = (who, [k, y]) => [(k - who.k) * who.face / who.size, -(y + who.foot) / who.size];
const ARM = [16, 15.5];
// The angles of an arm that ends at a place, and where the hand really is if the place is too far. side 1 is the arm in front
export function reach(who, side, goal, bend = -1) {
  const [gx, gy] = spot(who, goal), dx = side * gx - 12.6, dy = gy + 76, far = Math.hypot(dx, dy) || 1;
  const d = clamp(far, 4, 31), t = d / far, X = dx * t, Y = dy * t;
  const a = Math.atan2(X, Y) + bend * Math.acos(clamp((ARM[0] ** 2 + d * d - ARM[1] ** 2) / (2 * ARM[0] * d), -1, 1)),
    ex = Math.sin(a) * ARM[0],
    ey = Math.cos(a) * ARM[0];
  return {
    arm: [a, Math.atan2(X - ex, Y - ey)],
    hand: [who.k + side * (12.6 + X) * who.size * who.face, -(Y - 76) * who.size - who.foot],
  };
}
// He stands behind the line: what is under it is not drawn
export function person(V, who, o = {}) {
  const { x, C, T, z, still, at } = V;
  x.save();
  x.beginPath();
  x.rect(-1e4, -1e5, 1e5, 1e5 + at(0, 0)[1]);
  x.clip();
  drawPerson(x, C, ...at(who.k, -who.foot), who.size * z, {
    T,
    still,
    desk: true,
    face: who.face,
    look: 1.5,
    breath: still ? 0 : Math.sin(T * 1.7),
    ...o,
  });
  x.restore();
}
// Tweezers from the hand to the small thing they hold
export function tweezers(V, hand, tip, open = 0) {
  const { x, C } = V, { line } = pen(V), dx = tip[0] - hand[0], dy = tip[1] - hand[1], l = Math.hypot(dx, dy) || 1;
  const n = [-dy / l, dx / l], far = [hand[0] - dx / l * 1.4, hand[1] - dy / l * 1.4];
  x.lineCap = x.lineJoin = "round";
  for (const f of [-1, 1]) {
    const w = .42, e = .05 + open * .35;
    line(C.pale, .17, far, [mix(hand[0], tip[0], .35) + n[0] * w * f, mix(hand[1], tip[1], .35) + n[1] * w * f], [
      tip[0] + n[0] * e * f,
      tip[1] + n[1] * e * f,
    ]);
  }
}
// The outline of a lung, two sides around 0,0, about 12 wide and 12 high
const curve = (a, b, c, d, n = 12) =>
  Array.from({ length: n }, (_, i) => {
    const t = i / n, q = 1 - t;
    return [0, 1].map((j) => q ** 3 * a[j] + 3 * q * q * t * b[j] + 3 * q * t * t * c[j] + t ** 3 * d[j]);
  });
export const LOBE = [
  ...curve([.2, 1.6], [.4, 5.4], [2.4, 6], [3.8, 3.6]),
  ...curve([3.8, 3.6], [5.4, .8], [6, -2.8], [5.2, -4.8]),
  ...curve([5.2, -4.8], [4.2, -6], [1.4, -5.2], [.3, -4]),
];
export const isIn = (poly, a, b) => {
  let yes = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [p, q] = poly[i], [r, s] = poly[j];
    if ((q > b) !== (s > b) && a < (r - p) * (b - q) / (s - q) + p) yes = !yes;
  }
  return yes;
};
