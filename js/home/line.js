// The whole page is one line, and a small robot walks it as you scroll. Everything is measured in blocks.
// s is how far he has come. Each stretch of the line knows where it is, which way is up, and how high the ground is.
import { MOUSTACHE } from "../helpers.js";
import { CALLS, ENDING, MENU as TABS, SAYS, SIGNS, WOW } from "./story.js";
import { ART, drawMouse, drawPerson, palette } from "../figures.js";
import {
  drawBeams,
  drawFate,
  drawGuests,
  drawHouse,
  drawNode,
  drawPairs,
  drawParty,
  drawSign,
  drawVessel,
  drawVirus,
  drawWedding,
} from "./scenes.js";
import {
  BREATH,
  drawInfection,
  drawJourney,
  drawMessenger,
  drawPrinter,
  drawScope,
  drawWatcher,
  EYE,
  PRINTER,
} from "./opening.js";
import { drawBirmingham, drawPersepolis } from "./places.js";
import { banner, drawCourt, drawNet, GAMES, makeGames, makePaper, NET } from "./games.js";
const $ = (q) => document.querySelector(q),
  cv = $("#world"),
  x = cv.getContext("2d"),
  still = matchMedia("(prefers-reduced-motion: reduce)").matches,
  PI = Math.PI;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
  mix = (a, b, t) => a + (b - a) * t,
  smooth = (t) => {
    t = clamp(t);
    return t * t * (3 - 2 * t);
  };

/* ---------- Ground ---------- */
// The levels, from the top: the desk where Arash works, inside the body (lung, lymph node, lung again), papers under it, projects and life at the bottom.
const RIGHT = 151,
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
const ROOM = 14, NOTE = 22; // how far the tiny room and the notebook moved away from what stands before them
const BLOG_END = 161 + NOTE, FINISH = BLOG_END + 14, LENS = 6, LS = HOLE - BREATH; // the lung begins at LS and ends at the lymph node
const SCOPE = 158, PERSIA = 62, BHAM = 119, FLY = [71, 108]; // where the microscope stands, his two homes, and the flight between them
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

// What a jump wakes up: the printed robot, and Arash
let hello = [0, 0, 0]; // Arash, the printed robot, Vulcan

// Pictures on the way. Each one opens what it shows
const SPOTS = [
  [
    "D",
    14,
    "histone",
    "Gene control",
    "https://www.mdpi.com/1999-4923/14/3/515",
    "Protein kinases and epigenetic control in advanced prostate cancer",
  ],
  [
    "D",
    34,
    "tumor",
    "Prostate cancer",
    "https://www.mdpi.com/2073-4425/13/5/840",
    "NTRK1 and tumor-infiltrating immune cells in prostate cancer",
  ],
  [
    "D",
    54,
    "heart",
    "Heart muscle",
    "https://www.mdpi.com/2073-4425/14/6/1243",
    "CCND1 in idiopathic dilated cardiomyopathy",
  ],
  [
    "D",
    74,
    "dna",
    "DNA and ML",
    "https://link.springer.com/article/10.1186/s13148-025-01967-0",
    "DNA methylation and machine learning",
  ],
  ["G", 12, "book", "PATOQ book", "https://arashabadi.github.io/patoq/", "PATOQ Book"],
  ["G", 30, "tree", "Trajectory", "https://arashabadi.github.io/cellrank2-learning-lab/", "CellRank 2 Learning Lab"],
  ["G", 74, "lung", "Mouse lung", "https://arashabadi.github.io/mlung3d/", "Mouse Lung Explorer"],
  ["G", 91, "tubes", "Lab protocols", "lab/index.html", "Lab protocols"],
  ["G", 108, "arm", "Robotics", "projects.html", "Projects"],
  ["F", 153 + NOTE, "", "", "blog.html", "Blog"],
].map(([n, k, art, name, href, title]) => {
  const a = document.createElement("a"), sp = { n, k, art, name, a, hot: 0, h: 0, on: false };
  a.href = href;
  a.title = title;
  a.tabIndex = -1;
  a.className = "no-external";
  a.style.visibility = "hidden";
  a.addEventListener("pointerenter", () => {
    sp.hot = 1;
  });
  a.addEventListener("pointerleave", () => {
    sp.hot = 0;
  });
  $(".spots").append(a);
  return sp;
});
const CARD = [11.6, 9.4], LIFT = 4.6;

/* ---------- The lung: a simplified drawing of a published iBALT section ----------
   Clusters of B cells beside an airway, T cells between and around them, air sacs beyond. Placed by hand after the figure, nothing is simulated. */
let rs = 7;
const R = () => (rs = rs * 16807 % 2147483647) / 2147483647;
const BX = 16,
  BW = 29,
  AIR = [[-.12, .7], [0, .61], [.09, .55], [.2, .507], [.31, .54], [.4, .65], [.45, .72], [.54, .82], [.62, .92], [
    .66,
    1.02,
  ]];
const CLUSTERS = [[20.6, 7.4, 2.9, 3.4], [27.6, 8.6, 2.9, 3.3], [33.2, 14.6, 3, 3.2], [39.6, 8, 3.2, 3.5], [
  41,
  17,
  3.2,
  3.3,
]].map(([a, b, p, q]) => [(a - BX) / BW, b / DEEP, p / BW, q / DEEP]);
const wall = (u) => {
  for (let i = 1; i < AIR.length; i++) {
    if (u <= AIR[i][0]) {
      const [a, b] = [AIR[i - 1], AIR[i]];
      return mix(a[1], b[1], (u - a[0]) / (b[0] - a[0]));
    }
  }
  return 9;
};
const near = (u, v) => Math.min(...CLUSTERS.map(([a, b, p, q]) => Math.hypot((u - a) / p, (v - b) / q))),
  cells = [],
  sacs = [];
for (let i = 0; i < 40000 && cells.length < 900; i++) {
  const u = R() * 1.08 - .02, v = .03 + R() * .95, d = near(u, v);
  if (v > wall(u) - .045 || d > 1.72 || (d > .98 && d < 1.13)) continue;
  const c = [BX + u * BW, v * DEEP];
  if (cells.some((k) => Math.hypot(k[0] - c[0], k[1] - c[1]) < .96)) continue;
  cells.push([...c, d < 1 ? 1 : 2, R() * 6.28]);
}
for (let i = 0; i < 9000 && sacs.length < 120; i++) {
  const k = R() * 116 - 2, y = 2 + R() * (DEEP - 4), r = 1.5 + R() * 1.1, u = (k - BX) / BW, v = y / DEEP;
  if (
    (u > -.16 && u < 1.1 && (near(u, v) < 2.1 || v > wall(u) - .1)) ||
    sacs.some((q) => Math.hypot(q[0] - k, q[1] - y) < (q[2] + r) * .93)
  ) continue;
  sacs.push([k, y, r, Array.from({ length: 7 }, () => .86 + R() * .26)]);
}
// Follicular dendritic cells: one in the middle of each B cell cluster, with long branching arms
const fdcs = CLUSTERS.map(([a, b]) => {
  const k = BX + a * BW, y = b * DEEP, turn = R() * 6.28;
  for (let i = cells.length - 1; i >= 0; i--) {
    if (Math.hypot(cells[i][0] - k, cells[i][1] - y) < .95) cells.splice(i, 1);
  }
  return {
    k,
    y,
    arms: Array.from(
      { length: 7 },
      (_, i) => ({ a: turn + i / 7 * 6.283 + (R() - .5) * .35, n: 1.7 + R() * .8, bend: (R() - .5) * .9 }),
    ),
  };
});
for (let i = cells.length - 1; i >= 0; i--) {
  const [m, n] = CLUSTERS.map(([a, b, p, q]) =>
    Math.hypot(((cells[i][0] - BX) / BW - a) / p, (cells[i][1] / DEEP - b) / q)
  ).sort((a, b) => a - b);
  if (n - m < .16) cells.splice(i, 1);
} // a clear path between two iBALTs
const net = [];
for (let i = 0; i < cells.length; i++) {
  for (
    let j = i + 1;
    j < cells.length;
    j++
  ) if (Math.hypot(cells[i][0] - cells[j][0], cells[i][1] - cells[j][1]) < 1.5) net.push([i, j]); // who sits next to whom
}
// One outline for each iBALT: go out from its middle until the next one, the tissue or the airway begins
const rims = CLUSTERS.map(([a, b, p, q]) => {
  const reach2 = Array.from({ length: 48 }, (_, i) => {
    const t = i / 48 * 2 * PI;
    let n = 1;
    for (; n < 9; n += .1) {
      const k = BX + a * BW + Math.cos(t) * n,
        y = b * DEEP + Math.sin(t) * n,
        u = (k - BX) / BW,
        v = y / DEEP,
        d = Math.hypot((u - a) / p, (v - b) / q);
      if (d > 1.84 || near(u, v) < d - .001 || y < .7 || v > wall(u) - .035) break;
    }
    return n - .22;
  });
  return reach2.map((v, i, l) => {
    const n = (l[(i + 47) % 48] + 2 * v + l[(i + 1) % 48]) / 4, t = i / 48 * 2 * PI;
    return [BX + a * BW + Math.cos(t) * n, b * DEEP + Math.sin(t) * n];
  });
});
const air = sacs.filter((q) => q[0] < LONG - AIRY + 1);
for (let i = 0; i < 14; i++) {
  const q = air[Math.floor(R() * air.length)], a = R() * 6.28;
  cells.push([q[0] + Math.cos(a) * q[2], q[1] + Math.sin(a) * q[2], 1, a]);
} // a few B cells out in the tissue

/* ---------- What he says ---------- */
const at = (n, k) => P[n].a + k;
const LINES = SAYS.map(([n, from, to, text]) => [at(n, from), at(n, to), text]);
const MENU = TABS.map(([n, k, name]) => [at(n, k), name]);
const SOURCE = $(".source").textContent;
const finishing = () => M.s >= at("F", BLOG_END);

// He is surprised by what a jump does, and curious about what comes next when nobody moves. Nothing on the page mentions the jumps.
const amazed = new Set();
const wow = (k) => {
  M.wow = 1.1;
  if (amazed.has(k)) return;
  amazed.add(k);
  M.note = WOW[k];
  M.noteFor = 2.4;
};
const nudge = (s) => {
  const { n, a } = part(s), k = s - a;
  return n === "A"
    ? "This way."
    : n === "L"
    ? "Follow that cell!"
    : n === "C" && k > AIRY
    ? "I could watch them all day."
    : n === "C" || n === "D" || n === "G"
    ? "There is more this way."
    : "";
};

/* ---------- Games ----------
   Scrolling tells the whole story and never stops. A game opens only with its own button, and closes when the visitor scrolls on. */
// The wins stay in this browser, nowhere else. Together they earn Mirza a crown
const IDS = Object.keys(GAMES), wins = new Set();
try {
  for (const p of JSON.parse(localStorage.getItem("mirza") || "{}").wins || []) if (IDS.includes(p)) wins.add(p);
} catch { /* storage is off */ }
const paper = makePaper(),
  won = (name) => {
    if (!still) paper.throw(M.px || W / 2, (M.py || H / 2) - 30);
    if (!IDS.includes(name)) return;
    wins.add(name);
    try {
      localStorage.setItem("mirza", JSON.stringify({ wins: [...wins] }));
    } catch { /* storage is off */ }
  };
