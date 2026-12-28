// The pictures of the protocols, 600 by 430. All cells, counts and times here are invented to show an idea.
// Each picture has: name, start (its state), draw(s), says(s), and act(s, id) for things to press or drag(s, x, y) for things to move.
import { clamp } from "../scripts/helpers.js";
let seed = 11;
export const R = () => (seed = seed * 16807 % 2147483647) / 2147483647, N = () => (R() + R() + R() + R() - 2);
export const dot = (x, y, r, c, more = "") =>
  `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" class="${c}" ${more}/>`;
export const box = (x, y, w, h, c, more = "") =>
  `<rect x="${x}" y="${y}" width="${Math.max(0, w)}" height="${Math.max(0, h)}" rx="7" class="${c}" ${more}/>`;
export const text = (x, y, t, c = "ink", more = "") => `<text x="${x}" y="${y}" class="${c}" ${more}>${t}</text>`;
export const press = (id, label, inner, on = false) =>
  `<g data-act="${id}" tabindex="0" role="button" aria-label="${label}" ${
    on ? 'aria-pressed="true"' : ""
  }>${inner}</g>`;
export const mid = 'text-anchor="middle"',
  chip = (id, x, y, w, t, on) =>
    press(id, t, box(x, y, w, 40, on ? "cream" : "plain") + text(x + w / 2, y + 26, t, on ? "dark" : "ink", mid), on);

// A small piece of tissue: rounded cells that do not overlap
export const field = [];
for (let i = 0; i < 6000 && field.length < 44; i++) {
  const p = { x: 60 + R() * 480, y: 50 + R() * 290, r: 25 + R() * 8, a: R() * 6, m: R() };
  if (field.every((q) => Math.hypot(q.x - p.x, q.y - p.y) > (q.r + p.r) * .98)) field.push(p);
}
export const outline = (c, grow = 1, x = c.x, y = c.y) => {
  const p = Array.from({ length: 9 }, (_, i) => {
    const a = i / 9 * 6.283, r = c.r * grow * (1 + Math.sin(a * 2 + c.a) * .1 + Math.cos(a * 3 + c.a * 2) * .06);
    return [x + Math.cos(a) * r, y + Math.sin(a) * r];
  });
  return "M" + p.map((q, i) => {
    const n = p[(i + 1) % 9];
    return `${i ? "" : ((q[0] + p[8][0]) / 2).toFixed(1) + " " + ((q[1] + p[8][1]) / 2).toFixed(1)}Q${
      q[0].toFixed(1)
    } ${q[1].toFixed(1)} ${((q[0] + n[0]) / 2).toFixed(1)} ${((q[1] + n[1]) / 2).toFixed(1)}`;
  }).join("") + "Z";
};
const nuclei = (o = 1) => field.map((c) => dot(c.x, c.y, (c.r * .46).toFixed(1), "tee", `opacity="${o}"`)).join(""),
  edges = (o = 1, w = 3) =>
    field.map((c) => `<path d="${outline(c, .97)}" class="gold-line" stroke-width="${w}" opacity="${o}"/>`).join("");

// Four kinds of cells on a map, for the single-cell pages
const KINDS = [[150, 130, 46], [250, 190, 40], [430, 130, 48], [380, 300, 40]], cells = [];
KINDS.forEach(([x, y, s], k) => {
  for (let i = 0; i < 46; i++) {
    const a = N() * s, b = N() * s;
    cells.push({ x: x + a, y: y + b, k, sub: a + b * .4 > 0 ? 1 : 0, far: b - a * .4 > 0 ? 1 : 0 });
  }
});
const COLORS = ["tee", "gold", "cream", "orange", "tee dim", "gold dim", "cream dim", "orange dim"];
// Detected genes and mitochondrial share, for the quality picture
const quality = [];
for (let i = 0; i < 130; i++) quality.push({ g: 1300 + N() * 750, m: 2.6 + N() * 1.9, t: 0 });
for (let i = 0; i < 26; i++) quality.push({ g: 210 + R() * 380, m: 8 + R() * 11, t: 1 });
for (let i = 0; i < 20; i++) quality.push({ g: 1750 + N() * 330, m: 6.4 + N() * 1, t: 2 });
for (let i = 0; i < 9; i++) quality.push({ g: 2750 + R() * 480, m: 2 + R() * 2, t: 3 });
const qx = (g) => 70 + g / 3400 * 490, qy = (m) => 360 - m / 20 * 310;

