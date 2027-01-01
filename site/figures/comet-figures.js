// The pictures of the COMET protocols that came later, 600 by 430. They have the same shape as those in lesson-figures.js.
// All cells and signals are invented. What a picture says about them is counted from its own drawing.
import { clamp } from "../scripts/helpers.js";
import { box, chip, dot, field, mid, outline, press, R, text } from "./lesson-figures.js";

const slider = (v, low, high) =>
  `<path d="M90 398H510" class="line thick"/>` + dot(90 + v * 420, 398, 14, "orange") +
  text(76, 403, low, "small", 'text-anchor="end"') +
  text(524, 403, high, "small");
const pull = {
  drag: (s, x) => {
    s.v = clamp((x - 90) / 420);
  },
  nudge: (s, d) => {
    s.v = clamp(s.v + d * .05);
  },
};
// Boxes under each other. Press one, and it says what happens there
const steps = (name, list) => ({
  name,
  start: { at: 0 },
  draw: (s) =>
    list.map(([a, b], i) => {
      const high = 400 / list.length, y = 12 + i * high, on = s.at === i;
      return (i ? `<path d="M300 ${y - 16}v18" class="line thick"/>` : "") +
        press(
          "n" + i,
          a,
          box(100, y, 400, high - 18, on ? "cream" : "plain") +
            text(300, y + high / 2 - 12, a, on ? "dark" : "ink", mid) +
            text(300, y + high / 2 + 10, b, on ? "dark small" : "small", mid),
          on,
        );
    }).join(""),
  says: (s) => list[s.at][2],
  act: (s, id) => {
    s.at = +id.slice(1);
  },
});

// Cells for the pictures about neighbors: one µm is 1.4 units of the picture. No two cells lie on each other
const UM = 1.4, crowd = [];
for (let i = 0; i < 9000 && crowd.length < 230; i++) {
  const p = { x: 22 + R() * 556, y: 18 + R() * 338, a: R(), b: R() };
  if (crowd.every((q) => Math.hypot(q.x - p.x, q.y - p.y) > 17)) crowd.push(p);
}
const seekers = crowd.filter((p, i) => i % 13 === 4),
  rest = crowd.filter((p) => !seekers.includes(p)).sort((a, b) => a.b - b.b);
const gap = (p, list) => Math.min(...list.map((q) => Math.hypot(p.x - q.x, p.y - q.y))) / UM;
// Targets that stay together in one nest, and the cells between them, for the picture about chance
const club = [...crowd].sort((a, b) => Math.hypot(a.x - 210, a.y - 170) - Math.hypot(b.x - 210, b.y - 170)).slice(
    0,
    32,
  ),
  nest = club.filter((_, i) => i % 2),
  near = [...club.filter((_, i) => i % 4 === 0), ...crowd.filter((p, i) => !club.includes(p) && i % 34 === 1)],
  free = crowd.filter((p) => !near.includes(p));
const hits = (list) => near.filter((p) => gap(p, list) <= 30).length;
const pickSome = () =>
  free.map((p) => [Math.random(), p]).sort((a, b) => a[0] - b[0]).slice(0, nest.length).map((q) => q[1]);

