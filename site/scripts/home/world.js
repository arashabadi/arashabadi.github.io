// Where everything is. The page is one line made of parts, and s is the way along it, in blocks.
// Each part knows its place, which way is up, and how high the ground is.
import { mix, PI, smooth } from "../helpers.js";
import { BREATH } from "./opening.js";

// Scenes with a name of their own: on which part they stand, and where they begin
const SCENES = { code: ["A", 138], bench: ["A", 220], scope: ["A", 312], mini: ["F", 114], blog: ["F", 188] };
// The levels, from the top: the desk where Arash works, inside the body (lung, lymph node, lung again), papers under it, projects and life at the bottom.
const RIGHT = SCENES.scope[1] + 19,
  LUNG = -60,
  DEEP = 26,
  UNDER = LUNG - DEEP,
  LOW = UNDER - 38,
  HOLE = 94,
  LONG = 122,
  EDGE = HOLE + LONG,
  AIRY = 60,
  LX = HOLE + AIRY,
  LIFE = HOLE + LONG,
  WEST = -16;
// Every part gets room: the next one appears only after the last one has left the middle of the screen
const NOTE = SCENES.blog[1] - 136; // how far the notebook moved away from what stands before it
const BLOG_END = 161 + NOTE, FINISH = BLOG_END + 14, LENS = 6, LS = HOLE - BREATH; // the lung begins at LS and ends at the lymph node
const SCOPE = RIGHT + 7, PERSIA = 62, BHAM = 119, FLY = [71, 108]; // where the microscope stands, his two homes, and the flight between them
const left = new Map(), paint = new Set(); // what the visitor left behind
const more = (n, c) => left.get(n + c) || 0;
const slide = (from, to) => (k, y, n) => {
  const t = k / n, a = PI + PI * smooth(t / .55), c = mix(from - 1.6, to + 1.6, t * t * (2 - t));
  return [HOLE - Math.sin(a) * 1.6 + Math.sin(a) * y, c - Math.cos(a) * 1.6 + Math.cos(a) * y, a];
};
// name, length, height of the ground at k, place of a point y above it
const parts = [
  ["A", RIGHT, () => 0, (k, y) => [k, y, 0]],
  ["p", 14, () => 0, (k, y, n) => [LS - LENS + k / n * LENS, LUNG + y, 0]], // through the eyepiece: another scale
  ["L", BREATH, () => 0, (k, y) => [LS + k, LUNG + y, 0]],
  ["C", EDGE - HOLE, (c) => more("C", c), (k, y) => [HOLE + k, LUNG + y, 0]],
  ["e", 2, () => 0, (k, y) => {
    const a = k / 4 * PI;
    return [EDGE + Math.sin(a) * y, LUNG + Math.cos(a) * y, a];
  }],
  ["W", DEEP, () => 0, (k, y) => [EDGE + y, LUNG - k, PI / 2]],
  ["f", 2, () => 0, (k, y) => {
    const a = PI / 2 + k / 4 * PI;
    return [EDGE + Math.sin(a) * y, UNDER + Math.cos(a) * y, a];
  }],
  ["D", EDGE - HOLE, (c) => more("D", c), (k, y) => [EDGE - k, UNDER - y, PI]],
  ["q", 18, () => 0, slide(UNDER, LOW)],
  ["G", LONG, (c) => more("G", c), (k, y) => [HOLE + k, LOW + y, 0]],
  ["F", FINISH, (c) => more("F", c), (k, y) => [LIFE + k, LOW + y, 0]],
].reduce((l, [n, len, h, at]) => {
  const a = l.length ? l.at(-1).b : 0;
  l.push({ n, a, b: a + len, len, h, at });
  return l;
}, []);
const S = parts.at(-1).b,
  P = Object.fromEntries(parts.map((p) => [p.n, p])),
  part = (s) => parts.find((p) => s < p.b) || parts.at(-1);
const ground = (s) => {
  const p = part(s), k = s - p.a, c = Math.floor(k - .5), d = Math.floor(k + .5);
  return Math.max(p.h(Math.max(0, c)), d < p.len ? p.h(d) : 0);
};
const pose = (s, y) => {
  const p = part(s);
  return p.at(s - p.a, y, p.len);
};

const at = (n, k) => SCENES[n] ? P[SCENES[n][0]].a + SCENES[n][1] + k : P[n].a + k; // a place: a part or a scene, and blocks into it

export {
  AIRY,
  at,
  BHAM,
  BLOG_END,
  DEEP,
  EDGE,
  FINISH,
  FLY,
  ground,
  HOLE,
  left,
  LENS,
  LIFE,
  LONG,
  LOW,
  LS,
  LUNG,
  LX,
  more,
  NOTE,
  P,
  paint,
  part,
  PERSIA,
  pose,
  RIGHT,
  S,
  SCENES,
  SCOPE,
  UNDER,
  WEST,
};
