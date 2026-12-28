// The lung after influenza: a simplified drawing of a published iBALT section.
//   Clusters of B cells beside an airway, T cells between and around them, air sacs beyond. Placed by hand after the figure, nothing is simulated. */
import { mix, PI } from "../helpers.js";
import { AIRY, DEEP, LONG } from "./world.js";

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

export { AIR, air, BW, BX, cells, CLUSTERS, fdcs, net, rims };