// Two signals that like the same two places, but never the same cell
const spots = [[], []];
for (let i = 0; i < 9000 && spots[1].length < 95; i++) {
  const k = spots[0].length < 95 ? 0 : 1, p = { x: 30 + R() * 540, y: 20 + R() * 330 };
  const hill = Math.exp(-(Math.hypot(p.x - 180, p.y - 130) ** 2) / 3800) +
    Math.exp(-(Math.hypot(p.x - 430, p.y - 240) ** 2) / 3800);
  if (R() < hill + .012 && spots.flat().every((q) => Math.hypot(q.x - p.x, q.y - p.y) > 11)) spots[k].push(p);
}
const ranks = (list) => {
  const order = [...list].sort((a, b) => a - b);
  return list.map((v) => (order.indexOf(v) + order.lastIndexOf(v)) / 2);
};
const agree = (a, b) => {
  const [p, q] = [ranks(a), ranks(b)], m = (p.length - 1) / 2;
  let up = 0, l = 0, r = 0;
  p.forEach((v, i) => {
    up += (v - m) * (q[i] - m);
    l += (v - m) ** 2;
    r += (q[i] - m) ** 2;
  });
  return up / Math.sqrt(l * r || 1);
};
const grid = (s) => {
  const size = [15, 30, 60, 90][Math.round(s.v * 3)], from = s.moved ? -size / 2 : 0, bins = [];
  for (let y = 20 + from; y < 350; y += size) {
    for (let x = 30 + from; x < 570; x += size) {
      if (x < 29 || y < 19 || x + size > 571 || y + size > 351) continue;
      bins.push({
        x,
        y,
        n: spots.map((l) => l.filter((p) => p.x >= x && p.x < x + size && p.y >= y && p.y < y + size).length),
      });
    }
  }
  return { size, bins, rho: agree(bins.map((b) => b.n[0]), bins.map((b) => b.n[1])) };
};