const FILES = [["counts.h5ad", "data"], ["run.py", "code"], ["settings.json", "code"], ["umap.png", "results"], [
    "password.txt",
    "private",
  ]],
  PLACES = ["data", "code", "results", "private"];
const LINKS = [
  ["Figure", "The figure is gone. There is nothing to check."],
  ["Table", "Which numbers made this figure? Nobody can say."],
  ["Settings", "The same code with other settings gives other numbers."],
  ["Code", "The numbers exist, but the way to them is lost."],
  ["Input", "Everything can be rerun, on the wrong file."],
];
const MISTAKES = { 6: "merged", 17: "missed", 29: "split" };

export const PICTURES = {
  unit: {
    name: "Animals, slides and cells",
    start: { pick: "" },
    draw: (s) => {
      let o = "";
      for (let a = 0; a < 3; a++) {
        const x = 110 + a * 190;
        o += dot(x, 70, 27, "cream") + dot(x - 19, 46, 11, "cream") + dot(x + 19, 46, 11, "cream") +
          dot(x - 9, 66, 3, "black") + dot(x + 9, 66, 3, "black");
        for (let k = 0; k < 2; k++) {
          const sx = x - 44 + k * 88;
          o += `<path d="M${x} 100L${sx} 146" class="line"/>` + box(sx - 30, 148, 60, 38, "plain");
          for (let i = 0; i < 15; i++) {
            o += dot(sx - 26 + i % 5 * 13, 218 + Math.floor(i / 5) * 13, 4, k ? "gold" : "tee");
          }
        }
      }
      return o +
        [["animals", "3 animals"], ["slides", "6 slides"], ["cells", "90 cells"]].map(([id, t], i) =>
          chip(id, 70 + i * 160, 320, 140, t, s.pick === id)
        ).join("");
    },
    says: (s) => ({
      "": "You compare two treatments. How many samples do you have? Press one.",
      animals: "Yes, if each animal got its treatment on its own. n is 3.",
      slides: "Two slides of one animal share the same animal. They are not independent.",
      cells: "Cells of one animal are alike. Counting them as samples makes a small study look large.",
    }[s.pick]),
    act: (s, id) => {
      s.pick = id;
    },
  },
  files: {
    name: "Put files in folders",
    start: { at: {}, held: 0, wrong: "" },
    draw: (s) =>
      FILES.map(([f], i) =>
        s.at[i] ? "" : press(
          "f" + i,
          f,
          box(40, 34 + i * 62, 210, 46, s.held === i ? "cream" : "plain") +
            text(60, 63 + i * 62, f, s.held === i ? "dark" : "ink"),
          s.held === i,
        )
      ).join("") +
      PLACES.map((p, i) =>
        press(
          "p" + i,
          "Folder " + p,
          `<path d="M330 ${
            50 + i * 88
          }h70l12 -12h70a8 8 0 0 1 8 8v58a8 8 0 0 1 -8 8h-152a8 8 0 0 1 -8 -8v-46a8 8 0 0 1 8 -8z" class="${
            p === "private" ? "shut" : "plain"
          }"/>` + text(346, 78 + i * 88, p + "/") + FILES.map((_, n) =>
            s.at[n] === p ? n : -1
          ).filter((n) => n >= 0).map((n, j) =>
            text(
              346,
              97 + i * 88 + j * 0,
              j ? "" : FILES.filter((_, q) => s.at[q] === p).map((q) => q[0]).join(", "),
              "small",
            )
          ).join(""),
        )
      ).join(""),
    says: (s) =>
      Object.keys(s.at).length === FILES.length
        ? "Everything has a place. Data and private files stay out of Git; code and settings go in."
        : s.wrong || `Where does ${FILES[s.held][0]} belong? Press a folder.`,
    act: (s, id) => {
      const n = +id.slice(1);
      if (id[0] === "f") {
        s.held = n;
        s.wrong = "";
        return;
      }
      if (s.at[s.held]) return;
      const [, home] = FILES[s.held];
      if (PLACES[n] === home) {
        s.at[s.held] = home;
        s.wrong = "";
        const next = FILES.findIndex((_, i) => !s.at[i]);
        if (next >= 0) s.held = next;
      } else {s.wrong = {
          data: "It is something you received. Keep it apart, and never edit it.",
          code: "It decides what happens. Keep it with the code, under Git.",
          results: "It can be made again. It belongs with the results.",
          private: "A password never goes into a project folder that is shared.",
        }[home];}
    },
  },
  environment: {
    name: "The same code on two computers",
    start: { on: false },
    draw: (s) =>
      [0, 1].map((i) => {
        const x = 60 + i * 260, same = s.on || !i, bars = same ? [70, 112, 48, 90] : [86, 74, 66, 104];
        return box(x, 40, 220, 160, "plain") + `<path d="M${x - 16} 214h252" class="line thick"/>` + bars.map((h, n) =>
          box(x + 34 + n * 40, 180 - h, 26, h, same ? "tee" : "orange")
        ).join("") + text(x + 110, 248, i ? "Another computer" : "Your computer", "ink", mid) +
          text(x + 110, 272, `scanpy ${same ? "1.12" : "1.9"}`, "small", mid);
      }).join("") + chip("on", 180, 320, 240, s.on ? "With environment file" : "Without environment file", s.on),
    says: (s) =>
      s.on
        ? "Same versions, same bars. The file did the remembering."
        : "The code is the same. The result is not. Press the button to share the versions too. (Version numbers are an example.)",
    act: (s) => {
      s.on = !s.on;
    },
  },
  small: {
    name: "How much data to try first",
    start: {},
    draw: (s) => {
      const f = Math.max(.01, s.v), h = f * 20, w = 480;
      return text(60, 60, "Data in the first run") + box(60, 78, w, 34, "plain") + box(60, 78, w * f, 34, "cream") +
        dot(60 + w * f, 95, 15, "orange") + text(60, 170, "Time until you see a mistake in the last step") +
        box(60, 188, w, 34, "plain") + box(60, 188, w * f, 34, f < .15 ? "tee" : "orange") +
        text(60, 280, `${Math.round(f * 100)}% of the data`, "big") + text(
          60,
          326,
          h < 1
            ? `about ${Math.max(5, Math.round(h * 60 / 5) * 5)} minutes`
            : `about ${h.toFixed(0)} ${Math.round(h) === 1 ? "hour" : "hours"}`,
          "big soft",
        );
    },
    says: (s) =>
      s.v < .15
        ? "A small run finds most mistakes while you are still at your desk."
        : "Drag to the left. How little data still tests every step?",
    drag: (s, x) => {
      s.v = clamp((x - 60) / 480);
    },
    nudge: (s, d) => {
      s.v = clamp(s.v + d * .04);
    },
  },
  chain: {
    name: "From a figure back to its input",
    start: { off: -1 },
    draw: (s) =>
      LINKS.map(([name], i) => {
        const y = 24 + i * 78, gone = s.off === i;
        return (i
          ? `<path d="M300 ${y - 26}v26" class="line thick" ${s.off >= 0 && i > s.off ? 'opacity=".2"' : ""}/>`
          : "") +
          press(
            "l" + i,
            (gone ? "Bring back " : "Remove ") + name,
            box(180, y, 240, 52, gone ? "empty" : "plain", s.off >= 0 && i > s.off ? 'opacity=".35"' : "") +
              text(300, y + 33, gone ? "missing" : name, gone ? "warn" : "ink", mid),
            gone,
          );
      }).join(""),
    says: (s) => s.off < 0 ? "Every figure hangs from a chain. Press a link to lose it." : LINKS[s.off][1],
    act: (s, id) => {
      const n = +id.slice(1);
      s.off = s.off === n ? -1 : n;
    },
  },
  matrix: {
    name: "A table of cells and genes",
    start: { row: -1, col: -1 },
    draw: (s) => {
      const genes = ["MS4A1", "NKG7", "LST1", "CD3D", "ACTB", "MT-CO1"],
        base = [[6, 0, 0, 0, 9, 3], [0, 7, 0, 2, 8, 2], [0, 0, 8, 0, 9, 3], [0, 0, 0, 5, 7, 2], [5, 0, 0, 0, 8, 2], [
          0,
          0,
          0,
          0,
          1,
          9,
        ]];
      let o = genes.map((g, c) =>
        press(
          "c" + c,
          "Gene " + g,
          `<rect x="${132 + c * 72}" y="18" width="70" height="38" fill="transparent"/>` +
            text(167 + c * 72, 44, g, s.col === c ? "warn small" : "small", mid),
          s.col === c,
        )
      ).join("");
      base.forEach((row, r) => {
        o += press(
          "r" + r,
          "Cell " + (r + 1),
          `<rect x="36" y="${64 + r * 56}" width="92" height="50" fill="transparent"/>` +
            text(52, 96 + r * 56, "cell " + (r + 1), s.row === r ? "warn small" : "small"),
          s.row === r,
        );
        row.forEach((n, c) => {
          const on = (s.row < 0 && s.col < 0) || s.row === r || s.col === c;
          o += box(134 + c * 72, 64 + r * 56, 66, 50, "plain", `opacity="${on ? 1 : .3}"`) +
            (n ? box(134 + c * 72, 64 + r * 56, 66, 50, "tee", `opacity="${(on ? 1 : .25) * n / 10}"`) : "") +
            text(167 + c * 72, 95 + r * 56, n, "ink", mid + ` opacity="${on ? 1 : .35}"`);
        });
      });
      return o;
    },
    says: (s) =>
      s.row === 5
        ? "Few genes, and most counts are mitochondrial. Perhaps a broken cell. Look before you decide."
        : s.row >= 0
        ? "A row is one cell: how many molecules of each gene were counted in it."
        : s.col >= 0
        ? "A column is one gene across all cells. A gene seen in only some cells can tell groups apart."
        : "Press a cell or a gene. The numbers are invented.",
    act: (s, id) => {
      const n = +id.slice(1);
      s.row = id[0] === "r" && s.row !== n ? n : -1;
      s.col = id[0] === "c" && s.col !== n ? n : -1;
    },
  },
  qc: {
    name: "Quality limits",
    start: { g: 200, m: 5 },
    draw: (s) => {
      const x = qx(s.g), y = qy(s.m);
      return `<path d="M70 40V360H566" class="line"/>` + box(x, y, 566 - x, 360 - y, "keep") + quality.map((c) => {
        const ok = c.g >= s.g && c.m < s.m;
        return dot(qx(c.g), qy(c.m), 4.6, ok ? ["tee", "orange", "gold", "cream"][c.t] : "gone");
      }).join("") + `<path d="M${x} 40V360M70 ${y}H566" class="limit"/>` + dot(x, y, 12, "orange") +
        text(566, 392, "genes found in the cell", "small", 'text-anchor="end"') +
        text(70, 26, "mitochondrial share", "small");
    },
    says: (s) => {
      const kept = quality.filter((c) => c.g >= s.g && c.m < s.m),
        lost = quality.filter((c) => c.t === 2).length - kept.filter((c) => c.t === 2).length,
        bad = kept.filter((c) => c.t === 1).length;
      return `Kept ${kept.length} of ${quality.length}, with at least ${Math.round(s.g / 10) * 10} genes and under ${
        s.m.toFixed(1)
      }%. ` + (bad > 6
        ? "Many weak cells came in."
        : lost > 12
        ? "The gold group is gone. Those cells were busy, not broken."
        : lost < 4
        ? "The gold group stayed."
        : "Part of the gold group is lost.");
    },
    drag: (s, x, y) => {
      s.g = clamp((x - 70) / 490 * 3400, 0, 3000);
      s.m = clamp((360 - y) / 310 * 20, .5, 20);
    },
    nudge: (s, a, b) => {
      s.g = clamp(s.g + a * 60, 0, 3000);
      s.m = clamp(s.m - b * .5, .5, 20);
    },
  },
  depth: {
    name: "Two cells, counted unequally deeply",
    start: { on: false },
    draw: (s) => {
      const names = ["CD3D", "ACTB", "B2M", "MS4A1"], cells = [[4, 30, 26, 0], [12, 90, 78, 0]];
      return cells.map((row, k) => {
        const total = row.reduce((a, b) => a + b), x = 40 + k * 280;
        return text(x + 120, 40, k ? "Cell 2" : "Cell 1", "ink", mid) +
          text(x + 120, 64, s.on ? "of 10,000" : `${total} molecules`, "small", mid) +
          `<path d="M${x} 300H${x + 240}" class="line"/>` +
          row.map((n, i) => {
            const v = s.on ? n / total * 10000 : n, h = v / (s.on ? 5000 : 90) * 200;
            return box(x + 8 + i * 60, 300 - h, 44, h, k ? "gold" : "tee") +
              text(x + 30 + i * 60, 324, names[i], "small", mid) +
              text(x + 30 + i * 60, 292 - h, Math.round(v), "small", mid);
          }).join("");
      }).join("") + chip("on", 190, 356, 220, s.on ? "Normalized" : "Raw counts", s.on);
    },
    says: (s) =>
      s.on
        ? "The same cell type, and now it looks like it. Only the depth was different."
        : "Cell 2 has three times as much of everything. Is it another kind of cell? Press the button.",
    act: (s) => {
      s.on = !s.on;
    },
  },
  groups: {
    name: "How finely to divide the map",
    start: {},
    draw: (s) => {
      const n = s.v < .25 ? 2 : s.v < .62 ? 4 : 8;
      return cells.map((c) => dot(c.x, c.y, 5.4, COLORS[n === 2 ? (c.k < 2 ? 0 : 2) : n === 4 ? c.k : c.k + c.sub * 4]))
        .join("") +
        `<path d="M90 392H510" class="line thick"/>` + dot(90 + s.v * 420, 392, 14, "orange") +
        text(60, 370, "coarse", "small") + text(540, 370, "fine", "small", 'text-anchor="end"');
    },
    says: (s) =>
      s.v < .25
        ? "Two groups. Different cells are hiding together."
        : s.v < .62
        ? "Four groups that match the four islands."
        : "Eight groups, but the islands did not change. More groups are not more discoveries.",
    drag: (s, x) => {
      s.v = clamp((x - 90) / 420);
    },
    nudge: (s, d) => {
      s.v = clamp(s.v + d * .05);
    },
  },
  markers: {
    name: "Colour the map by one gene",
    start: { gene: 0 },
    draw: (s) =>
      cells.map((c, i) => {
        const own = [0, 2, 3][s.gene] === c.k, n = own ? .55 + (i * 7 % 10) / 22 : (i * 13 % 17 === 0 ? .35 : 0);
        return dot(c.x, c.y, 5.4, "stone", 'opacity=".45"') +
          (n ? dot(c.x, c.y, 5.4, "orange", `opacity="${n.toFixed(2)}"`) : "");
      }).join("") + ["MS4A1", "NKG7", "LST1"].map((g, i) =>
        chip("g" + i, 80 + i * 150, 368, 136, g, s.gene === i)
      ).join(""),
    says: (s) =>
      [
        "MS4A1 makes CD20. It points to B cells.",
        "NKG7 is seen in NK cells and in killer T cells. One gene is not enough to tell them apart.",
        "LST1 is common in monocytes. Check a second gene before you write the name.",
      ][s.gene],
    act: (s, id) => {
      s.gene = +id.slice(1);
    },
  },
  route: {
    name: "From your computer to QuPath",
    start: { at: 0 },
    draw: (s) =>
      [["Your browser", "You only see the screen"], ["Open OnDemand", "You ask for a desktop"], [
        "HPC Desktop",
        "A computer on Cheaha is yours",
      ], ["QuPath", "It opens beside the data"]].map(([a, b], i) =>
        (i ? `<path d="M300 ${i * 98 - 12}v26" class="line thick"/>` : "") +
        press(
          "n" + i,
          a,
          box(120, 16 + i * 98, 360, 70, s.at === i ? "cream" : "plain") +
            text(300, 47 + i * 98, a, s.at === i ? "dark" : "ink", mid) +
            text(300, 70 + i * 98, b, s.at === i ? "dark small" : "small", mid),
          s.at === i,
        )
      ).join(""),
    says: (s) =>
      [
        "Your own computer stays light. No image is copied to it.",
        "You choose hours, cores and memory. When the time ends, the desktop closes.",
        "It runs on a compute node, not on the login node.",
        "The slide stays where it is. Only the picture of the window travels to you.",
      ][s.at],
    act: (s, id) => {
      s.at = +id.slice(1);
    },
  },
  display: {
    name: "Brightness on the screen and the measured value",
    start: {},
    draw: (s) => {
      const gain = .25 + s.v * 2.6, c = field[9];
      return `<g>${
        field.map((q) =>
          `<path d="${outline(q, .95)}" class="orange" opacity="${clamp((.08 + q.m * .5) * gain).toFixed(2)}"/>`
        ).join("")
      }</g><path d="${outline(c, 1.12)}" class="cream-line" stroke-width="3"/>` +
        `<path d="M90 392H510" class="line thick"/>` + dot(90 + s.v * 420, 392, 14, "orange") +
        box(400, 6, 190, 40, "cream") + text(495, 32, `measured: ${Math.round(400 + c.m * 2600)}`, "dark", mid);
    },
    says: (s) =>
      s.v < .3
        ? "Dark screen, same number. The stain did not go away."
        : s.v > .7
        ? "Bright screen, same number. The stain did not grow."
        : "Drag the brightness. Watch the number of the outlined cell.",
    drag: (s, x) => {
      s.v = clamp((x - 90) / 420);
    },
    nudge: (s, d) => {
      s.v = clamp(s.v + d * .05);
    },
  },
  channels: {
    name: "Stains that Cellpose can use",
    start: { on: { nucleus: true } },
    draw: (s) =>
      (s.on.marker
        ? field.map((c) => c.m > .62 ? `<path d="${outline(c, .9)}" class="orange" opacity=".55"/>` : "").join("")
        : "") +
      (s.on.nucleus ? nuclei() : "") + (s.on.boundary ? edges() : "") +
      [["nucleus", "Nucleus"], ["boundary", "Boundary"], ["marker", "Marker"]].map(([id, t], i) =>
        chip(id, 80 + i * 150, 372, 136, t, !!s.on[id])
      ).join(""),
    says: (s) => {
      const { nucleus: n, boundary: b, marker: m } = s.on;
      return m
        ? "Only some cells carry the marker. If it helps to draw the cells, it also decides who gets measured. Leave it out here."
        : n && b
        ? "Nucleus says where a cell is. Boundary says where it ends. A good pair."
        : n
        ? "You see where cells are, not where they end. Add the boundary."
        : b
        ? "Edges without centers. Add the nucleus."
        : "Nothing to see. Choose the stains.";
    },
    act: (s, id) => {
      s.on[id] = !s.on[id];
    },
  },
  masks: {
    name: "Find three wrong masks",
    start: { found: [], miss: 0 },
    draw: (s) => {
      const line = (i, d, id = i) => {
        const on = s.found.includes(id);
        return press(
          "m" + id,
          on ? "Mistake found" : "Cell mask " + (i + 1),
          `<path d="${d}" class="${on ? "found" : "mask"}" stroke-width="3.5"/>`,
        );
      };
      const near =
        field.map((c, i) => [i, Math.hypot(c.x - field[6].x, c.y - field[6].y)]).filter(([i]) =>
          i !== 6 && !MISTAKES[i]
        ).sort((a, b) => a[1] - b[1])[0][0];
      const a = field[6],
        b = field[near],
        t = Math.atan2(b.y - a.y, b.x - a.x),
        side = (c, q) => [c.x + Math.cos(q) * c.r, c.y + Math.sin(q) * c.r].map((v) => v.toFixed(1)).join(" ");
      const merged = `M${side(a, t + 1.57)}A${a.r} ${a.r} 0 0 1 ${side(a, t - 1.57)}L${
        side(b, t - 1.57)
      }A${b.r} ${b.r} 0 0 1 ${side(b, t + 1.57)}Z`;
      return nuclei(.9) + edges(.35, 2) +
        field.map((c, i) =>
          i === near ? "" : i === 6 ? line(i, merged) : MISTAKES[i] === "missed"
            ? press(
              "m" + i,
              s.found.includes(i) ? "Mistake found" : "Cell without a mask",
              `<path d="${outline(c, 1)}" class="${s.found.includes(i) ? "found" : "ghost"}" stroke-width="3.5"/>`,
            )
            : MISTAKES[i] === "split"
            ? line(i, outline(c, 1) + `M${c.x} ${c.y - c.r}L${c.x + 3} ${c.y + c.r}`)
            : line(i, outline(c, 1))
        ).join("") + text(300, 400, `${s.found.length} of 3 found`, "ink", mid);
    },
    says: (s) =>
      s.found.length === 3
        ? "All three. In a real slide, look in dense, sparse, dim and bright places."
        : s.last || "Three masks are wrong: one covers two nuclei, one cell has none, one is cut in two. Press them.",
    act: (s, id) => {
      const n = +id.slice(1), kind = MISTAKES[n];
      if (!kind) {
        s.last = "This one looks fine: one nucleus, one outline.";
        return;
      }
      if (!s.found.includes(n)) s.found.push(n);
      s.last = {
        merged: "Merged. Two nuclei in one mask: their signals are mixed.",
        missed: "Missed. A nucleus without a mask is never measured.",
        split: "Split. One cell would be counted twice.",
      }[kind];
    },
  },
  tiles: {
    name: "Patches that overlap",
    start: {},
    draw: (s) => {
      const o = s.v * 60;
      let cut = 0;
      const body = field.map((c) => {
        const bad = [220, 380].some((x) => Math.abs(c.x - x) < c.r) && o < c.r * 1.9;
        cut += bad;
        return `<path d="${outline(c, .95)}" class="${bad ? "orange" : "tee"}" opacity=".85"/>`;
      }).join("");
      s.cut = cut;
      return body +
        [220, 380].map((x) => box(x - o / 2, 30, o, 330, "shared") + `<path d="M${x} 30V360" class="limit"/>`).join(
          "",
        ) + `<path d="M90 396H510" class="line thick"/>` + dot(90 + s.v * 420, 396, 14, "orange");
    },
    says: (s) =>
      s.cut
        ? `${s.cut} cells on a seam are cut. Drag to give the patches more shared pixels.`
        : "Now each cell is whole in at least one patch. The workflow must still decide which copy to keep.",
    drag: (s, x) => {
      s.v = clamp((x - 90) / 420);
    },
    nudge: (s, d) => {
      s.v = clamp(s.v + d * .05);
    },
  },
  crop: {
    name: "Choose a piece of the slide",
    start: { x: 2600, y: 700, w: 1024 },
    draw: (s) => {
      const z = .1, c = PICTURES.crop.cover(s);
      return box(20, 20, 560, 330, "plain") +
        `<path d="M90 190C70 90 190 50 290 70S470 60 500 150 480 320 370 310 300 280 220 316 104 290 90 190Z" class="tee" opacity=".55"/><ellipse cx="330" cy="190" rx="34" ry="22" class="hole"/>` +
        `<rect x="${20 + s.x * z}" y="${20 + s.y * z}" width="${s.w * z}" height="${s.w * z}" class="crop"/>` +
        text(30, 390, `"roi_xywh_px": [${Math.round(s.x)}, ${Math.round(s.y)}, ${s.w}, ${s.w}]`, "code") +
        chip("size", 440, 364, 130, s.w + " px", false).replace('aria-label="', 'aria-label="Change size, now ') +
        `<desc>${c}</desc>`;
    },
    cover: (s) => {
      let n = 0;
      for (let i = 0; i < 14; i++) {
        for (let j = 0; j < 14; j++) {
          const x = 20 + (s.x + (i + .5) / 14 * s.w) * .1, y = 20 + (s.y + (j + .5) / 14 * s.w) * .1;
          if (
            ((x - 295) / 205) ** 2 + ((y - 192) / 124) ** 2 < 1 && ((x - 330) / 34) ** 2 + ((y - 190) / 22) ** 2 > 1
          ) n++;
        }
      }
      return n / 196;
    },
    says: (s) => {
      const c = PICTURES.crop.cover(s);
      return `About ${Math.round(c * 100)}% tissue. ` +
        (c > .9
          ? "A good first piece."
          : c > .5
          ? "Part of it is empty. The tissue mask has to leave that out."
          : "Mostly glass. Drag the frame onto the tissue.");
    },
    act: (s) => {
      s.w = { 512: 1024, 1024: 1536, 1536: 512 }[s.w];
      s.x = Math.min(s.x, 5600 - s.w);
      s.y = Math.min(s.y, 3300 - s.w);
    },
    drag: (s, x, y) => {
      s.x = clamp((x - 20) * 10 - s.w / 2, 0, 5600 - s.w);
      s.y = clamp((y - 20) * 10 - s.w / 2, 0, 3300 - s.w);
    },
    nudge: (s, a, b) => {
      s.x = clamp(s.x + a * 100, 0, 5600 - s.w);
      s.y = clamp(s.y + b * 100, 0, 3300 - s.w);
    },
  },
  memory: {
    name: "How much memory to ask for",
    start: {},
    draw: (s) => {
      const ask = Math.round(2 + s.v * 62),
        need = 11,
        ok = ask >= need,
        wait = clamp(ask / 64),
        h = (g) => g / 64 * 280;
      return box(70, 40, 150, 290, "plain") + box(70, 330 - h(ask), 150, h(ask), ok ? "tee" : "orange") +
        `<path d="M56 ${330 - h(need)}H234" class="limit"/>` + text(244, 336 - h(need), "the job uses 11 GB", "small") +
        text(145, 362, `ask: ${ask} GB`, "ink", mid) + text(400, 80, "Place in the queue", "small") +
        Array.from(
          { length: 8 },
          (_, i) =>
            box(400 + i % 4 * 42, 96 + Math.floor(i / 4) * 42, 34, 34, i === Math.round(wait * 7) ? "cream" : "plain"),
        )
          .join("") +
        text(400, 226, ok ? "COMPLETED" : "OUT OF MEMORY", ok ? "big state" : "big state warn") +
        `<path d="M90 398H510" class="line thick"/>` + dot(90 + s.v * 420, 398, 14, "orange");
    },
    says: (s) => {
      const ask = Math.round(2 + s.v * 62);
      return ask < 11
        ? "Too little. Slurm stops the job, and the work is lost."
        : ask < 22
        ? "Enough, with some room. Check the real use with sacct and adjust."
        : "It works, but a large request often waits longer, and others cannot use what you leave empty.";
    },
    drag: (s, x) => {
      s.v = clamp((x - 90) / 420);
    },
    nudge: (s, d) => {
      s.v = clamp(s.v + d * .03);
    },
  },
};