const games = makeGames({
  still,
  won,
  shake: (v) => {
    if (!still) M.shake = Math.max(M.shake || 0, v);
  },
  say: (t, s = 2.6) => {
    M.note = t;
    M.noteFor = s;
  },
  height: () => M.y - ground(M.s),
});
games.party.homes = air.filter((q) => (q[0] > 5 && q[0] < 15) || (q[0] > 47 && q[0] < 58)).map((
  q,
) => [AIRY + q[0], -q[1]]);
games.party.doors = AIR.slice(2, 9).map(([a, b]) => [AIRY + BX + a * BW, -b * DEEP]);
games.party.bases = CLUSTERS.map(([a, b]) => [AIRY + BX + a * BW, -b * DEEP]);
let stop = "", ready = false, from = 0, zoom = 0, view = null, lensAt = null; // stop: the open game. ready: Mirza has reached his place in it
let finger = matchMedia("(pointer: coarse)").matches;
const cue = $(".play"), [playB, leaveB] = cue.querySelectorAll("button"), how = cue.querySelector("p");
function openGame(id) {
  if (stop === id) {
    games[id].again();
    M.noteFor = 0;
  } else {
    stop = id;
    ready = false;
    from = scrollY;
  }
  showCue();
}
function closeGame() {
  if (!stop) return;
  games[stop].leave();
  stop = "";
  document.body.classList.remove("playing");
  ready = false;
  M.noteFor = 0;
  showCue();
}
// A small mouse or fingertip, so nobody has to guess what to press
const HAND = (touch) =>
  `<svg viewBox="0 0 20 24" aria-hidden="true">${
    touch
      ? '<circle class="press" cx="10" cy="12" r="4.5"/><circle class="ring" cx="10" cy="12" r="8"/>'
      : '<path class="press" d="M10 2v9H3V9a7 7 0 0 1 7-7z"/><path d="M3 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0zM10 2v9M3 11h14"/>'
  }</svg>`;
// One button at the bottom: it names the game, and what to do with this device
function showCue() {
  const id = stop ||
      (still ? "" : IDS.find((n) => M.s > at(GAMES[n].n, GAMES[n].from) && M.s < at(GAMES[n].n, GAMES[n].to)) || ""),
    over = stop && games[stop].over,
    now = stop && games[stop].cue ? (GAMES[id].cues ? games[stop].cue : true) : "",
    state = [id, !!stop, over, finger, now].join();
  if (state === cue.dataset.state) return;
  cue.dataset.state = state;
  cue.classList.toggle("on", !!id);
  if (!id) return;
  playB.dataset.game = id;
  playB.hidden = !!stop && !over;
  playB.innerHTML = stop
    ? "Play again"
    : `${HAND(finger)}<span>${finger ? "Tap" : "Click"} here to ${
      GAMES[id].call
    }<small>or keep scrolling</small></span>`;
  leaveB.hidden = !stop;
  how.textContent = !stop || over
    ? ""
    : (now && (GAMES[id].cues?.[games[stop].cue] || GAMES[id].first) || GAMES[id].how)[+finger];
}

/* ---------- View ---------- */
let W, H, headH = 60, u, narrow, per, C = {}, road = 0;
const colors = () => {
  const c = getComputedStyle(document.documentElement);
  for (const k of ["ground", "mass", "stone", "tee", "text", "mirza"]) C[k] = c.getPropertyValue("--" + k).trim();
  C.soft = c.getPropertyValue("--ground-soft").trim();
  C.cast = palette(document.documentElement.dataset.theme === "light");
  C.fdc = document.documentElement.dataset.theme === "light" ? "#9a6a12" : "#e3b65f";
};
function size() {
  const d = Math.min(2, devicePixelRatio || 1), was = road ? scrollY / road : 0;
  W = document.documentElement.clientWidth;
  H = innerHeight;
  headH = $(".site-header").offsetHeight;
  cv.width = W * d;
  cv.height = H * d;
  x.setTransform(d, 0, 0, d, 0, 0);
  narrow = W <= 760;
  u = narrow ? 13.5 : clamp(Math.min(W / 66, H / 38), H < 480 ? 11.5 : 14, 27);
  per = Math.max(17, u * .85);
  road = Math.ceil(S * per);
  $(".road").style.height = road + H + "px";
  if (was) scrollTo(0, was * road);
  from = scrollY;
}
// where on the screen he stands, and how close we look
const KEYS = (narrow) =>
  (narrow
    ? [
      ["A", 1, .14, .7, 1],
      ["A", 16, .3, .62, 1],
      ["A", 34, .5, .62, 1],
      ["A", 48, .3, .62, 1],
      ["A", 56, .3, .62, .98],
      ["A", 67, .62, .62, .98],
      ["A", 75, .34, .62, 1],
      ["A", 98, .56, .62, 1],
      ["A", 111, .3, .64, .92],
      ["A", 125, .62, .64, .92],
      ["A", 142, .2, .64, .98],
      ["A", RIGHT, .2, .64, .98],
      ["L", 0, .3, .36, .95],
      ["L", 14, .42, .34, 1],
      ["L", 34, .46, .34, 1.05],
      ["L", 46, .42, .34, 1],
      ["L", 62, .5, .36, 1],
      ["L", 73, .46, .4, .85],
      ["C", 0, .4, .46, .74],
      ["C", 10, .5, .46, .74],
      ["C", 34, .5, .46, .74],
      ["C", 48, .5, .42, .8],
      ["C", 62, .35, .38, 1],
      ["C", 76, .4, .36, 1],
      ["C", 84, .5, .36, 1.12],
      ["C", 92, .55, .36, 1],
      ["C", 99, .7, .42, .76],
      ["C", 108, .82, .42, .7],
      ["C", 118, .84, .38, .8],
      ["W", 12, .3, .5, 1],
      ["D", 8, .5, .42, 1],
      ["D", 80, .5, .42, 1],
      ["D", 94, .5, .4, 1.1],
      ["D", 104, .5, .4, 1.1],
      ["D", LONG, .5, .42, 1],
      ["G", 6, .5, .6, 1],
      ["G", 34, .5, .6, 1],
      ["G", 46, .5, .62, 1.05],
      ["G", 54, .5, .62, 1.05],
      ["G", 66, .5, .6, 1],
      ["G", LONG, .5, .6, 1],
      ["F", 10, .34, .62, .9],
      ["F", 30, .34, .62, .9],
      ["F", 48, .4, .62, .9],
      ["F", 60, .3, .62, .85],
      ["F", 68, .17, .62, .82],
      ["F", 74, .17, .62, .82],
      ["F", 102, .4, .62, .95],
      ["F", 116 + ROOM, .5, .62, 1],
      ["F", 125 + ROOM, .22, .64, 1],
      ["F", 130 + ROOM, .22, .64, 1],
      ["F", 148 + NOTE, .5, .62, 1],
      ["F", BLOG_END, .5, .62, 1],
    ]
    : [
      ["A", 1, .08, .74, 1],
      ["A", 18, .32, .7, 1.1],
      ["A", 34, .46, .7, 1.1],
      ["A", 48, .4, .7, 1.1],
      ["A", 56, .4, .7, 1.12],
      ["A", 67, .54, .7, 1.12],
      ["A", 90, .5, .7, 1.05],
      ["A", 109, .38, .72, 1.08],
      ["A", 124, .56, .72, 1.08],
      ["A", 142, .36, .76, 1.18],
      ["A", RIGHT, .38, .76, 1.18],
      ["L", 0, .34, .34, 1.02],
      ["L", 14, .42, .32, 1.08],
      ["L", 34, .48, .32, 1.15],
      ["L", 46, .44, .32, 1.1],
      ["L", 62, .5, .34, 1.08],
      ["L", 73, .42, .4, .95],
      ["C", 0, .34, .44, .9],
      ["C", 12, .44, .44, .98],
      ["C", 34, .54, .44, .98],
      ["C", 48, .5, .4, .9],
      ["C", 62, .32, .36, .95],
      ["C", 76, .34, .34, 1.08],
      ["C", 84, .44, .34, 1.22],
      ["C", 92, .5, .34, 1.1],
      ["C", 99, .58, .42, .94],
      ["C", 108, .68, .42, .92],
      ["C", 118, .72, .36, 1.05],
      ["W", 12, .45, .5, 1],
      ["D", 8, .55, .42, 1],
      ["D", 80, .5, .42, 1],
      ["D", 94, .5, .4, 1.15],
      ["D", 104, .5, .4, 1.15],
      ["D", LONG, .5, .42, 1],
      ["G", 6, .45, .62, 1],
      ["G", 34, .5, .62, 1],
      ["G", 46, .5, .66, 1.12],
      ["G", 54, .5, .66, 1.12],
      ["G", 66, .5, .62, 1],
      ["G", LONG, .5, .62, 1],
      ["F", 10, .34, .68, 1],
      ["F", 30, .34, .68, 1],
      ["F", 50, .42, .66, 1.05],
      ["F", 68, .3, .68, 1.12],
      ["F", 74, .3, .68, 1.12],
      ["F", 102, .45, .66, 1.05],
      ["F", 122 + ROOM, .38, .68, 1.1],
      ["F", 130 + ROOM, .38, .68, 1.1],
      ["F", 148 + NOTE, .5, .66, 1.05],
      ["F", BLOG_END, .5, .66, 1.05],
    ]).map(([n, k, ...v]) => [at(n, k), ...v]);
const wide = KEYS(false), slim = KEYS(true);
const key = (list, s) => {
  const i = list.findIndex((k) => k[0] > s);
  if (i < 0) return list.at(-1).slice(1);
  if (!i) return list[0].slice(1);
  const a = list[i - 1], b = list[i], t = smooth((s - a[0]) / (b[0] - a[0]));
  return [1, 2, 3].map((n) => mix(a[n], b[n], t));
};

/* ---------- The robot ---------- */
const M = {
    s: 1,
    y: 0,
    vy: 0,
    phase: 0,
    face: 1,
    go: 0,
    flap: 0,
    fs: 0,
    jumped: false,
    air: false,
    note: "",
    noteFor: 0,
    glide: 0,
    ball: 0,
    smash: 0,
    tilt: 0,
    idle: 0,
    talk: 0,
    ex: 0,
    ey: 0,
    party: 0,
  },
  cam = { x: 1, y: 0 };
let built = false,
  reach = 12,
  focus = { b: .3, t: .3, net: 0, rim: 0, air: 1, fdc: 0, party: 0 },
  marks = 0,
  T = 0,
  shock = null,
  clear = 0;
const lip = new Path2D(MOUSTACHE);