export const COMET = {
  regions: {
    name: "Eight B cells grouped by marker or by region",
    start: { split: false },
    draw: (s) => {
      const labels = s.split ? ["Dense", "Sparse"] : ["Pooled"];
      const cells = [[3, 1], [1, 3]];
      const lines = labels.map((label, i) => {
        const y = s.split ? 144 + 142 * i : 202;
        return text(26, y + 5, label, "ink") + [0, 1].map((group) => {
          const x = 240 + 214 * group;
          const hits = i === 0 ? cells[0][group] : 0;
          const n = s.split ? cells[i][group] : cells[0][group] + cells[1][group];
          return Array.from(
            { length: n },
            (_, k) => dot(x + (k - (n - 1) / 2) * 37, y, 13, k < hits ? "gold" : "stone"),
          ).join("") + text(x, y + 43, hits + " of " + n, "ink", mid);
        }).join("");
      }).join("");
      return text(240, 72, "Positive", "ink", mid) + text(454, 72, "Negative", "ink", mid) + lines +
        chip("split", 164, 363, 272, s.split ? "Pool the regions" : "Split by region", s.split);
    },
    says: (s) =>
      s.split
        ? "All four cells in the dense region have a neighbor. None in the sparse region do."
        : "Gold means a neighbor within 20 µm. The two groups differ by 50 percentage points.",
    act: (s) => {
      s.split = !s.split;
    },
  },
  rounds: {
    name: "Two staining rounds on top of each other",
    start: {},
    ...pull,
    draw: (s) => {
      const off = (s.v - .5) * 60;
      return field.map((c) => dot(c.x, c.y, (c.r * .46).toFixed(1), "tee", 'opacity=".8"')).join("") +
        field.map((c) => dot(c.x + off, c.y + off * .3, (c.r * .46).toFixed(1), "gold-line", 'stroke-width="3"')).join(
          "",
        ) +
        slider(s.v, "", "");
    },
    says: (s) => {
      const um = Math.abs(s.v - .5) * 30;
      return um < .8 ? "The rounds agree. Every ring sits on its nucleus." : `Off by about ${um.toFixed(0)} µm. ` +
        (um < 5
          ? "Signals begin to fall on the wrong side of a border."
          : "A marker now lands on the neighbor. Drag until the rings fit.");
    },
  },
  background: {
    name: "Subtracting the background once or twice",
    start: { n: 0 },
    draw: (s) =>
      [["blank glass", 30, 0], ["dim cell", 30, 25], ["bright cell", 30, 110]].map(([name, back, own], i) => {
        const x = 90 + i * 160, left = back + own - s.n * 30, y = 320, h = Math.abs(left) * 2;
        return `<path d="M${x - 20} ${y}h140" class="line thick"/>` +
          box(x, left < 0 ? y : y - h, 100, h, left < 0 ? "orange" : own ? "tee" : "stone") +
          text(x + 50, 22, name, "ink", mid) +
          text(x + 50, 46, `measured ${left}`, left < 0 ? "warn small" : "small", mid);
      }).join("") + [0, 1, 2].map((n) =>
        chip("n" + n, 60 + n * 165, 384, 150, ["As exported", "Once", "Twice"][n], s.n === n)
      ).join(""),
    says: (s) =>
      [
        "Even blank glass gives 30. That is background, not stain.",
        "Glass is zero now, and the dim cell keeps its 25.",
        "Below zero. The dim cell looks negative, and it was not. Ask first whether it was already done.",
      ][s.n],
    act: (s, id) => {
      s.n = +id.slice(1);
    },
  },
  states: steps("The life of a job", [
    ["sbatch", "You hand it in", "Slurm answers with a number. Write it down: every later question needs it."],
    ["PENDING", "It waits in line", "Nothing is wrong. squeue --me shows the reason in its last column."],
    [
      "RUNNING",
      "It has its own cores and memory",
      "Now the log grows. You can read along, and you can close your laptop.",
    ],
    [
      "COMPLETED",
      "The script ended without an error",
      "That is not the same as a correct result. Open the output and look.",
    ],
  ]),
  kit: steps("Four notebooks, one after another", [
    [
      "01 Tissue and crop",
      "slide → crop.npz, crop.json",
      "You see the nuclei beside the tissue mask. If they disagree, stop here.",
    ],
    ["02 Segment and review", "crop → cells.csv, cells.geojson", "One line for each cell, and its outline for QuPath."],
    ["03 Neighborhoods", "cells.csv → neighborhood.csv", "How often one kind of cell has the other kind close by."],
    [
      "04 Regional signals",
      "crop → regional-summary.csv",
      "Two stains, compared in squares of tissue. It needs no outlines.",
    ],
  ]),
  radius: {
    name: "Reference cells and their nearest target",
    start: { many: false },
    ...pull,
    draw: (s) => {
      const r = 5 + s.v * 45, targets = rest.slice(0, s.many ? 45 : 9);
      s.r = Math.round(r);
      s.hit = seekers.filter((p) => gap(p, targets) <= r).length;
      return seekers.map((p) =>
        `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${(r * UM).toFixed(1)}" class="${
          gap(p, targets) <= r ? "tee" : "stone"
        }" opacity=".16"/>`
      ).join("") + rest.map((p) => dot(p.x, p.y, 4, "stone", 'opacity=".5"')).join("") +
        targets.map((p) => dot(p.x, p.y, 7, "gold")).join("") + seekers.map((p) => dot(p.x, p.y, 7, "tee")).join("") +
        slider(s.v, "5 µm", "50") + chip("many", 440, 6, 150, s.many ? "Many targets" : "Few targets", s.many);
    },
    says: (s) =>
      `${s.hit} of ${seekers.length} teal cells have a gold one within ${s.r} µm. ` +
      (s.many
        ? "Many more now, although the gold cells still lie at random."
        : s.many
        ? "Drag to a larger distance."
        : "The gold cells lie at random. Add more of them."),
    act: (s) => {
      s.many = !s.many;
    },
  },
  edge: {
    name: "Reference cells near the edge of the picture",
    start: {},
    ...pull,
    draw: (s) => {
      const r = 5 + s.v * 45, inside = (p) => Math.min(p.x - 14, 586 - p.x, p.y - 10, 364 - p.y) / UM >= r;
      s.r = Math.round(r);
      s.ok = seekers.filter(inside).length;
      return box(14, 10, 572, 354, "plain") + rest.map((p) => dot(p.x, p.y, 4, "stone", 'opacity=".5"')).join("") +
        seekers.map((p) =>
          `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${(r * UM).toFixed(1)}" class="${
            inside(p) ? "tee" : "orange"
          }" opacity=".18"/>` +
          dot(p.x, p.y, 7, inside(p) ? "tee" : "orange")
        ).join("") + slider(s.v, "5 µm", "50");
    },
    says: (s) =>
      `At ${s.r} µm, ${s.ok} of ${seekers.length} cells have their whole circle inside. ` +
      (s.ok < seekers.length
        ? "The orange ones may have a neighbor that nobody photographed."
        : "Everything around them was seen."),
  },
  chance: {
    name: "What chance alone would give",
    start: { seen: [], now: null },
    draw: (s) => {
      const targets = s.now || nest, real = hits(nest), bars = Array(near.length + 1).fill(0);
      s.seen.forEach((n) => bars[n]++);
      const top = Math.max(4, ...bars), w = 230 / bars.length;
      return `<g transform="translate(0 70) scale(.56)">` +
        crowd.map((p) => dot(p.x, p.y, 4.5, "stone", 'opacity=".5"')).join("") +
        targets.map((p) => dot(p.x, p.y, 8, "gold")).join("") + near.map((p) => dot(p.x, p.y, 8, "tee")).join("") +
        "</g>" +
        `<path d="M350 300H584" class="line thick"/>` +
        bars.map((n, i) =>
          box(
            (352 + i * w).toFixed(1),
            (300 - n / top * 220).toFixed(1),
            (w - 3).toFixed(1),
            (n / top * 220).toFixed(1),
            "stone",
          )
        ).join("") +
        `<path d="M${(352 + (real + .5) * w).toFixed(1)} 60V300" class="limit"/>` +
        text(352 + (real + .5) * w, 48, "seen", "warn small", mid) +
        text(467, 326, `of ${near.length} teal cells, how many are close`, "small", mid) +
        [["one", "Shuffle once"], ["fifty", "50 times"], ["real", "Real picture"]].map(([id, t], i) =>
          chip(id, 60 + i * 165, 372, 150, t, id === "real" && !s.now)
        ).join("");
    },
    says: (s) => {
      const real = hits(nest), over = s.seen.filter((n) => n >= real).length;
      return !s.seen.length
        ? `${real} of ${near.length} teal cells have a gold one within 30 µm. Is that a lot? Give the name “gold” to other cells and count again.`
        : `Shuffled ${s.seen.length} ${
          s.seen.length === 1 ? "time" : "times"
        }. As many as in the real picture: ${over}. ` +
          (s.seen.length < 40
            ? "Shuffle more."
            : over
            ? "Chance can do it now and then."
            : "Chance does not explain it. A shared place still might.");
    },
    act: (s, id) => {
      if (id === "real") return void (s.now = null);
      for (let i = 0; i < (id === "one" ? 1 : 50); i++) {
        s.now = pickSome();
        s.seen.push(hits(s.now));
      }
    },
  },
  bins: {
    name: "Two signals in squares of tissue",
    start: { moved: false },
    drag: (s, x) => {
      s.v = Math.round(clamp((x - 90) / 420) * 3) / 3;
    },
    nudge: (s, d) => {
      s.v = clamp(Math.round(s.v * 3 + d) / 3);
    },
    draw: (s) => {
      const g = grid(s), most = [0, 1].map((k) => Math.max(...g.bins.map((b) => b.n[k])));
      s.rho = g.rho;
      s.size = g.size;
      return g.bins.map((b) => {
        const [l, r] = b.n.map((n, k) => n / most[k]);
        return `<rect x="${b.x}" y="${b.y}" width="${g.size}" height="${g.size}" class="tee" opacity="${
          (l * .45).toFixed(2)
        }"/>` +
          `<rect x="${b.x}" y="${b.y}" width="${g.size}" height="${g.size}" class="gold" opacity="${
            (r * .45).toFixed(2)
          }"/>` +
          `<rect x="${b.x}" y="${b.y}" width="${g.size}" height="${g.size}" class="line" opacity=".35"/>`;
      }).join("") + spots[0].map((p) => dot(p.x, p.y, 4.5, "tee")).join("") +
        spots[1].map((p) => dot(p.x, p.y, 4.5, "gold")).join("") +
        slider(s.v, "small", "large") + chip("moved", 440, 6, 150, "Move the grid", s.moved);
    },
    says: (s) =>
      `Squares of ${s.size}: agreement ${s.rho.toFixed(2).replace("-", "−")}. ` +
      (s.rho < .3
        ? "No dot carries both colours, and small squares say so."
        : "The same dots. Large squares hold both colours, so the number climbs."),
    act: (s) => {
      s.moved = !s.moved;
    },
  },
};