// Left alone, he finds something to do. Each act returns offsets: dx, dy, turn, spin (moustache), eye, lid, flap, legs, box (a small block to play with), low.
const ACTS = {
  // A few steps ahead, a look back, and a small hop: come!
  beckon: [3.4, (t) => {
    const go = smooth(t / .7) * smooth((3.4 - t) / .7),
      hop = t > 1 && t < 2.2 ? Math.abs(Math.sin((t - 1) / .6 * PI)) : 0;
    return {
      dx: 3.1 * go,
      dy: hop * .9,
      step: +(t < .7 || t > 2.7),
      eye: t < .8 ? 3.4 : t < 2.6 ? -3.2 : 0,
      turn: hop * .08,
    };
  }],
  look: [2.6, (t) => ({ eye: Math.sin(t * 2.4) * 3.6, turn: Math.sin(t * 2.4) * .05 })],
  copter: [3.4, (t) => {
    const k = smooth(t / .7) * smooth((3.4 - t) / .8);
    return {
      dy: k * 2.6 + Math.sin(t * 5) * .15 * k,
      spin: t * 26 * smooth(t / .4) * (t < 3.1 ? 1 : 0),
      dx: Math.sin(t * 1.8) * k,
      legs: 1,
    };
  }],
  flip: [1.1, (t) => {
    const k = t / 1.1;
    return { dy: 4 * k * (1 - k) * 2.6, turn: smooth(k) * 2 * PI, legs: 1 };
  }],
  juggle: [4.2, (t) => {
    const k = t % .84 / .84;
    return {
      box: t < 3.9
        ? [Math.sin(t * 2) * .3, 3.5 + 4 * k * (1 - k) * 2.4, t * 3]
        : [mix(.3, 2.4, (t - 3.9) / .3), 2.6, t * 3],
      low: k > .9 || k < .1 ? 3 : 0,
      up: 1,
    };
  }],
  dance: [
    3.2,
    (t) => ({
      dx: Math.sin(t * 5.9) * .7,
      turn: Math.sin(t * 5.9) * .16,
      dy: Math.abs(Math.sin(t * 5.9)) * .35,
      step: 1,
    }),
  ],
  sneeze: [
    2,
    (t) =>
      t < 1.3 ? { turn: -.12 * smooth(t / 1.3), lid: .4, flap: Math.sin(t * 30) * .08 } : {
        turn: .3 * Math.exp(-(t - 1.3) * 5),
        flap: 1.3 * Math.exp(-(t - 1.3) * 4) * Math.cos((t - 1.3) * 20),
        dx: -.6 * smooth((t - 1.3) / .1) * smooth((2 - t) / .3),
      },
  ],
  nap: [
    9,
    (t) => ({
      low: 6 * smooth(t / .8) * smooth((9 - t) / .3),
      lid: 1 * smooth(t / .8) * (t < 8.7 ? 1 : 0),
      flap: Math.sin(t * 2.2) * .14,
      z: t > 1.2 && t < 8.5 ? t : 0,
    }),
  ],
};
let act = null, bag = [], rest = 2.2, O = {};
const calm = { dx: 0, dy: 0, turn: 0, spin: 0, eye: 0, lid: 0, flap: 0, low: 0 };
function play(dt, free) {
  if (!free) {
    if (act) act = null;
    rest = 2.2;
    M.idle = 0;
  } else {
    M.idle += dt;
    if (!act && (rest -= dt) < 0) {
      if (M.s < 4) { // at the start he calls, again and again but not in a hurry
        act = { n: "beckon", t: 0 };
        M.note = CALLS[M.calls = ((M.calls ?? -1) + 1) % CALLS.length];
        M.noteFor = 3.6;
        rest = 5;
        return;
      }
      if (!bag.length) {
        bag = Object.keys(ACTS).filter((k) => k !== "nap" && k !== "beckon").sort(() => Math.random() - .5);
      }
      act = { n: M.idle > 24 && Math.random() < .5 ? "nap" : bag.pop(), t: 0 };
    }
  }
  let to = calm;
  if (act) {
    act.t += dt;
    const [len, f] = ACTS[act.n];
    if (act.t >= len) {
      act = null;
      rest = M.s < 4 ? 4 : 1.6 + Math.random() * 2.6;
      O.turn = 0;
    } else to = { ...calm, ...f(act.t) };
  }
  Object.assign(O, O.own);
  const quick = act ? 1 : 1 - Math.exp(-dt * 16);
  for (const k in calm) O[k] = mix(O[k] || 0, to[k], quick);
  O.box = to.box;
  O.legs = to.legs;
  O.step = to.step;
  O.z = to.z;
  O.up = to.up;
  if (part(M.s).n === "p" && !still) {
    O.spin = T * 24;
    O.legs = 1;
  }
  if (M.glide > 0) {
    O.spin = T * 30;
    O.legs = 1;
  }
  const { dx, dy, turn, flap, lid } = O;
  O.own = { dx, dy, turn, flap, lid };
  danceStep();
}
// At the wedding he waltzes with a B cell: slow, upright, three steps. At the party he bounces with the music and spins on his head
function dance(dt) {
  const k = M.s - P.C.a, won = stop && games[stop].over === "won";
  O.moves = still || M.air
    ? ""
    : won
    ? "party"
    : k > 13 && k < 41
    ? "waltz"
    : k > AIRY + 34 && k < AIRY + 57
    ? "party"
    : "";
  const q = 1 - Math.exp(-dt * 5);
  O.waltz = mix(O.waltz || 0, +(O.moves === "waltz"), q);
  O.rave = mix(O.rave || 0, +(O.moves === "party"), q);
}
function danceStep() {
  const slow = 1 - M.go * .6, w = O.waltz * slow, r = O.rave * slow;
  O.twirl = 1;
  if (w < .01 && r < .01) return;
  if (w > .01) {
    const b = T * 2.2, spin = smooth((T % 5.7 - 3.8) / 1.9);
    O.dx += Math.sin(b) * 1.25 * w;
    O.dy += Math.sin(b * 1.5) ** 2 * .22 * w;
    O.turn += Math.sin(b) * .13 * w;
    O.lid = Math.max(O.lid || 0, .45 * w);
    const c = mix(1, Math.cos(spin * 2 * PI), w);
    O.twirl = Math.abs(c) < .12 ? .12 * (Math.sign(c) || 1) : c;
  }
  if (r > .01) {
    const t = T % 5.2, up = smooth((t - 3) / .3) * smooth((5.1 - t) / .3), b = T * 7;
    O.dy += (Math.abs(Math.sin(b)) * .75 * (1 - up) + .1) * r;
    O.dx += (Math.sin(b / 2) * .95 + Math.sin(T * 1.7) * .5) * (1 - up) * r;
    O.turn += (Math.sin(b) * .24 * (1 - up) + PI * up) * r;
    O.flap += Math.sin(b * 2) * .3 * r;
    O.legs = up > .1 ? 1 : O.legs;
    O.step = 1;
    if (up > .5) {
      const c = Math.cos(T * 15);
      O.twirl = Math.abs(c) < .15 ? .15 * (Math.sign(c) || 1) : c;
    }
  }
}
// His partner: one B cell, eyes closed
function drawPartner(px, py, k) {
  if (O.waltz < .03) return;
  const b = T * 2.2,
    a = px + (O.dx * 15 + 26 * clamp(Math.cos(b * .5) * 2.6, -1, 1)) * k,
    c = py - (22 + Math.sin(b * 1.5) ** 2 * 5) * k,
    r = 10.5 * k * O.waltz;
  x.fillStyle = C.text;
  x.beginPath();
  x.arc(a, c, r, 0, 6.284);
  x.fill();
  x.strokeStyle = C.tee;
  x.lineWidth = 1.8 * k;
  x.stroke();
  x.strokeStyle = C.ground;
  x.lineWidth = 1.5 * k;
  x.lineCap = "round";
  x.beginPath();
  for (const e of [-3.4, 3.4]) {
    x.moveTo(a + (e - 1.8) * k, c - k);
    x.quadraticCurveTo(a + e * k, c + 1.2 * k, a + (e + 1.8) * k, c - k);
  }
  x.stroke();
}
function drawRobot(px, py, k, ang) {
  x.save();
  x.translate(px, py);
  x.rotate(ang);
  x.translate(O.dx * k * 15, -O.dy * k * 15);
  x.scale(k * M.face * (O.twirl ?? 1), k);
  x.translate(0, -24);
  x.rotate((O.turn || 0) * M.face);
  x.translate(0, 24);
  x.rotate(M.tilt + (O.sport === "run" ? .09 : 0));
  x.translate(-22, -49);
  const air = M.air || O.legs,
    run = O.sport === "run" && !still,
    walk = O.step ? .8 : run ? 1 : M.go,
    ph = O.step ? T * 12 : run ? T * 15 : M.phase,
    low = O.low || 0;
  x.lineCap = "round";
  x.strokeStyle = x.fillStyle = C.text;
  x.lineWidth = 3.6;
  x.beginPath();
  [0, 1].forEach((n) => {
    const a = (O.legs ? T * 16 : ph) + n * PI, hx = n ? 27.5 : 16.5;
    x.moveTo(hx, 34 + low);
    x.lineTo(
      hx + (O.legs ? Math.sin(a) * 5 : air ? (n ? 5 : -5) : Math.sin(a) * 7 * walk + (n ? 1 : -1) * low * .6),
      47.4 - (air ? 3 : Math.max(0, Math.cos(a)) * 5 * walk),
    );
  });
  x.stroke();
  x.translate(0, low - (air ? 0 : Math.abs(Math.sin(ph)) * 1.8 * walk));
  x.lineWidth = 2.2;
  x.beginPath();
  x.moveTo(22, 12);
  x.lineTo(22, 6);
  x.stroke();
  x.beginPath();
  x.arc(22, 4.4, 3, 0, 7);
  x.fill();
  x.fillStyle = C.mirza;
  x.beginPath();
  x.roundRect(7, 11, 30, 26, 7);
  x.fill();
  if (O.sport === "run") {
    const w = still ? 0 : Math.sin(T * 14) * 2;
    x.fillStyle = x.strokeStyle = C.tee;
    x.fillRect(6.6, 11, 30.8, 3);
    x.lineWidth = 2;
    x.beginPath();
    x.moveTo(7, 12.4);
    x.quadraticCurveTo(2, 11 + w, -4, 13 - w);
    x.moveTo(7, 12.8);
    x.quadraticCurveTo(3, 15 - w, -2, 18 + w);
    x.stroke();
  }
  if (O.hat > .02) {
    x.save();
    x.translate(26, 11);
    x.rotate(.24);
    x.scale(O.hat, O.hat);
    x.fillStyle = C.tee;
    x.beginPath();
    x.moveTo(-7, 1);
    x.lineTo(7, 1);
    x.lineTo(0, -15);
    x.fill();
    x.fillStyle = C.text;
    x.beginPath();
    x.arc(0, -15, 2.6, 0, 7);
    x.fill();
    x.fillRect(-5.2, -3.4, 10.4, 1.8);
    x.restore();
  } else if (wins.size === IDS.length && O.sport !== "run") {
    x.fillStyle = C.fdc;
    x.beginPath();
    x.moveTo(12, 12);
    [[10.6, 4], [16, 8], [22, 1.6], [28, 8], [33.4, 4], [32, 12]].forEach((q) => x.lineTo(...q));
    x.fill();
  }
  x.fillStyle = "#10171c";
  x.beginPath();
  x.roundRect(11.5, 14.5, 21, 10.5, 5.25);
  x.fill();
  if (O.tie > .02) {
    x.save();
    x.translate(22, 38.6);
    x.scale(O.tie, O.tie);
    x.fillStyle = C.text;
    x.strokeStyle = "#10171c";
    x.lineWidth = .8;
    for (const f of [-1, 1]) {
      x.beginPath();
      x.moveTo(0, 0);
      x.lineTo(f * 7, -3.6);
      x.lineTo(f * 7, 3.6);
      x.closePath();
      x.fill();
      x.stroke();
    }
    x.restore();
  }
  const blink = Math.max(.14, (!still && T % 4.1 < .12 ? .14 : 1) * (1 - (O.lid || 0))),
    ex = clamp(M.ex * M.face + (O.eye || 0), -4, 4),
    ey = O.up ? -1.5 : M.ey;
  x.fillStyle = "#f4efe6";
  const big = 1 + .45 * smooth((M.wow || 0) / .3);
  for (const e of [18.05, 25.95]) {
    x.beginPath();
    x.roundRect(
      e + ex - 1.45 * big,
      19.8 + ey - 2.6 * blink * big,
      2.9 * big,
      5.2 * blink * big,
      1.4 * Math.min(1, blink * 2) * big,
    );
    x.fill();
  }
  const talk = M.talk > 0 ? Math.sin(T * 24) * .16 : 0, twitch = still ? 0 : Math.sin(M.phase * 2) * .05 * M.go;
  x.translate(22, 29);
  const spin = O.spin || 0;
  x.rotate(twitch);
  x.scale(spin ? Math.cos(spin) : 1, clamp(1 + M.flap + (O.flap || 0) + talk, .3, 2.2));
  x.translate(-22, -29);
  x.strokeStyle = "#10171c";
  x.lineWidth = .8;
  x.fill(lip);
  x.stroke(lip);
  if (O.sport === "ball") {
    x.translate(39, 31);
    x.rotate(still ? 0 : .5 - 1.7 * (O.swing || 0));
    x.strokeStyle = C.tee;
    x.fillStyle = C.tee;
    x.lineWidth = 2.6;
    x.beginPath();
    x.moveTo(0, 0);
    x.lineTo(7, -4);
    x.stroke();
    x.beginPath();
    x.ellipse(12, -8, 6.4, 5.2, -.6, 0, 7);
    x.fill();
  }
  x.restore();
  if (O.box) {
    x.save();
    x.translate(px, py);
    x.rotate(ang);
    x.translate((O.dx + O.box[0]) * k * 15, -O.box[1] * k * 15);
    x.rotate(O.box[2]);
    x.fillStyle = C.text;
    x.fillRect(-k * 5, -k * 5, k * 10, k * 10);
    x.restore();
  }
  if (O.z) {
    x.fillStyle = C.text;
    for (const n of [0, 1]) {
      const t = (O.z * .5 + n * .5) % 1;
      x.globalAlpha = 1 - t;
      x.font = `500 ${(k * (8 + t * 8)).toFixed(1)}px 'Host Grotesk', sans-serif`;
      x.fillText("z", px + k * (16 + t * 14), py - Math.cos(ang) * k * (38 + t * 26));
    }
    x.globalAlpha = 1;
  }
}
// p is where the visitor touched the page, in pixels; nothing for the keyboard
function jump(p) {
  if (stop && view) {
    if (!ready) return;
    const { n } = GAMES[stop],
      wx = p && view.cx + (p.x - view.sx) / view.z,
      wy = p && view.cy - (p.y - view.sy) / view.z;
    if (games[stop].tap(p ? { k: wx - (n === "F" ? LIFE : HOLE), y: wy - (n === "C" ? LUNG : LOW) } : null)) return;
  }
  if (still || M.s > S - 1 || !["A", "L", "C", "W", "D", "G", "F"].includes(part(M.s).n)) return;
  if (M.air) {
    if (M.jumped && !M.glide && !stop) M.glide = .9;
    return;
  } // once more in the air: the moustache is a propeller
  M.vy = 17;
  M.jumped = true;
  M.air = true;
}
function mark() {
  if (stop) return;
  const p = part(M.s),
    c = Math.floor(M.s - p.a),
    who = p.n !== "A"
      ? ""
      : c >= 21 && c < 40
      ? "print"
      : c > BHAM - 8 && c < BHAM + 13
      ? "vulcan"
      : c > SCOPE - 16
      ? "person"
      : "";
  marks++;
  wow(who || (p.n === "C" && c > AIRY ? "alive" : "other"));
  if (who) hello[["person", "print", "vulcan"].indexOf(who)] = 1.8;
  if (p.n === "C") shock = { x: HOLE + c, t: 0 };
  if (p.n === "D") {
    if (more(p.n, c) < 2) left.set(p.n + c, more(p.n, c) + 1);
  } else {
    paint.add(p.n + c);
    if (c) paint.add(p.n + (c - 1));
  }
}
// Straight to a place, with nothing in between
function leap(s) {
  closeGame();
  const o = $(".opening");
  o.style.transition = "none";
  setTimeout(() => {
    o.style.transition = "";
  }, 80);
  M.s = s;
  M.y = ground(s);
  M.vy = 0;
  M.air = M.jumped = false;
  M.glide = M.go = 0;
  scrollTo({ top: s <= 1 ? 0 : s * per, behavior: "instant" });
  const [a] = pose(s, M.y), [, b] = pose(s, M.y);
  cam.x = a;
  cam.y = b;
}

function update(dt) {
  T += dt;
  if (stop && Math.abs(scrollY - from) > 110) closeGame();
  const spot = stop && at(GAMES[stop].n, GAMES[stop].k), want = spot || clamp(scrollY / per, 1, S) || 1;
  const was = M.s, d = want - M.s;
  if (still) {
    M.s = want;
    M.y = ground(M.s);
    M.air = false;
  } else {
    const top = Math.max(60, Math.abs(d) * 3), to = M.s + clamp(d * (1 - Math.exp(-dt * 7)), -top * dt, top * dt);
    if (part(M.s) !== part(to)) M.y += ground(to) - ground(M.s); // height is measured from a new place, he has not moved
    if ((M.s < P.p.a) !== (to < P.p.a)) {
      const d = to < P.p.a ? -1 : 1;
      cam.x += d * (LS - LENS - RIGHT);
      cam.y += d * LUNG;
    } // the same place on the screen, another scale
    M.s = to;
    const h = ground(M.s);
    if (M.y < h) {
      M.y += (h - M.y) * (1 - Math.exp(-dt * 24));
      if (M.vy < 0) M.vy = 0;
      if (h - M.y < .03) M.y = h;
    }
    if (M.glide > 0) {
      M.glide -= dt;
      M.vy = Math.max(M.vy - 20 * dt, 3.5);
    } else M.vy -= 50 * dt;
    M.y += M.vy * dt;
    if (!M.jumped) M.y = Math.min(M.y, h + 1.6);
    if (M.y <= h + .001 && M.vy <= 0) {
      if (M.y > h - .6) M.y = h;
      if (M.air && M.vy < -4) M.fs -= 5;
      M.vy = 0;
      if (M.jumped) {
        M.jumped = false;
        mark();
      }
      M.air = false;
      M.glide = 0;
    } else M.air = M.y > h + .3;
  }
  if (stop && !ready && Math.abs(M.s - spot) < .35) {
    ready = true;
    games[stop].enter();
    document.body.classList.add("playing");
  }
  for (const id of IDS) {
    const g = games[id], on = +(stop === id && ready);
    g.a = still ? 0 : mix(g.a, on, 1 - Math.exp(-dt * 6));
    if (on || g.a > .02) g.step(dt);
  }
  zoom = mix(zoom, +(ready && (stop === "ball" || stop === "dna")), 1 - Math.exp(-dt * 7)); // the stage of a game that needs the whole screen
  if (zoom < .004) zoom = 0;
  const pn = part(M.s).n, v = (M.s - was) / dt;
  if (!M.air) {
    M.phase += Math.abs(v) * dt * 1.25;
    M.go = mix(M.go, still || pn === "p" || pn === "q" ? 0 : clamp(Math.abs(v) / 5), .25);
  }
  if (Math.abs(v) > .4) M.face = Math.sign(v);
  M.fs += ((M.air ? clamp(-M.vy / 17, -1, 1) * .5 : 0) - M.flap) * dt * 260;
  M.fs *= Math.exp(-dt * 9);
  M.flap = clamp(M.flap + M.fs * dt, -.6, .9);
  M.tilt += ((M.air ? 0 : M.go * .07) - M.tilt) * .2;
  reach = Math.max(reach, M.s + 11 + clamp((M.s - 10) / 14) * 8);
  if (stop === "run") reach = Math.max(reach, M.s + 50);
  hello = hello.map((v) => Math.max(0, v - dt));
  {
    const k = M.s - P.F.a;
    O.sport = k > 10 && k < 45
      ? (stop === "run" && games.run.v < 1 ? "rest" : "run")
      : k >= 45 && k < 58
      ? "cheer"
      : k > 66 && k < 75
      ? "ball"
      : "";
    if (O.sport === "ball" || stop === "run") M.face = 1;
    {
      const c = M.s - P.C.a, q = 1 - Math.exp(-dt * 7);
      O.tie = mix(O.tie || 0, +(c > 10 && c < 42), q);
      O.hat = mix(O.hat || 0, +(c > AIRY + 35 && c < AIRY + 55), q);
    }
    M.party = still ? +(O.sport === "cheer") : mix(M.party, +(O.sport === "cheer"), 1 - Math.exp(-dt * 5));
  }
  if (shock && (shock.t += dt) > 1.6) shock = null;
  {
    const k = M.s - P.C.a - AIRY,
      to = k < 11
        ? [.3, .3, 0, 0, 1, 0, 0]
        : k < 21
        ? [1, .14, 0, 0, 0, 0, 0]
        : k < 28.5
        ? [.8, .14, 0, 0, 0, 1, 0]
        : k < 35.5
        ? [.3, 1, 0, 0, 0, .5, 0]
        : k < 48.5
        ? [1, 1, 0, .25, 0, .9, 1]
        : k < 55
        ? [1, 1, 0, 1, 0, 1, .4]
        : [1, 1, 1, .5, 0, .8, 0],
      q = still ? 1 : 1 - Math.exp(-dt * 6);
    Object.keys(focus).forEach((n, i) => {
      focus[n] = mix(focus[n], to[i], q);
    });
  }
  dance(dt);
  play(
    dt,
    !still && !O.moves && !M.air && Math.abs(d) < .5 && !finishing() && !O.sport && !stop && pn !== "p" && pn !== "q",
  );

  M.noteFor -= dt;
  if (M.s > 4 && CALLS.includes(M.note)) M.noteFor = 0; // the visitor is on the way, no more calling
  M.talk -= dt;
  M.wow = Math.max(0, (M.wow || 0) - dt);
  let say = M.noteFor > 0 ? M.note : LINES.find(([a, b]) => M.s >= a && M.s < b)?.[2] || "";
  if (M.noteFor <= 0 && M.idle % 32 > 10 && M.idle % 32 < 15 && !say.includes("<a") && act?.n !== "nap") {
    say = nudge(M.s) || say;
  }
  if (stop && M.noteFor <= 0) say = ""; // no talking during play
  if (still && M.s < 4) say = CALLS[0];
  if (finishing()) say = ENDING;
  $(".more").classList.toggle("off", M.s > 2.5);
  if (M.said === undefined || Math.floor(T * 4) !== M.beat) {
    M.beat = Math.floor(T * 4);
    showCue();
    const name = MENU.findLast(([s]) => M.s >= s)?.[1] || "Home";
    if (name !== M.menu) {
      M.menu = name;
      document.querySelectorAll(".site-nav a").forEach((
        a,
      ) => (a.textContent === name ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
    }
  }
  if (say !== M.said) {
    M.said = say;
    const el = $(".says");
    if (say) {
      el.classList.toggle("big", finishing());
      el.getAnimations().forEach((a) => a.cancel());
      el.style.width = "";
      el.innerHTML = `<span>${say}</span><i></i>`;
      const q = document.createRange();
      q.selectNodeContents(el.firstChild);
      const cs = getComputedStyle(el);
      el.style.width = Math.ceil(q.getBoundingClientRect().width + parseFloat(cs.paddingLeft) * 2 + 1) + "px";
      M.talk = clamp(say.replace(/<[^>]+>/g, "").length * .028, .4, 1.6);
      if (!still) {
        el.animate([{ opacity: 0, scale: .92 }, { opacity: 1, scale: 1 }], { duration: 170, easing: "ease-out" });
      }
    }
    el.style.opacity = say ? 1 : 0;
    el.style.visibility = say ? "visible" : "hidden";
  }
}

/* ---------- Drawing ---------- */
// Low screens, such as a phone on its side: keep room for the robot and his words between the menu and the line
const roomy = (y, up) =>
  y + Math.max(0, Math.min(headH + 165, H * .8) - y) * clamp(up) - Math.max(0, y - (H - 165)) * clamp(-up);
function draw(dt) {
  const first = M.s < 17,
    [ax, ay, near3] = key(narrow ? slim : wide, M.s),
    az = near3 * (H < 480 ? mix(1, .84, smooth((M.s - SCOPE + 24) / 12) * (1 - smooth((M.s - P.L.a) / 8))) : 1); // a low screen has less room for Arash
  const [mx, my, ang] = pose(M.s, M.y), [gx, gy] = pose(M.s, ground(M.s));
  const k = still ? 1 : 1 - Math.exp(-dt * 7);
  cam.x += (gx - cam.x) * (still ? 1 : 1 - Math.exp(-dt * 14));
  cam.y += (gy - cam.y) * k;
  // Keep the final words clear of the header on short screens and narrow phones.
  const approach = smooth((M.s - at("F", BLOG_END - 19)) / 6);
  const normal = roomy(ay * H, Math.cos(ang));
  const low = mix(normal, Math.max(normal, Math.min(H - 26, headH + (narrow ? 242 : 215))), approach);
  const op = $(".opening");
  if (op.classList.contains("off")) built = reach > 40;
  const room = .9,
    z = u * (built ? mix(room, az, smooth((M.s - 1) / 16)) : az);
  const cx = cam.x,
    cy = cam.y,
    jolt = M.shake || 0,
    sx = ax * W + Math.sin(T * 71) * jolt,
    sy = low + Math.cos(T * 83) * jolt * .6;
  M.shake = jolt * Math.exp(-dt * 11);
  view = { cx, cy, sx, sy, z };
  x.clearRect(0, 0, W, H);
  M.px = sx;
  M.py = sy;
  const lens = part(M.s).n === "p" ? (M.s - P.p.a) / P.p.len : 0;
  lensAt = null;
  if (M.s < P.p.a) paintWorld(view, true, approach);
  else if (!lens) paintWorld(view, false, approach);
  else { // the eyepiece comes closer until its picture is all we see
    const go = smooth(lens * 1.25),
      big = z * Math.exp(lens * 3.4),
      ox = mix(sx + (SCOPE + EYE[0] - RIGHT) * z, W / 2, go),
      oy = mix(sy - EYE[1] * z, H * .46, go),
      r = .75 * big + Math.hypot(W, H) * smooth((lens - .3) / .7) ** 2;
    lensAt = [ox, oy, lens];
    paintWorld({ cx: SCOPE + EYE[0], cy: EYE[1], sx: ox, sy: oy, z: big }, true, 0);
    x.save();
    x.beginPath();
    x.arc(ox, oy, r, 0, 6.284);
    x.clip();
    x.clearRect(0, 0, W, H);
    x.fillStyle = C.ground;
    x.fillRect(0, 0, W, H);
    { // the picture starts small in the middle of the glass and settles where the line will be
      const s = mix(.16, 1, smooth(lens)), t = smooth((lens - .15) / .85);
      paintWorld({ ...view, z: z * s, sx: mix(ox - 6 * z * s, sx, t), sy: mix(oy - 5 * z * s, sy, t) }, false, 0);
    }
    const edge = x.createRadialGradient(ox, oy, r * .72, ox, oy, r); // glass is darker at its edge
    edge.addColorStop(0, "rgba(0,0,0,0)");
    edge.addColorStop(1, `rgba(0,0,0,${(.6 * (1 - lens)).toFixed(2)})`);
    x.fillStyle = edge;
    x.fillRect(0, 0, W, H);
    x.restore();
    x.strokeStyle = C.fdc;
    x.lineWidth = clamp(big * .22, 2, 16);
    x.beginPath();
    x.arc(ox, oy, r, 0, 6.284);
    x.stroke();
  }
  if (zoom < 1) drawMirza(dt, { ax, mx, my, ang, gx, gy, first, op, low });
  if (zoom) stage();
}
// A game that needs room gets the whole screen. The story waits behind it
function stage() {
  x.save();
  x.globalAlpha = zoom;
  x.fillStyle = C.ground;
  x.fillRect(0, 0, W, H);
  const robot = (px, py, h, o = {}) => {
    const keep = [M.go, M.phase, M.face, M.tilt, O.sport, O.swing, O.turn, O.dx, O.dy, O.twirl];
    [M.go, M.phase, M.face, M.tilt, O.sport, O.swing, O.turn, O.dx, O.dy, O.twirl] = [
      o.walk || 0,
      o.ph || 0,
      1,
      0,
      o.swing === undefined ? "" : "ball",
      o.swing,
      0,
      0,
      0,
      1,
    ];
    x.save();
    drawRobot(px, py, h / 50, o.turn || 0);
    x.restore();
    [M.go, M.phase, M.face, M.tilt, O.sport, O.swing, O.turn, O.dx, O.dy, O.twirl] = keep;
  };
  if (games.dna.panel.classList.contains("on")) {
    const r = games.dna.panel.getBoundingClientRect();
    robot(r.left + 46, r.top + 1, 58);
  } else games.ball.draw({ x, C, W, H, top: headH }, robot);
  x.restore();
  paper.draw(x, C, 1 / 60);
  const el = $(".says"), w = el.offsetWidth;
  el.style.translate = `${Math.round((W - w) / 2)}px ${headH + 58}px`;
  el.querySelector("i")?.style.setProperty("display", "none");
}

// Everything except Mirza. outside is the desk with the printer and the microscope; the rest is on the other side of the eyepiece
function paintWorld({ cx, cy, sx, sy, z }, outside, approach) {
  const front = reach + 16 * smooth((reach - P.C.a + 4) / 14) * (1 - smooth((reach - P.C.a - 30) / 40)); // the whole lymph node is ready before he arrives
  const X = (v) => sx + (v - cx) * z,
    Y = (v) => sy - (v - cy) * z,
    pad = z * .06,
    lw = clamp(z * .17, 1.5, 4.6),
    L = cx - sx / z - 2,
    Rt = cx + (W - sx) / z + 2,
    Up = cy + sy / z + 2,
    Dn = cy - (H - sy) / z - 2,
    seen = (a, b, c, d) => b > L && a < Rt && d > Dn && c < Up;
  const block = (c, y, lift = 0) => x.rect(X(c) + pad, Y(y + 1) + pad - lift * z * 7, z - 2 * pad, z - 2 * pad),
    rise = (s) => still ? +(front > s) : smooth((front - s) / 5),
    fill = (c, f) => {
      x.fillStyle = c;
      x.beginPath();
      f();
      x.fill();
    };

  const breath = (v) => still ? 0 : Math.sin(T * v);
  // The desk: a printer, a flight, and Arash at his microscope
  if (outside) {
    const D0 = { x, C, T, z, still, at: (k, y) => [X(k), Y(y)] }, s = M.s;
    if (seen(PRINTER.k - 9, PRINTER.k + 10, 0, 18)) {
      drawPrinter(
        D0,
        still ? 1 : clamp((s - 18) / 16),
        rise(19),
        hello[1] > 0 ? Math.abs(Math.sin(hello[1] * 5.2)) * 1.6 : 0,
      );
    }
    if (seen(PERSIA - 9, PERSIA + 10, 0, 15)) drawPersepolis(D0, PERSIA, rise(PERSIA + 6));
    if (seen(FLY[0], FLY[1] + 3, 0, 16)) drawJourney(D0, ...FLY, still ? 1 : clamp((s - 73) / 30), rise(FLY[0] + 9));
    if (seen(BHAM - 11, BHAM + 16, 0, 17)) drawBirmingham(D0, BHAM, rise(BHAM - 1), hello[2]);
    for (const [k, name] of [[PERSIA - 9.2, "Iran"], [BHAM - 12.6, "Birmingham"]]) {
      if (seen(k - 2, k + 9, 0, 6)) drawSign(D0, X(k), Y(0), name, rise(k + 12));
    }
    if (seen(SCOPE - 6, SCOPE + 24, 0, 22)) {
      drawWatcher(D0, SCOPE, still ? 1 : clamp((s - SCOPE + 26) / 17), rise(SCOPE - 3), hello[0]);
      drawScope(D0, SCOPE, rise(SCOPE - 6));
    }
  }
  // The lung
  const V = { x, C, T, z, still, W, finger, at: (k, y) => [X(HOLE + k), Y(LUNG + y)] },
    near2 = (k) => still ? 1 : smooth((front - P.C.a - k + 12) / 8);
  if (!outside && M.s < P.C.a + 60 && seen(LS - 40, HOLE + 8, UNDER, LUNG)) {
    drawInfection(
      { ...V, at: (k, y) => [X(LS + k), Y(LUNG + y)] },
      M.s - P.L.a,
      1 - smooth((M.s - P.C.a - 44) / 12),
    );
  }
  if (!outside && front > P.L.b - 6 && seen(HOLE - 2, LX, UNDER, LUNG + 9)) {
    drawVessel(V, near2, 38.6, AIRY + 1);
    const u2 = still ? 1 : clamp((M.s - P.C.a - 17) / 15);
    drawGuests(V, u2, near2(24));
    drawNode(V, near2);
    drawWedding(V, near2, u2 >= 1 ? 1 : 0);
  }
  if (!outside && M.s < P.C.a + 60 && seen(LS + 20, HOLE + 40, UNDER, LUNG)) {
    const node = near2(10); // before the node is there, nothing needs to be opened
    drawMessenger(
      { ...V, at: (k, y) => [X(LS + k), Y(LUNG + y)] },
      M.s - P.L.a,
      1 - smooth((M.s - P.C.a - 46) / 12),
      node,
    );
  }
  if (!outside && front > P.C.a + AIRY - 12 && seen(LX - 2, EDGE, UNDER, LUNG + 9)) {
    drawParty(V, near2, AIRY, games.party.joy);
    x.save();
    x.beginPath();
    x.rect(X(LX), Y(LUNG), z * (EDGE - LX), z * DEEP);
    x.clip();
    const come = (kk) => still ? 1 : smooth((front - P.C.a - AIRY - kk + 14) / 9);
    x.strokeStyle = C.mass;
    x.lineWidth = Math.max(1, z * .16);
    x.beginPath();
    for (const [q, y, r, w] of air) {
      const t = come(q);
      if (t <= 0 || LX + q < L - 3 || LX + q > Rt + 3) continue;
      const br = r * t * (still ? 1 : 1 + Math.sin(T * 1.1) * .025);
      for (let i = 0; i <= 7; i++) {
        const a = i / 7 * 2 * PI,
          n = (i + 1) / 7 * 2 * PI,
          p = (a2, j) => [X(LX + q + Math.cos(a2) * br * w[j % 7]), Y(LUNG - y + Math.sin(a2) * br * w[j % 7])],
          A = p(a, i),
          B = p(n, i + 1),
          m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
        if (!i) x.moveTo(...m);
        else x.quadraticCurveTo(...A, ...m);
      }
    }
    x.stroke();
    const t = come(BX - 2);
    if (t > 0) { // the airway: a wall one cell thick
      const wallPath = () => {
        x.beginPath();
        AIR.forEach(([a, b], i) => {
          const p = [X(LX + BX + a * BW), Y(LUNG - b * DEEP)];
          if (!i) x.moveTo(...p);
          else {
            const q = AIR[i + 1] || [a, b], m = [X(LX + BX + (a + q[0]) / 2 * BW), Y(LUNG - (b + q[1]) / 2 * DEEP)];
            x.quadraticCurveTo(...p, ...m);
          }
        });
      };
      x.globalAlpha = t;
      x.strokeStyle = C.stone;
      x.lineWidth = z * .95;
      x.setLineDash([z * .72, z * .14]);
      wallPath();
      x.stroke();
      x.setLineDash([]);
      x.globalAlpha = 1;
    }
    const shown = [0, focus.b, focus.t], spot = cells.map(() => null), inview = z > 9;
    cells.forEach(([q, y, , ph], i) => {
      const g = come(q), px = LX + q;
      if (g <= 0 || px < L || px > Rt) return;
      const wild = 1 + focus.party * 2.6;
      let ox = still ? 0 : Math.sin(T * .9 * (1 + focus.party) + ph) * .07 * wild,
        oy = still ? 0 : Math.cos(T * .8 + ph * 2) * .07 * wild - focus.party * Math.max(0, Math.sin(T * 7 + ph)) * .12;
      if (shock) {
        const dist = Math.hypot(px - shock.x, y),
          f = Math.exp(-((dist - shock.t * 26) ** 2) / 14) * 1.1 * Math.exp(-shock.t * 1.2);
        ox += (px - shock.x) / (dist + 1) * f;
        oy += y / (dist + 1) * f;
      }
      spot[i] = [X(px + ox), Y(LUNG - y - oy), z * .42 * g];
    });
    for (const kind of [1, 2]) {
      x.globalAlpha = shown[kind];
      fill(kind === 1 ? C.text : C.tee, () =>
        cells.forEach((c, i) => {
          const p = spot[i];
          if (!p || c[2] !== kind) return;
          const r = p[2] * (1 - .28 * focus.net);
          x.moveTo(p[0] + r, p[1]);
          x.arc(p[0], p[1], r, 0, 6.284);
        }));
    }
    {
      const g = focus.fdc;
      if (g > .02) {
        for (const { k, y, arms } of fdcs) {
          const t = g * come(k), sway = still ? 0 : Math.sin(T * .8 + k) * .08;
          if (t < .02 || LX + k < L - 3 || LX + k > Rt + 3) continue;
          const px = LX + k, at2 = (a, n) => [X(px + Math.cos(a) * n * t), Y(LUNG - y + Math.sin(a) * n * t)];
          x.globalAlpha = g;
          x.strokeStyle = C.fdc;
          x.lineCap = "round";
          x.lineWidth = Math.max(1.6, z * .2);
          x.beginPath();
          for (const q of arms) {
            const a = q.a + sway, end = at2(a + q.bend * .5, q.n), mid = at2(a, q.n * .55);
            x.moveTo(X(px), Y(LUNG - y));
            x.quadraticCurveTo(...mid, ...end);
            x.moveTo(...mid);
            x.lineTo(...at2(a - q.bend * .7 - .3, q.n * .95));
          }
          x.stroke();
          fill(C.fdc, () => x.arc(X(px), Y(LUNG - y), z * .55 * t, 0, 6.284));
        }
      }
      x.globalAlpha = 1;
    }
    if (focus.net > .02) {
      x.globalAlpha = focus.net;
      x.strokeStyle = C.mirza;
      x.lineWidth = Math.max(1, z * .09);
      x.beginPath();
      for (const [i, j] of net) {
        if (
          spot[i] && spot[j] && smooth((focus.net * 60 - Math.hypot(cells[i][0] - 31, cells[i][1] - 11) * 2) / 6) > .5
        ) {
          x.moveTo(spot[i][0], spot[i][1]);
          x.lineTo(spot[j][0], spot[j][1]);
        }
      }
      x.stroke();
    }
    if (focus.rim > .02) {
      x.globalAlpha = focus.rim;
      x.strokeStyle = C.text;
      x.lineWidth = Math.max(1.5, z * .13);
      x.setLineDash([z * .6, z * .45]);
      x.beginPath();
      for (const rim of rims) {
        rim.forEach((p, i) => {
          const q = rim[(i + 1) % 48], m = [X(LX + (p[0] + q[0]) / 2), Y(LUNG - (p[1] + q[1]) / 2)];
          if (!i) {
            const l = rim[47];
            x.moveTo(X(LX + (p[0] + l[0]) / 2), Y(LUNG - (p[1] + l[1]) / 2));
          }
          x.quadraticCurveTo(X(LX + p[0]), Y(LUNG - p[1]), ...m);
        });
      }
      x.stroke();
      x.setLineDash([]);
    }
    drawBeams(V, AIRY, focus.party, DEEP);
    games.party.draw(V);
    // names, one at a time, on the thing they name
    if (inview) {
      for (
        const [k, y, name, a, col] of [
          [4.5, 11, "Air sacs", focus.air],
          [19, 21, "Airway", focus.air],
          [27.6, 8.6, "B cells", clamp(focus.b * 3 - 1.4 - focus.t * 2 - focus.fdc * 3), C.text],
          [27.6, 13.4, "FDCs", clamp(focus.fdc * 3 - 1.6 - focus.t * 2), C.fdc],
          [34, 8.2, "T cells", clamp(focus.t * 3 - 1.2 - focus.b * 2), C.tee],
          [33.8, 2.6, "iBALTs", clamp(focus.rim * 2 - 1)],
        ]
      ) {
        const g = a * come(k);
        if (g < .03) continue;
        const size = Math.max(15, z * .85);
        x.globalAlpha = g;
        x.font = `600 ${size.toFixed(1)}px 'Host Grotesk', sans-serif`;
        const w = x.measureText(name).width + size * (col ? 2.1 : 1.2), px = X(LX + k), py2 = Y(LUNG - y);
        x.fillStyle = C.ground;
        x.strokeStyle = C.stone;
        x.lineWidth = 1.5;
        x.beginPath();
        x.roundRect(px - w / 2, py2 - size * .95, w, size * 1.9, size * .95);
        x.fill();
        x.stroke();
        if (col) fill(col, () => x.arc(px - w / 2 + size * .95, py2, size * .36, 0, 6.284));
        x.fillStyle = C.text;
        x.textBaseline = "middle";
        x.fillText(name, px - w / 2 + size * (col ? 1.5 : .6), py2 + size * .06);
        x.textBaseline = "alphabetic";
      }
    }
    x.globalAlpha = 1;
    x.restore();
  }
  // Papers hang from the line, projects stand on it
  if (!outside) {
    for (const sp of SPOTS) {
      const up = sp.n === "G",
        cx2 = up ? HOLE + sp.k : sp.n === "D" ? EDGE - sp.k : LIFE + sp.k,
        t = (1 - approach) * rise(at(sp.n, sp.k - 3)) * 1,
        w = sp.art ? CARD[0] : 6.6,
        h = sp.art ? CARD[1] : 8.4,
        cy2 = up ? LOW + LIFT + h / 2 : sp.n === "D" ? UNDER - LIFT - h / 2 : LOW + h / 2;
      const near = t > 0 && seen(cx2 - w / 2, cx2 + w / 2, cy2 - h / 2, cy2 + h / 2), on = near && t > .2;
      if (on !== sp.on) {
        sp.on = on;
        sp.a.style.visibility = on ? "visible" : "hidden";
        if (!on) sp.hot = 0;
      }
      sp.h = still ? sp.hot : mix(sp.h, sp.hot, .2);
      if (on) {
        sp.a.style.width = w * z + "px";
        sp.a.style.height = h * z + "px";
        sp.a.style.transform = `translate(${X(cx2 - w / 2).toFixed(1)}px,${Y(cy2 + h / 2).toFixed(1)}px)`;
      }
      if (!near || !sp.art) continue;
      x.save();
      x.globalAlpha = t;
      x.strokeStyle = C.stone;
      x.lineWidth = lw * .8;
      x.beginPath();
      const base = up ? LOW : UNDER, edge = up ? cy2 - h / 2 : cy2 + h / 2;
      for (const d of [-3.6, 3.6]) {
        x.moveTo(X(cx2 + d), Y(base));
        x.lineTo(X(cx2 + d), Y(edge));
      }
      x.stroke();
      x.translate(X(cx2), Y(cy2) + (up ? 1 : -1) * (1 - t) * z * -4);
      x.scale(z * (1 + sp.h * .045), z * (1 + sp.h * .045));
      x.fillStyle = C.mass;
      x.beginPath();
      x.roundRect(-w / 2, -h / 2, w, h, .55);
      x.fill();
      if (sp.h > .02) {
        x.globalAlpha = t * sp.h;
        x.strokeStyle = C.mirza;
        x.lineWidth = .2;
        x.stroke();
        x.globalAlpha = t;
      }
      x.fillStyle = C.ground;
      x.beginPath();
      x.roundRect(-w / 2 + .3, -h / 2 + .3, w - .6, 7, .35);
      x.fill();
      x.save();
      x.clip();
      x.translate(-5.5, -h / 2 + .3);
      x.lineCap = "round";
      ART[sp.art](x, C, still ? 2 : T, still);
      x.restore();
      if (z > 9) {
        const size = Math.max(1, 13 / z);
        x.fillStyle = C.text;
        x.textBaseline = "middle";
        x.font = `600 ${size.toFixed(3)}px 'Host Grotesk', sans-serif`;
        x.fillText(sp.name, -w / 2 + .6, h / 2 - 1.03);
        x.textBaseline = "alphabetic";
        x.strokeStyle = sp.h > .5 ? C.mirza : C.text;
        x.lineWidth = .17;
        x.lineCap = x.lineJoin = "round";
        x.beginPath();
        x.moveTo(w / 2 - 1.55, h / 2 - .65);
        x.lineTo(w / 2 - .75, h / 2 - 1.45);
        x.moveTo(w / 2 - 1.45, h / 2 - 1.45);
        x.lineTo(w / 2 - .75, h / 2 - 1.45);
        x.lineTo(w / 2 - .75, h / 2 - .75);
        x.stroke();
      }
      x.restore();
    }
  }
  if (outside) x.globalAlpha = 1;
  else {
    const D = { ...V, at: (k, y) => [X(EDGE - k), Y(UNDER + y)] },
      G0 = { ...V, at: (k, y) => [X(HOLE + k), Y(LOW + y)] };
    if (seen(EDGE - 110, EDGE - 86, UNDER - 14, UNDER)) {
      drawPairs(D, still ? 1 : clamp((M.s - at("D", 91)) / 11), rise(at("D", 90)));
    }
    if (seen(HOLE + 38, HOLE + 62, LOW, LOW + 16)) drawFate(G0, rise(at("G", 42)));
    for (const [n, k, text] of SIGNS) {
      const [a, b] = P[n].at(k, 0);
      if (seen(a - 2, a + 12, b - 5, b + 5)) {
        drawSign(
          V,
          X(a),
          Y(b),
          text,
          rise(at(n, k)) * (n === "C" && k < 0 ? smooth(M.s - P.C.a) : 1) *
            (n === "F" ? (k > 99 ? 1 - approach : 1 - games.run.a) : 1),
          n === "D",
        );
      }
    }
  }
  // After work
  if (!outside && front > P.F.a && seen(LIFE - 8, LIFE + BLOG_END, LOW, LOW + 14)) {
    const F = { ...V, at: (k, y) => [X(LIFE + k), Y(LOW + y)] }, calm = 1 - games.run.a;
    x.globalAlpha = rise(at("F", 4));
    games.run.draw(F);
    x.globalAlpha = 1;
    x.globalAlpha = 1;
    const f = (k) => rise(at("F", k)), G = (k) => X(LIFE + k), lv = (y) => Y(LOW + y);
    // The finish: a chequered banner, and friends on the other side
    if (f(44) > 0) {
      x.globalAlpha = f(46) * calm;
      banner(x, z, C, F.at, 43);
      x.globalAlpha = 1;
    }
    const kk = M.s - P.F.a,
      go3 = smooth((kk - 58) / 9),
      walk = still || go3 <= 0 || go3 >= 1 ? 0 : clamp(M.go * 1.4),
      cheer = M.party,
      sz = z * .082;
    // Pickleball with Arash. In the story they only pass the ball; the match has its own stage
    const court = f(NET - 6), rally = !still && go3 > .98 && kk < NET - 3, leg = T / 1.15 % 2;
    O.swing = rally && leg >= 1 ? Math.exp(-(leg - 1) * 7) : 0;
    drawCourt(F, court);
    if (f(9) > 0) { // Arash runs ahead of Mirza, waits at the finish, then walks to the court
      const lead = Math.min(60, Math.max(14, kk + 6.5)),
        jog = lead < 60,
        pk = mix(lead, NET + 8, go3),
        hit = rally && leg < 1 ? Math.exp(-leg * 8) : 0,
        wave = still ? 0 : Math.sin(T * 9) * .18,
        racket = smooth((go3 - .85) / .15);
      const run2 = jog && !still ? Math.max(M.go, .8) : 0,
        pace = T * 9,
        stride = Math.sin(pace) * .6 * run2;
      x.save();
      x.globalAlpha = f(jog ? 10 : 58) * calm;
      drawPerson(x, C, G(pk), lv(0), sz, {
        T,
        still,
        face: jog && kk > 6 ? (M.face > 0 ? 1 : -1) : go3 > 0 && go3 < 1 && M.face > 0 ? 1 : -1,
        side: jog,
        ph: jog ? pace : pk * 1.15,
        walk: run2 || walk,
        lean: run2 * .1,
        look: 1.4,
        happy: cheer > .4,
        hop: still ? 0 : cheer * Math.abs(Math.sin(T * 6 + 1)) * 9,
        L: jog
          ? [-.5 * run2 + .16 + stride, .1 + .8 * run2]
          : [mix(.2, 2.5 + wave, cheer), mix(.1, 2.85 + wave, cheer)],
        R: jog
          ? [.5 * run2 + .16 - stride, .1 + 1.2 * run2]
          : racket
          ? [mix(.2, .95 - hit * .5, racket), mix(.1, 1.7 + hit * .5, racket)]
          : [mix(.2, 2.5 - wave, cheer), mix(.1, 2.85 - wave, cheer)],
        paddle: racket > .3 ? .5 + hit * .9 : 0,
      });
      x.restore();
    }
    if (f(56) > 0) { // the mouse watches the ball
      const left2 = !(go3 > 0 && go3 < 1 && M.face > 0),
        mk = mix(65, NET + 19.5, go3),
        jolly = cheer > .3 ? Math.abs(Math.sin(T * 7)) * 22 * cheer : walk * Math.abs(Math.sin(mk * 1.4)) * 8;
      x.globalAlpha = f(58) * calm;
      drawMouse(x, C, G(mk + (left2 ? 1.5 : -1.5)), lv(0), z * .03, {
        T,
        still,
        face: left2 ? -1 : 1,
        breath: breath(7),
        hop: still ? 0 : jolly,
        look: rally ? .5 - (leg < 1 ? 1 - leg : leg - 1) : 0,
      });
      x.globalAlpha = 1;
    }
    drawNet(F, court);
    if (rally) {
      const u2 = leg % 1,
        hand = [kk + 2, 1.9],
        his = [NET + 8 - 3.7, 6.2],
        [p, q] = leg < 1 ? [his, hand] : [hand, his];
      x.globalAlpha = court;
      fill(
        C.fdc,
        () => x.arc(G(mix(p[0], q[0], u2)), lv(mix(p[1], q[1], u2) + 4 * 2.6 * u2 * (1 - u2)), z * .46, 0, 6.284),
      );
      x.globalAlpha = 1;
    }
    if (cheer > .02) {
      for (let i = 0; i < 70; i++) {
        const [h1, h2, h3] = [12.9898, 78.233, 39.425].map((q) => {
            const v = Math.sin((i + 1) * q) * 43758.5453;
            return v - Math.floor(v);
          }),
          t = (h2 + (still ? 0 : T * (.16 + h3 * .12))) % 1,
          px = G(40 + h1 * 27 + Math.sin(T * 2 + i) * .5),
          py = lv(17 * (1 - t));
        x.save();
        x.globalAlpha = cheer * smooth((1 - t) / .15) * smooth(t / .1);
        x.translate(px, py);
        x.rotate(T * (1 + h3 * 3) + i);
        x.fillStyle = [C.text, C.tee, C.mirza, C.stone][i % 4];
        x.fillRect(-z * .22, -z * .13 * Math.cos(T * 4 + i), z * .44, z * .26 * Math.cos(T * 4 + i));
        x.restore();
      }
    }
    const G2 = (k) => G(k + 57 + ROOM), G3 = (k) => G(k + 78 + NOTE);
    // A tiny room. The lamp comes on when he walks in
    if (f(109 + ROOM) > 0) {
      const lit = still ? 1 : clamp(1 - (Math.abs(M.s - at("F", 116 + ROOM)) - 7) / 2), a = f(112 + ROOM);
      x.globalAlpha = a;
      x.strokeStyle = C.stone;
      x.lineWidth = lw * .9;
      x.beginPath();
      x.moveTo(G2(53), lv(4.2));
      x.lineTo(G2(53), lv(7.4));
      x.lineTo(G2(59), lv(10.8));
      x.lineTo(G2(65), lv(7.4));
      x.lineTo(G2(65), lv(4.2));
      x.moveTo(G2(53), lv(7.4));
      x.lineTo(G2(65), lv(7.4));
      x.moveTo(G2(59), lv(7.4));
      x.lineTo(G2(59), lv(6.4));
      x.stroke();
      x.globalAlpha = a * .16 * lit;
      fill(C.text, () => {
        x.moveTo(G2(58.4), lv(6));
        x.lineTo(G2(55.4), lv(0));
        x.lineTo(G2(62.6), lv(0));
        x.lineTo(G2(59.6), lv(6));
      });
      x.globalAlpha = a;
      fill(lit > .5 ? C.text : C.stone, () => {
        x.moveTo(G2(58.6), lv(6.6));
        x.lineTo(G2(59.4), lv(6.6));
        x.lineTo(G2(60), lv(5.8));
        x.lineTo(G2(58), lv(5.8));
      });
      fill(C.stone, () => {
        x.rect(G2(61.2), lv(1.8), z * 3, z * .3);
        x.rect(G2(61.4), lv(1.5), z * .25, z * 1.5);
        x.rect(G2(63.7), lv(1.5), z * .25, z * 1.5);
        x.rect(G2(54.2), lv(5.9), z * 1.8, z * .14);
        x.rect(G2(54.2), lv(4.3), z * 1.8, z * .14);
        x.rect(G2(54.2), lv(5.9), z * .14, z * 1.7);
        x.rect(G2(55.9), lv(5.9), z * .14, z * 1.7);
      });
      fill(C.text, () => {
        for (const [p, q] of [[0, 0], [1, 0], [2, 0], [0, 1], [2, 1], [2, 2]]) {
          x.rect(G2(61.9 + p * .5), lv(2.3 + q * .5), z * .44, z * .44);
        }
      });
      x.globalAlpha = 1;
    }
    if (f(126 + ROOM) > 0) drawHouse(F, 134 + ROOM, still ? 1 : clamp((kk - 119 - ROOM) / 11), f(127 + ROOM));
    // A notebook, a line at a time
    if (f(149 + NOTE) > 0) {
      x.globalAlpha = f(150 + NOTE);
      fill(C.text, () => {
        x.moveTo(G3(72), lv(0));
        x.lineTo(G3(72), lv(8));
        x.lineTo(G3(76.8), lv(8));
        x.lineTo(G3(78), lv(6.8));
        x.lineTo(G3(78), lv(0));
      });
      fill(C.stone, () => {
        x.moveTo(G3(76.8), lv(8));
        x.lineTo(G3(76.8), lv(6.8));
        x.lineTo(G3(78), lv(6.8));
        [3.4, 4.4, 3.8, 4.4, 2.6].forEach((w, i) => {
          const t = still ? 1 : clamp(T * .5 % 7 - i);
          if (t > 0) x.rect(G3(72.8), lv(6.3 - i * 1.1), z * w * t, z * .22);
        });
      });
      x.globalAlpha = 1;
    }
  }
  if (!outside) {
    for (const n of ["D"]) {
      for (const [id] of left) {
        if (id[0] === n) {
          const c = +id.slice(1), own = 0;
          fill(C.mirza, () => {
            for (let y = own; y < own + more(n, c); y++) {
              const [a, b] = P[n].at(c + .5, y + .5);
              x.rect(X(a - .5) + pad, Y(b + .5) + pad, z - 2 * pad, z - 2 * pad);
            }
          });
        }
      }
    }
  }

  if (!outside) {
    games.flash({
      x,
      C,
      z,
      level: {
        C: V.at,
        D: (k, y) => [X(EDGE - k), Y(UNDER + y)],
        G: (k, y) => [X(HOLE + k), Y(LOW + y)],
        F: (k, y) => [X(LIFE + k), Y(LOW + y)],
      },
    }, 1 / 60);
  }

  // The line itself
  x.strokeStyle = C.text;
  x.lineWidth = lw;
  x.lineJoin = "miter";
  x.lineCap = "butt";
  x.beginPath();
  if (outside) {
    x.moveTo(X(WEST), Y(0));
    x.lineTo(X(Math.min(front, 240)), Y(0));
  }
  const trail = (p, x0) => {
    const len = Math.min(front - p.a, p.len);
    if (len <= 0) return;
    let h0 = p.h(0);
    x.moveTo(X(x0), Y(p.at(0, 0)[1]));
    {
      const q = p.at(0, h0);
      x.lineTo(X(q[0]), Y(q[1]));
    }
    for (let c = 0; c < len; c++) {
      const h = p.h(c), w = Math.min(1, len - c);
      let q;
      if (h !== h0) {
        q = p.at(c, h);
        x.lineTo(X(q[0]), Y(q[1]));
      }
      q = p.at(c + w, h);
      x.lineTo(X(q[0]), Y(q[1]));
      h0 = h;
    }
    if (len >= p.len) {
      const q = p.at(p.len, 0);
      x.lineTo(X(q[0]), Y(q[1]));
    }
  };
  const post = (p, from, to, tail) => {
    if (front > p.a) {
      x.moveTo(X(HOLE), Y(from));
      x.lineTo(X(HOLE - 2), Y(from));
      x.lineTo(X(HOLE - 2), Y(mix(from, to, clamp((front - p.a) / p.len))));
    }
  };
  if (!outside) {
    trail(P.L, LS - 200);
    trail(P.C, HOLE);
    trail(P.W, EDGE);
    trail(P.D, EDGE);
    post(P.q, UNDER, LOW);
    trail(P.G, HOLE - 2);
    trail(P.F, LIFE);
  }
  x.stroke();
  {
    x.strokeStyle = C.mirza;
    x.lineWidth = lw * 1.9;
    x.beginPath();
    for (const id of paint) {
      const p = P[id[0]];
      if ((id[0] === "A") !== outside) continue;
      const c = +id.slice(1), a = p.at(c, p.h(c)), b = p.at(c + 1, p.h(c));
      x.moveTo(X(a[0]), Y(a[1]));
      x.lineTo(X(b[0]), Y(b[1]));
    }
    x.stroke();
  }

  // A short continuous final stretch, ending in a chequered flag.
  if (!outside && front >= S && seen(LIFE + FINISH, LIFE + FINISH + 7, LOW, LOW + 6)) {
    const pole = X(LIFE + FINISH + 3.4), base = Y(LOW), unit = z * .56;
    x.fillStyle = C.text;
    x.fillRect(X(LIFE + FINISH) - .5, base - lw / 2, 3.4 * z + .5, lw);
    x.fillRect(pole - lw / 2, base - 5 * z, lw, 5 * z + lw / 2);
    x.fillStyle = C.mirza;
    x.fillRect(pole + lw / 2, base - 5 * z, 6 * unit, 4 * unit);
    x.fillStyle = C.text;
    for (let row = 0; row < 4; row++) {
      for (let col = row % 2; col < 6; col += 2) {
        x.fillRect(pole + lw / 2 + col * unit, base - 5 * z + row * unit, unit, unit);
      }
    }
  }
}

// Mirza, what he says and what the visitor has won
function drawMirza(dt, { mx, my, ang, gx, gy, first, op, low }) {
  const { cx, cy, sx, sy, z } = view,
    X = (v) => sx + (v - cx) * z,
    Y = (v) => sy - (v - cy) * z,
    fill = (c, f) => {
      x.fillStyle = c;
      x.beginPath();
      f();
      x.fill();
    },
    front = reach;
  let px = X(mx), py = Y(my), k1 = Math.max(z * 3.3, narrow ? 34 : 46) / 50;
  if (lensAt && !still) { // he flies into the eyepiece, and lands on the other side
    const [a, b, t] = lensAt, go = t < .42 ? smooth(t / .42) : 1 - smooth((t - .5) / .42), home = [px, py];
    px = mix(home[0], a, go);
    py = mix(home[1], b, go) - Math.sin(go * PI) * 26;
    k1 *= mix(1, .12, go);
  }
  if (!M.air && P2.x > -900) {
    M.ex = mix(M.ex, clamp((P2.x - px) / 90, -1, 1) * 3.2, .15);
    M.ey = mix(M.ey, clamp((P2.y - py + 30) / 200, -1, 1) * 1.6 * Math.cos(ang), .15);
  }
  if (M.go > .1) {
    M.ex = mix(M.ex, 3 * M.face, .2);
    M.ey = mix(M.ey, 0, .2);
  }
  {
    const free = Math.cos(ang) > .7 && M.said
      ? clamp((py - 50 * k1 - $(".says").offsetHeight - clear - 12 - (headH + 8)) / (k1 * 15), .3, 9)
      : 9;
    O.dy = Math.min(O.dy || 0, free);
    if (O.box && free < 2.4) O.box = [O.box[0], Math.min(O.box[1], 3.5 + free), O.box[2]];
  }
  if (O.sport === "run" && !still) {
    for (let i = 0; i < 3; i++) {
      const t = (T * 1.6 + i / 3) % 1;
      x.globalAlpha = (1 - t) * .5;
      fill(C.stone, () => x.arc(px - M.face * (14 + t * 34) * k1, py - (2 + t * 8) * k1, (1.5 + t * 3) * k1, 0, 6.284));
    }
  }
  x.globalAlpha = 1;
  M.near = mix(M.near || 0, +(Math.hypot(P2.x - px, P2.y - py + Math.cos(ang) * 25 * k1) < 30 * k1), .15);
  if (M.near > .05) {
    x.globalAlpha = M.near;
    x.fillStyle = C.text;
    x.font = "600 15px 'Host Grotesk', sans-serif";
    x.textAlign = "center";
    x.fillText("Mirza", px + Math.sin(ang) * -34, py + Math.cos(ang) * 14 + 8);
    x.textAlign = "left";
    x.globalAlpha = 1;
  }
  const front2 = Math.sin(T * 1.1) > 0;
  if (!front2) drawPartner(px, py, k1);
  drawRobot(px, py - (O.sport === "cheer" && !still && M.go < .5 ? Math.abs(Math.sin(T * 7)) * 20 * k1 : 0), k1, ang);
  if (front2) drawPartner(px, py, k1);
  const tall = 50 * k1, hx = px + Math.sin(ang) * tall * .5, hy = py - Math.cos(ang) * tall * .5;
  $("#jumper").style.transform = `translate(${hx - 25}px,${hy - 30}px)`;
  const el = $(".says"),
    w = el.offsetWidth,
    h = el.offsetHeight,
    up = Math.cos(ang),
    lift = Math.max(0, O.own?.dy || 0, O.rave * 1.4 || 0) * k1 * 15 + (O.box ? k1 * 38 : 0);
  let qx, qy, tx, ty;
  if (first || Math.abs(up) < .7) {
    const px = X(mx) + (first ? (O.dx || 0) * k1 * 15 : 0), hx = px + Math.sin(ang) * tall * .5; // his words walk with him
    const side = px + tall * .5 + w + 24 < W || Math.abs(up) < .7 && px < W * .6;
    qx = side ? (Math.abs(up) < .7 ? px + tall + 16 : px + tall * .5 + 14) : px - w / 2;
    qy = side ? hy - h / 2 - 4 : py + 18;
    tx = side ? -5 : null;
    ty = side ? h / 2 - 6 : -5;
  } else {
    const p = part(M.s);
    let peak = 0;
    for (let j = -w / 2 / z; j <= w / 2 / z; j++) {
      if (M.s + j > p.a && M.s + j < Math.min(p.b, front)) peak = Math.max(peak, ground(M.s + j) - ground(M.s));
    }
    {
      const k = M.s - P.F.a;
      const c = M.s - P.C.a;
      peak = Math.max(
        peak,
        c > 8 && c < 40 ? 7.9 : c > AIRY + 26 && c < LONG ? 8 : 0,
        k > 107 + ROOM && k < 142 + ROOM
          ? 11.4
          : k >= BLOG_END
          ? mix(8.8, 5.4, smooth((k - BLOG_END - 3) / 7))
          : k >= 142 + NOTE
          ? 8.8
          : stop === "run"
          ? 9.6
          : k > 38 && k < 58
          ? 10.4
          : k > 1 && k < 107 + ROOM
          ? 6.6
          : 0,
      );
    }
    clear += (Math.max(0, peak * z - tall) - clear) * (still ? 1 : 1 - Math.exp(-dt * 10));
    const shelf = p.n === "D" ? 2 : p.n === "A" || p.n === "G" ? 1 : 0,
      beside = shelf > 0,
      below = shelf ? shelf === 1 : up < 0,
      off = beside ? 14 : 12 + lift + clear;
    qx = px - w / 2;
    qy = shelf === 2
      ? Y(UNDER) - h - 14
      : below
      ? (beside ? Y(gy) : py) + (up < 0 ? tall : 0) + off
      : py - tall - h - off;
    tx = null;
    ty = below ? -5 : h - 7;
  }
  const qx2 = clamp(qx, 12, Math.max(12, W - w - 12)), qy2 = clamp(qy, headH + 8, H - h - 12);
  el.style.translate = `${qx2.toFixed(1)}px ${qy2.toFixed(1)}px`; // not transform: the bubble also grows when it opens
  const tip = el.querySelector("i");
  if (tip) {
    tip.style.left = (tx ?? clamp(px - qx2 - 6, 12, w - 26)).toFixed(1) + "px";
    tip.style.top = ty.toFixed(1) + "px";
  }
  op.classList.toggle("off", M.s > 8);
  op.style.display = M.s > 24 ? "none" : "";
  op.classList.toggle("high", built);
  op.style.bottom = built ? `${Math.round(H - low + 6.4 * z)}px` : "";
  {
    const c = M.s - P.C.a,
      text = c > 4 - BREATH && c < -4
        ? "A cartoon of an infected airway. An illustration, not data."
        : c > 6 && c < 44
        ? "A cartoon of a lymph node. An illustration, not data."
        : c >= 44 && c < 60
        ? "The way is shortened here: lymph vessels, the thoracic duct, blood, the lung."
        : c > AIRY + 11 && c < LONG
        ? SOURCE
        : "",
      el2 = $(".source");
    if (text && el2.textContent !== text) el2.textContent = text;
    el2.classList.toggle("on", !!text);
  }
  paper.draw(x, C, dt);
}

/* ---------- Input ---------- */
const P2 = { x: -999, y: -999 };
let tapped = 0;
addEventListener("pointermove", (e) => {
  if (e.pointerType === "mouse") {
    P2.x = e.clientX;
    P2.y = e.clientY;
  }
}, { passive: true });
addEventListener("pointerdown", (e) => {
  if ((e.pointerType !== "mouse") !== finger) {
    finger = !finger;
    showCue();
  }
}, true);
addEventListener("pointerdown", (e) => {
  if (onCourt(e) || stop === "dna") return;
  if (e.pointerType === "mouse" && e.button === 0 && !e.target.closest("a,button,.words,.site-menu")) {
    jump({ x: e.clientX, y: e.clientY });
  }
});
// On the court the hand moves Mirza and loads the shot
const onCourt = (e) => stop === "ball" && ready && !e.target.closest?.("a,button");
for (
  const [name, type] of [["pointerdown", "down"], ["pointermove", "move"], ["pointerup", "up"], [
    "pointercancel",
    "cancel",
  ]]
) {
  addEventListener(name, (e) => {
    if (onCourt(e) && !e.button || type === "up" && stop === "ball") {
      games.ball.input(type, e.clientX, e.pointerType !== "mouse");
    }
  });
}
addEventListener("contextmenu", (e) => {
  if (onCourt(e)) e.preventDefault();
});
addEventListener("touchstart", (e) => {
  if (stop && stop !== "ball" && stop !== "dna" && ready && !e.target.closest("a,button,.site-menu")) {
    const t = e.changedTouches[0];
    tapped = e.timeStamp;
    jump({ x: t.clientX, y: t.clientY });
  }
}, { passive: true }); // a finger plays at once, and may still scroll away
addEventListener("click", (e) => {
  if (stop === "ball" || stop === "dna") return;
  if (stop && tapped && e.timeStamp - tapped < 900) return;
  if (e.pointerType !== "mouse" && !e.target.closest("a,button,.words,.site-menu")) {
    jump({ x: e.clientX, y: e.clientY, touch: true });
  }
});
$("#jumper").addEventListener("click", () => jump());
addEventListener("keydown", (e) => { // Space scrolls as usual, except inside an open game
  if (!stop) return;
  if (e.key === "Escape") return closeGame();
  if (e.target.closest?.("a,button,input") || stop === "dna") return;
  const g = games[stop];
  if (stop === "ball" && !g.over && [" ", "ArrowLeft", "ArrowRight"].includes(e.key)) {
    e.preventDefault();
    if (e.key !== " " || !e.repeat) g.key(e.key, true);
    return;
  }
  if (e.key !== " ") return;
  e.preventDefault();
  if (e.repeat) return;
  if (!g.over) jump();
  else if (g.since > .9) openGame(stop);
});
addEventListener("keyup", (e) => {
  if (stop === "ball" && [" ", "ArrowLeft", "ArrowRight"].includes(e.key)) games.ball.key(e.key, false);
});
playB.addEventListener("click", () => {
  openGame(playB.dataset.game);
  playB.blur();
});
leaveB.addEventListener("click", () => {
  closeGame();
  leaveB.blur();
});
const PLACES = {
  "#top": 1,
  "#about": at("A", 61),
  "#practice": at("C", AIRY + 25),
  "#compute": at("C", 117),
  "#publications": at("D", 14),
  "#build": at("G", 10),
  "#projects": at("G", 10),
  "#patoq": at("G", 10),
  "#cellrank": at("G", 30),
  "#mouse-lung": at("G", 74),
  "#explore": at("F", 14),
};
const visit = (hash) => {
  if (hash === "#connect") leap(S);
  else if (PLACES[hash]) leap(PLACES[hash]);
};
document.querySelectorAll(".site-header a").forEach((a) => {
  const to = new URL(a.href);
  if (
    to.origin !== location.origin ||
    to.pathname.replace(/index\.html$/, "") !== location.pathname.replace(/index\.html$/, "")
  ) return;
  a.addEventListener("click", (e) => {
    e.preventDefault();
    history.replaceState(null, "", to.hash || location.pathname);
    visit(to.hash || "#top");
  });
});
addEventListener("hashchange", () => visit(location.hash));
addEventListener("themechange", colors);
addEventListener("resize", size);
const frame = (dt) => {
  for (let n = Math.ceil(dt / .03), i = 0; i < n; i++) update(dt / n); // a slow screen must not slow the walk
  draw(dt);
};
let then = 0;
const loop = (ms) => {
  frame(clamp((ms - then) / 1000, .001, .25));
  then = ms;
  requestAnimationFrame(loop);
};
// Coming back from another page continues where the visitor left the line
addEventListener("pagehide", () => {
  try {
    sessionStorage.setItem("line", scrollY / road);
  } catch { /* storage is off */ }
});
const back = () => {
  try {
    return performance.getEntriesByType("navigation")[0]?.type === "back_forward"
      ? +sessionStorage.getItem("line") || 0
      : 0;
  } catch {
    return 0;
  }
};
history.scrollRestoration = "manual";
colors();
size();
const was = back();
if (was) {
  leap(clamp(was * road / per, 1, S));
  scrollTo({ top: was * road, behavior: "instant" });
} else visit(location.hash);
requestAnimationFrame(loop);
window.line = {
  M,
  O,
  P,
  S,
  at,
  games,
  wins,
  frame,
  get stop() {
    return stop;
  },
  get view() {
    return view;
  },
  jump,
  leap,
  openGame,
  closeGame,
};
