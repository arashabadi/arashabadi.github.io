import { T, V, rng, clamp, mix, smooth, runner, between, elbow } from './kit.js';
import { Vox, Cubes, material, wob, GLYPH } from './voxel.js';

/* One voxel is one unit. Floors are 72 wide, 36 deep, 28 tall; the lift runs along their right side. */
export const FH = 28, Y = (i) => i === 8 ? -2 : (7 - i) * FH + 18; // 0 is the roof, 8 the ground
export const LIFT = 44, C = { paper: '#f4f2ec', wall: '#e9e7e0', tile: '#dddad1', stone: '#aeb4b5', ink: '#20262b', hot: '#e84a00', blue: '#2b59d9', sky: '#8fb0ff', brick: '#a8361a', sand: '#dfb873', wood: '#a26a3a', green: '#4a8a55', pine: '#2a5a41', dirt: '#8a6243' };
const ease = (x) => smooth(clamp(x)), TAU = Math.PI * 2;

const shell = (win) => {
  const v = new Vox();
  for (let x = -36; x < 36; x++) for (let z = -18; z < 18; z++) { const e = z === 17 || x === 35; v.set(x, 0, z, e ? C.ink : C.wall); v.set(x, 1, z, e ? C.ink : z > 6 ? ((Math.floor((x + 36) / 6) + Math.floor(z / 6)) % 2 ? C.paper : C.tile) : C.paper); }
  v.box(-36, 2, -18, 72, FH - 2, 1, C.paper); v.box(-36, 2, -18, 1, FH - 2, 20, C.paper);
  v.box(-36, 2, 15, 2, FH - 2, 2, C.paper); v.box(-35, FH - 1, -6, 70, 1, 2, '#fff1c4');
  if (win) { const [x, y, w, h] = win; v.box(x - 1, y - 1, -18, w + 2, h + 2, 2, C.ink); v.box(x, y, -18, w, h, 2, null); v.box(x + (w >> 1), y, -18, 1, h, 1, C.ink); }
  return v;
};
const crate = (v, x, z, w, h, c = C.wood) => v.box(x, 2, z, w, h, w, (i, j, k) => (i === x || i === x + w - 1) && (k === z || k === z + w - 1) || j === 2 || j === h + 1 ? c : '#c08a55');
const tree = (v, x, y, z, h = 7) => { v.box(x, y, z, 1, 3, 1, C.wood); for (let j = 0; j < h; j++) { const r = Math.ceil((h - j) / 2.4); v.box(x - r, y + 2 + j, z - r, 2 * r + 1, 1, 2 * r + 1, (i, _, k) => Math.abs(i - x) + Math.abs(k - z) > r * 1.6 ? null : j % 2 ? C.green : C.pine); } };
export const Yshape = [[2, 0], [2, 1], [2, 2], [1, 3], [0, 4], [3, 3], [4, 4]]; // seven blocks: stem, then arms
export const antibody = (mat, k = 1) => { const v = new Vox(); Yshape.forEach(([x, y]) => v.box(x * k, y * k, 0, k, k, k, C.blue)); const g = new T.Group(), m = v.mesh(mat); m.position.set(-2.5 * k, -2.5 * k, -k / 2); g.add(m); return g; };
const bar = (g, w, d, c) => { const o = new T.Mesh(new T.BoxGeometry(w, 1, d), new T.MeshLambertMaterial({ color: c })); o.castShadow = o.receiveShadow = true; g.add(o); return o; };

/* Each floor returns { vox, spot: where the block waits, tick(t, dt, lit, since) }. */
const floors = {
  1(g, prop, R) { // airway, follicle, memory B cells
    const v = shell([-4, 14, 12, 9]);
    for (let z = -16; z < -5; z++) for (let i = -13; i <= 13; i++) for (let j = -13; j <= 13; j++) { const r = Math.hypot(i, j), w = 10.6 + 1.3 * Math.sin(6 * Math.atan2(j, i) + z * 0.25); if (r < 12.4 && r > w - 3) v.set(-20 + i, 15 + j, z, r > 11 ? C.wood : r < w - 2 ? '#f3dfb4' : C.sand); }
    v.box(-28, 2, -15, 17, 2, 9, C.stone); crate(v, -3, 9, 6, 4); crate(v, -9, 10, 4, 2);
    const P = []; for (let x = -9; x <= 9; x += 2) for (let y = -9; y <= 9; y += 2) for (let z = -7; z <= 1; z += 2) { const r = Math.hypot(x, y, z * 1.15) + R() * 1.6; if (r < 10) P.push([18 + x, 14 + y, -3 + z, r, R()]); }
    P.sort((a, b) => a[3] - b[3]); const cells = new Cubes(P.length, g), ys = [0, 1, 2, 3, 4, 5].map(() => { const a = antibody(prop, 1); a.scale.setScalar(0.62); g.add(a); return a; });
    return { vox: v, spot: [0, 7], tick(t, dt, L, e) {
      const grown = mix(0.3, 1, ease(e / 3)) * P.length;
      P.forEach(([x, y, z, r, s], i) => cells.put(i, x, y, z, clamp(grown - i) * (1.72 + 0.16 * Math.sin(t * 2 + s * 9)), r < 3.6 ? C.sky : r < 7.6 ? (s > 0.94 ? C.hot : C.blue) : s > 0.5 ? C.paper : C.sand, L)); cells.done();
      ys.forEach((a, i) => { const u = (t * 0.09 + i / 6) % 1, w = i * 1.7 + u * 2.4; a.visible = e > 1.5; a.position.set(18 - 40 * u * (0.7 + 0.05 * i), 14 + 8 * Math.sin(w), 3 + 2 * Math.cos(w)); a.rotation.set(0.4 * Math.sin(w * 2), t + i, w); a.scale.setScalar(0.62 * Math.sin(Math.PI * u)); });
    } };
  },
  2(g, prop, R) { // tumour, the guards in front of it, and T cells
    const v = shell([20, 13, 10, 10]);
    for (let x = -34; x < 34; x++) { const y = 23 + Math.round(1.6 * Math.sin(x * 0.16)); for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) v.set(x, y + a, -15 + b, C.brick); } // vessel
    for (let y = 9; y < 24; y++) v.box(-6 + Math.round(Math.sin(y * 0.5)), y, -14, 2, 1, 2, C.brick);
    v.box(-26, 2, -14, 42, 1, 19, C.stone); crate(v, 21, 9, 5, 3); crate(v, -21, 9, 6, 3);
    const P = [], H = (x, z) => 17 * Math.sqrt(Math.max(0, 1 - (x * x) / 330 - (z * z) / 76)) * (0.82 + 0.2 * wob(x * 1.6, z * 2.1));
    for (let x = -18; x <= 18; x += 2) for (let z = -9; z <= 9; z += 2) { const h = H(x, z); for (let y = 0; y < h; y += 2) if (y + 2 >= h || Math.min(H(x + 2, z), H(x - 2, z), H(x, z + 2), H(x, z - 2)) <= y + 1 || R() > 0.9) P.push({ p: [-5 + x, 4 + y, -5 + z], s: 1.98, back: 0, k: R() }); }
    const mass = new Cubes(P.length, g), T8 = Array.from({ length: 12 }, () => ({ p: V(R() * 50 - 25, 20, -8), to: null })), kill = new Cubes(36, g);
    const guards = [-18, -4, 10].map((x) => { const w = new Vox(); w.box(-2, 0, -1, 2, 3, 2, C.ink).box(1, 0, -1, 2, 3, 2, C.ink).box(-2, 3, -2, 5, 5, 3, C.stone).box(-2, 8, -2, 5, 4, 4, C.sand).box(-1, 10, 1, 3, 1, 1, C.ink).box(-4, 2, 2, 8, 8, 1, (i, j) => i === -4 || i === 3 || j === 2 || j === 9 ? C.ink : C.paper); const m = w.mesh(prop); m.position.set(x, 3, 6); g.add(m); return m; });
    return { vox: v, spot: [-18, 6], tick(t, dt, L, e) {
      P.forEach((c, i) => { if (c.back > 0 && (c.back -= dt) <= 0) c.back = 0; const want = c.back > 0 ? 0 : 1.98 + 0.12 * Math.sin(t * 1.6 + c.p[0] * 0.3 + c.p[1] * 0.4); c.s = mix(c.s, want, 1 - Math.exp(-dt * (want ? 2 : 9))); mass.put(i, ...c.p, c.s, c.k > 0.82 ? C.hot : c.k > 0.35 ? C.brick : '#8a2712', L); }); mass.done();
      T8.forEach((c, i) => {
        if (L > 0.5) { if (!c.to || c.to.back > 0) { c.to = P[Math.floor(Math.random() * P.length)]; } vv.set(...c.to.p).add(V(0, 1, 1.5)); c.p.lerp(vv, 1 - Math.exp(-dt * (1.4 + i * 0.08))); if (c.p.distanceTo(vv) < 1.6 && Math.random() < dt * 5) { P.forEach((q) => { if (Math.hypot(q.p[0] - c.to.p[0], q.p[1] - c.to.p[1], q.p[2] - c.to.p[2]) < 2.6) q.back = 4 + 9 * Math.random(); }); c.to = null; } }
        else c.p.lerp(vv.set(-28 + i * 5, 21 + Math.sin(t + i), -9), 0.03);
        kill.put(i * 3, c.p.x, c.p.y, c.p.z, 2.7, C.blue, L); kill.put(i * 3 + 1, c.p.x - 0.7, c.p.y + 0.3, c.p.z + 1.3, [0.6, 1, 0.3], C.paper, L); kill.put(i * 3 + 2, c.p.x + 0.7, c.p.y + 0.3, c.p.z + 1.3, [0.6, 1, 0.3], C.paper, L); }); kill.done();
      const o = ease(e / 1.6); guards.forEach((m, i) => { m.rotation.x = -o * 1.45; m.position.y = 3 + Math.abs(Math.sin(t * 1.4 + i)) * 0.4 * (1 - o); });
    } };
  },
  3(g, prop, R) { // a block of tissue that opens into slices, and a microscope
    const v = shell([-30, 13, 12, 10]);
    v.box(-31, 2, -12, 16, 2, 13, C.ink).box(-19, 4, -10, 3, 14, 6, C.ink).box(-28, 15, -9, 10, 3, 4, C.ink).box(-28, 11, -9, 4, 9, 4, C.paper).box(-27, 9, -8, 2, 2, 2, C.hot).box(-27, 20, -8, 2, 3, 2, C.ink).box(-30, 6, -11, 11, 1, 8, C.stone).box(-28, 7, -8, 6, 1, 3, C.sky);
    v.box(-7, 2, -16, 34, 2, 19, C.ink); crate(v, -8, 9, 5, 3); crate(v, -2, 10, 4, 6);
    const W = 26, D = 14, S = 5, cells = new Cubes(W * D * S, g), kind = [];
    for (let s = 0; s < S; s++) for (let x = 0; x < W; x++) for (let z = 0; z < D; z++) { const f = Math.hypot(x - 7 - s * 0.5, (z - 6) * 1.15), u = Math.hypot(x - 19 + s * 0.8, z - 8), r = R(), edge = (z < 1 || x < 1 || x > 24) && r > 0.6; kind.push(edge ? null : f < 2 ? C.sky : f < 4.4 ? C.blue : u < 3.4 + 0.5 * wob(x, z + s) ? (r > 0.85 ? C.blue : C.hot) : u < 4.6 ? C.brick : r > 0.93 ? C.ink : r > 0.62 ? C.sand : C.paper); }
    const scan = new T.Mesh(new T.BoxGeometry(32, 0.25, 19), new T.MeshBasicMaterial({ color: C.hot, transparent: true, opacity: 0.28, depthWrite: false })); g.add(scan);
    return { vox: v, spot: [0, 9], tick(t, dt, L, e) {
      const o = ease(e / 2.2), gap = mix(1.02, 4.1, o); let i = 0; const sy = 5 + (2 + 2 * Math.sin(t * 0.9)) * gap; scan.position.set(10, sy, -6.5);
      for (let s = 0; s < S; s++) for (let x = 0; x < W; x++) for (let z = 0; z < D; z++, i++) { const c = kind[i], y = 4.6 + s * gap, h = 1 - clamp(Math.abs(y - sy) / 1.2); cells.put(i, -3 + x * 1.04, y + 0.16 * o * Math.sin(t * 1.5 + x * 0.4 + s), -13 + z * 1.04, c ? 1 + 0.3 * h * o : 0, c || C.paper, L); } cells.done();
    } };
  },
  4(g, prop, R) { // servers, and a wall of noise that sorts itself
    const v = shell();
    for (let k = 0; k < 3; k++) { v.box(-34 + k * 8, 2, -16, 7, 22, 10, C.ink); for (let j = 0; j < 6; j++) v.box(-33 + k * 8, 4 + j * 3, -7, 5, 2, 1, '#3a434a'); }
    v.box(-6, 3, -17, 40, 23, 1, C.ink); crate(v, -11, 9, 4, 6); crate(v, -7, 9, 4, 3); crate(v, 26, 10, 4, 3);
    const W = 25, H = 14, led = new Cubes(54, g), map = new Cubes(W * H, g), px = shuffle(W, R), py = shuffle(H, R), val = [];
    for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) { const a = Math.floor(x / W * 4), b = Math.floor(y / H * 4); val.push(clamp((a === b ? 0.82 : Math.abs(a - b) === 1 ? 0.3 : 0.1) + (R() - 0.5) * 0.3)); }
    return { vox: v, spot: [-9, 9], tick(t, dt, L, e) {
      const a = ease(e / 1.8), b = ease((e - 1.2) / 1.8); let i = 0;
      for (let x = 0; x < W; x++) for (let y = 0; y < H; y++, i++) { const f = L < 0.5 ? clamp(val[i] + 0.35 * Math.sin(t * 7 + i * 2.4)) : val[i], d = 0.6 + f * 2.6 + 1.6 * Math.sin(Math.PI * (x % 2 ? a : b)) ; map.put(i, -4.4 + mix(px[x], x, a) * 1.55, 4.2 + mix(py[y], y, b) * 1.55, -16 + d / 2, [1.4, 1.4, d], f > 0.62 ? C.hot : f > 0.42 ? C.sand : f > 0.22 ? C.stone : C.paper, L); } map.done();
      for (let k = 0; k < 54; k++) { const r = Math.floor(k / 18), j = Math.floor(k % 18 / 3), n = k % 3, w = Math.sin(t * (3 + (k * 7 % 5)) + k * 1.9) > 0.1; led.put(k, -32 + r * 8 + n * 1.5, 5 + j * 3, -5.8, [0.9, 0.7, 0.5], w ? (k % 5 ? C.sky : C.hot) : C.ink, L); } led.done();
    } };
  },
  5(g, prop, R) { // liquid handling arm and a printer
    const v = shell([-9, 12, 14, 11]);
    v.box(-33, 2, -14, 24, 4, 16, C.stone).box(-31, 6, -11, 20, 2, 11, C.paper).box(-5, 2, -10, 7, 5, 7, C.ink); // bench, plate, arm base
    v.box(9, 2, -15, 24, 2, 18, C.ink); for (const [x, z] of [[9, -15], [31, -15], [9, 1], [31, 1]]) v.box(x, 4, z, 2, 20, 2, C.ink); v.box(9, 24, -15, 24, 2, 2, C.ink).box(9, 24, 1, 24, 2, 2, C.ink).box(12, 4, -12, 18, 1, 12, C.stone);
    crate(v, 9, 9, 4, 3); crate(v, 4, 9, 5, 5); crate(v, -24, 10, 4, 3);
    const wells = new Cubes(40, g), out = [], parts = new Cubes(7 * 27 + 3, g), a1 = bar(g, 3.4, 3.4, C.paper), a2 = bar(g, 2.4, 2.4, C.hot), tip = V(-20, 14, -6), joint = new Cubes(3, g);
    for (const [x, y] of Yshape) for (let q = 0; q < 27; q++) out.push([21 + (x - 2) * 3 + (q % 3 - 1), 5.6 + y * 3 + Math.floor(q / 9), -6 + (Math.floor(q / 3) % 3 - 1)]); out.sort((p, q) => p[1] - q[1] || p[0] - q[0] || p[2] - q[2]);
    return { vox: v, spot: [6, 8], tick(t, dt, L, e) {
      const on = L > 0.5, w = t * 1.1, n = Math.floor(w) % 40, h = Math.sin(Math.PI * (w % 1)), wx = -29.5 + (n % 8) * 2.4, wz = -9.6 + Math.floor(n / 8) * 2;
      vv.set(...(on ? [wx, 9.4 + 5 * h, wz] : [-10, 12, 2])); tip.lerp(vv, 1 - Math.exp(-dt * 9)); const root = V(-1.5, 8, -6.5), end = tip.clone().add(V(0, 3, 0)), el = elbow(root, end, 16, 17, V(0, 1, 0.1)); between(a1, root, el); between(a2, el, end);
      joint.put(0, el.x, el.y, el.z, 4.4, C.ink, 1); joint.put(1, end.x, end.y, end.z, 3, C.ink, 1); joint.put(2, end.x, end.y - 2.6, end.z, [0.9, 3, 0.9], C.hot, 1); joint.done(); a1.material.color.set(on ? C.paper : '#d5d8d8'); a2.material.color.set(on ? C.hot : '#c3c8c8');
      for (let k = 0; k < 40; k++) wells.put(k, -29.5 + (k % 8) * 2.4, 8.1, -9.6 + Math.floor(k / 8) * 2, [1.5, 0.5, 1.4], on && k <= n ? (k * 7 % 5 < 2 ? C.hot : C.blue) : C.ink, L); wells.done();
      const u = on ? Math.min(out.length, Math.max(0, (e % 16) * 19)) : 0, q = out[Math.min(out.length - 1, Math.floor(u))]; out.forEach((p, k) => parts.put(k, ...p, k < u ? 1 : 0, C.blue, L)); const z = u >= out.length ? 21 : q[1] + 1.2, hx = u >= out.length ? 21 : q[0], hz = q[2], m = out.length;
      parts.put(m, hx, z + 1, hz, [0.8, 2, 0.8], C.hot, 1); parts.put(m + 1, hx, z + 3.4, hz, [4, 3, 4], C.paper, 1); parts.put(m + 2, 21, z + 3.4, hz, [20, 1, 1], C.stone, 1); parts.done();
    } };
  },
  6(g, prop, R) { // land that scrolls under a runner, and a pickleball court
    const v = shell(); v.box(-36, 2, -18, 72, 26, 1, '#dbe6ea');
    v.box(-35, 2, -4, 52, 1, 9, (x, y, z) => z === -4 || z === 4 ? C.paper : C.hot); v.box(19, 2, -16, 16, 1, 21, (x, y, z) => x === 19 || x === 34 || z === -16 || z === 4 || Math.abs(z + 6) === 5 || (x === 26 && Math.abs(z + 6) > 5) ? C.paper : C.blue).box(19, 3, -6, 16, 3, 1, (x, y) => y === 5 ? C.paper : C.ink);
    crate(v, 9, 9, 5, 3); crate(v, -14, 9, 4, 4); crate(v, -26, 9, 4, 2);
    const N = 26, D = 5, land = new Cubes(N * D, g), woods = new Cubes(12 * 4, g), body = Array.from({ length: 12 }, (_, i) => bar(g, i === 0 ? 2.4 : i < 2 ? 1.4 : 1.25, i === 0 ? 3.2 : 1.25, i === 0 ? C.hot : C.ink)), bits = new Cubes(4, g); let run = 0;
    const hill = (x) => 4 + 3.6 * wob(x * 0.55, 3) + 2 * wob(x * 1.1, 9);
    return { vox: v, spot: [-12, 8], tick(t, dt, L, e) {
      const sp = L > 0.5 ? 13 * ease(e / 1.5) : 0; run += sp * dt; const base = Math.floor(run / 2); let i = 0;
      for (let k = 0; k < N; k++) for (let z = 0; z < D; z++, i++) { const w = k + base, h = Math.max(1, Math.round(hill(w) * (1.35 - z * 0.2))), x = -33.5 + k * 2 - (run % 2), edge = clamp((x + 35) / 2) * clamp((18 - x) / 2); land.put(i, x, 2 + h / 2, -15.5 + z * 2.2, [2 * edge, h, 2.2], h > 8 ? C.paper : h > 5 ? C.stone : (w + z) % 2 ? C.green : '#5b9a63', L); } land.done();
      for (let k = 0; k < 12; k++) { const span = 54, wx = ((k * 4.5 - run) % span + span) % span, x = -35 + wx, w = Math.round((run + wx) / 2), z = k % 2 ? -8.5 : -11, s = clamp((x + 35) / 3) * clamp((17 - x) / 3), h = 2 + Math.max(1, Math.round(hill(w) * (k % 2 ? 0.75 : 0.95))); woods.put(k * 4, x, h + 1, z, [0.9 * s, 2 * s, 0.9 * s], C.wood, L); for (let j = 0; j < 3; j++) woods.put(k * 4 + 1 + j, x, h + (2.4 + j * 1.7) * s, z, [(4.2 - j * 1.2) * s, 1.7 * s, (4.2 - j * 1.2) * s], j === 1 ? C.green : C.pine, L); } woods.done();
      const S = runner(run * 0.78), q = (p) => p.clone().multiplyScalar(15).add(V(-2, 3 + 0.4 * Math.abs(Math.sin(run * 0.78)), 0.5)); S.S.forEach(([a, b], j) => { if (body[j]) between(body[j], q(a), q(b)); }); const hd = q(S.head); bits.put(0, hd.x, hd.y, hd.z, 2.7, C.sand, 1); bits.put(1, hd.x - 0.1, hd.y + 1.2, hd.z, [2.9, 0.9, 2.9], C.ink, 1);
      const u = (t * 0.9) % 2, a = u < 1 ? u : 2 - u; bits.put(2, 27 + 2 * Math.sin(t), 4 + 7 * Math.sin(Math.PI * (u % 1)), mix(2, -13, a), 1.2, C.sand, L); bits.put(3, 0, 0, 0, 0, C.sand); bits.done();
      pads.forEach((m, j) => { m.position.set(27 + 2 * Math.sin(t) - 1.5, 3.4, j ? -15 : 3); m.rotation.x = (j ? 1 : -1) * 0.5 * Math.max(0, 1 - Math.abs((u - j + 2) % 2) * 5); });
    } };
  },
  7(g, prop, R) { // the case with the tower inside, shelves of small scenes, paint and a lamp
    const v = shell();
    v.box(-16, 2, -15, 34, 4, 20, C.ink).box(-15, 6, -14, 32, 1, 18, C.wood);
    for (const [x, y] of [[-34, 8], [-34, 17], [22, 8], [22, 17]]) v.box(x, y, -17, 13, 1, 7, C.wood);
    for (let x = 0; x < 11; x++) for (let z = 0; z < 5; z++) { const h = Math.round(6 - Math.abs(x - 5) * 1.1 + wob(x * 3, z * 4)); v.box(-33 + x, 9, -16 + z, 1, Math.max(1, h), 1, (_, y) => y > 12 ? C.paper : y > 10 ? C.stone : C.green); }
    tree(v, -31, 18, -14, 5); tree(v, -25, 18, -14, 6); v.box(24, 9, -16, 7, 4, 5, C.paper).box(23, 13, -17, 9, 1, 7, C.hot).box(24, 14, -16, 7, 1, 5, C.hot).box(27, 9, -12, 2, 3, 1, C.ink);
    [C.hot, C.blue, C.sand, C.green].forEach((c, i) => v.box(23 + i * 3, 18, -14, 2, 2, 2, C.paper).box(23 + i * 3, 20, -14, 2, 1, 2, c)); 
    crate(v, 22, 9, 5, 3); crate(v, -28, 9, 5, 3); crate(v, -22, 9, 5, 6);
    const glass = new T.Mesh(new T.BoxGeometry(30, 20.5, 16), new T.MeshBasicMaterial({ color: '#cfe0ea', transparent: true, opacity: 0.13, depthWrite: false })); glass.position.set(1, 17.3, -5); glass.add(new T.LineSegments(new T.EdgesGeometry(glass.geometry), new T.LineBasicMaterial({ color: C.ink }))); g.add(glass);
    const slot = new T.Group(); slot.position.set(0, 8, -5); g.add(slot); const tiny = new Cubes(2, slot);
    return { vox: v, spot: [-20, 10], slot, tick(t, dt, L, e) { slot.rotation.y = 0.5 * Math.sin(t * 0.35); tiny.put(0, -1, Y(0) * 0.066 + 0.75, 0.9, [0.6, 1.2, 0.5], C.hot, 1); tiny.done(); } };
  },
};
const vv = V(); let pads = [];
const shuffle = (n, R) => { const a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export function build(scene) {
  const R = rng(41), F = [], solid = [];
  const add = (v, i, mat) => { const m = v.mesh(mat); m.position.y = Y(i); m.userData.floor = i; scene.add(m); return m; };
  for (let i = 1; i <= 7; i++) {
    const g = new T.Group(), prop = material(false), mat = material(false); g.position.y = Y(i); scene.add(g);
    if (i === 6) pads = [0, 1].map(() => { const w = new Vox(); w.box(1, 0, 0, 1, 2, 1, C.ink).box(0, 2, 0, 3, 4, 1, C.hot); const m = w.mesh(prop); g.add(m); return m; });
    const f = floors[i](g, prop, R); Object.assign(f, { g, prop, mat, mesh: add(f.vox, i, mat) }); mat.userData.u.uO.value.set(f.spot[0], f.spot[1], 11); F[i] = f;
  }
  // roof
  const on = material(true), roof = new Vox();
  for (let x = -36; x < 36; x++) for (let z = -18; z < 18; z++) for (let y = 0; y < 2; y++) roof.set(x, y, z, z === 17 || x === 35 || x === -36 ? C.ink : y ? ((Math.floor((x + 36) / 6) + Math.floor((z + 18) / 6)) % 2 ? C.paper : C.tile) : C.wall);
  roof.box(-36, 2, -18, 72, 3, 1, C.paper).box(-36, 2, -18, 1, 3, 35, C.paper).box(-36, 5, -18, 72, 1, 1, C.ink).box(-36, 5, -18, 1, 1, 35, C.ink);
  for (const [x, z] of [[14, -14], [22, -14], [14, -6], [22, -6]]) roof.box(x, 2, z, 1, 7, 1, C.ink);
  for (let x = -6; x <= 6; x++) for (let z = -6; z <= 6; z++) if (Math.hypot(x, z) < 6) { roof.box(18 + x, 9, -10 + z, 1, 11, 1, (_, y) => y === 11 || y === 17 ? C.hot : C.paper); if (Math.hypot(x, z) < 4) roof.set(18 + x, 20, -10 + z, C.ink); }
  roof.box(-31, 2, -14, 12, 6, 8, C.stone).box(-29, 4, -6, 8, 3, 1, C.ink).box(-6, 2, -14, 1, 24, 1, C.ink).box(-9, 18, -14, 7, 1, 1, C.ink).box(-8, 22, -14, 5, 1, 1, C.ink).set(-6, 26, -14, C.hot);
  roof.box(-34, 2, 4, 6, 2, 11, C.wood).box(-33, 4, 5, 4, 1, 9, C.green); tree(roof, -31, 4, 7, 5); tree(roof, -31, 4, 12, 4);
  const roofMesh = add(roof, 0, on);
  // island, base with the name on it, lift shaft
  const land = new Vox(), H = (x, z) => { const r = Math.hypot(x / 92, (z - 4) / 58) + 0.035 * wob(x * 1.7, z * 1.9); return r < 1 ? Math.max(1, Math.round(15 * Math.sqrt(1 - r) + 3 * wob(x * 0.9, z * 0.8) + 2)) : 0; };
  for (let x = -100; x < 100; x++) for (let z = -62; z < 72; z++) { const h = H(x, z); if (!h) continue; const top = (Math.hypot(x, z) + wob(x, z) * 6) % 9 < 1.4 ? '#5b9a63' : C.green; const deep = Math.min(H(x + 1, z), H(x - 1, z), H(x, z + 1), H(x, z - 1)); for (let y = 0; y < h; y++) if (y === 0 || y >= deep - 1 || y === h - 1) land.set(x, -1 - y, z, y === 0 ? (z > 22 && z < 37 && x > -62 && x < 54 ? ((x + z) % 7 ? '#d9cfb6' : '#cbbfa2') : top) : y < 4 ? C.dirt : C.stone); }
  land.box(-37, 0, -19, 74, 18, 38, (x, y) => y > 15 ? C.ink : y < 2 ? C.stone : C.paper); land.box(-34, 2, -16, 68, 13, 30, null);
  [...'ARASH'].forEach((ch, n) => { for (let y = 0; y < 7; y++) for (let x = 0; x < 5; x++) if (GLYPH[ch][y * 5 + x] === '1') land.box(-30 + n * 12.4 + x * 2, 14 - y * 2 - 1 + 0, 19, 2, 2, 1, C.hot); });
  for (const [x, z, h] of [[-64, 8, 10], [-54, -14, 12], [-74, -8, 8], [-52, 14, 7], [62, -14, 12], [70, 4, 9], [58, -28, 8], [64, 22, 8], [-46, -34, 10], [20, -40, 9], [-10, -44, 11], [46, -40, 7], [-70, 24, 7], [30, 50, 6], [-30, 52, 6]]) tree(land, x, 0, z, h);
  land.box(-24, 0, 38, 9, 3, 9, C.stone).box(-23, 3, 39, 7, 1, 7, C.ink); // stand for the antibody
  land.box(24, 0, 41, 1, 6, 1, C.ink).box(22, 6, 39, 5, 4, 6, C.hot).box(27, 8, 41, 1, 4, 1, C.ink); // mailbox
  land.box(-52, 0, 40, 1, 17, 1, C.ink).box(-54, 16, 39, 5, 1, 3, C.ink).box(-53, 15, 39, 3, 1, 3, '#fff1c4').box(38, 0, 41, 11, 1, 4, null); for (const x of [-44, -34]) land.box(x, 0, 41, 1, 2, 3, C.ink); land.box(-45, 2, 41, 13, 1, 3, C.wood).box(-45, 3, 41, 13, 3, 1, C.wood);
  const landMesh = add(land, 8, on); landMesh.position.y = 0;
  const shaft = new Vox(), top = Y(0) + 22; for (const [x, z] of [[37, 1], [51, 1], [37, 16], [51, 16]]) shaft.box(x, 0, z, 1, top, 1, C.ink);
  for (let i = 0; i <= 7; i++) shaft.box(37, Y(i), 1, 15, 1, 1, C.ink).box(51, Y(i), 1, 1, 1, 16, C.ink); shaft.box(36, top, 0, 17, 5, 18, C.paper).box(36, top + 5, 0, 17, 1, 18, C.ink).box(41, top + 2, 18, 7, 1, 1, C.hot); const shaftMesh = shaft.mesh(on); scene.add(shaftMesh);
  const cv = new Vox(); cv.box(-6, 0, -6, 13, 1, 13, C.ink).box(-6, 1, -6, 13, 1, 13, (x, y, z) => x === -6 || x === 6 || z === 6 || z === -6 ? C.hot : C.stone).box(-6, 2, -6, 13, 9, 1, (x, y) => y > 9 || x === -6 || x === 6 || (x + y) % 3 === 0 ? C.hot : null).box(-6, 19, -6, 13, 1, 13, (x, y, z) => x === -6 || x === 6 || z === 6 || z === -6 ? C.ink : null); for (const [x, z] of [[-6, -6], [6, -6], [-6, 6], [6, 6]]) cv.box(x, 2, z, 1, 17, 1, C.ink);
  const car = cv.mesh(on); car.position.set(LIFT, 0, 9); scene.add(car); const cable = bar(scene, 0.8, 0.8, C.ink);
  // the model in the case shares the materials of the real tower, so it lights up floor by floor too
  const slot = F[7].slot, mini = new T.Group(); for (const m of [landMesh, shaftMesh, roofMesh, ...F.slice(1).map((f) => f.mesh)]) { const c = new T.Mesh(m.geometry, m.material); c.position.copy(m.position); mini.add(c); } mini.scale.setScalar(0.066); slot.add(mini);
  // clouds
  const clouds = [[-150, 190, -90, 1], [130, 130, -110, 1.3], [-120, 70, -120, 1.1], [150, 230, -100, 0.9]].map(([x, y, z, s], n) => { const v = new Vox(); v.box(0, 0, 0, 34, 4, 14, '#ffffff').box(7, 4, 3, 17, 4, 8, '#ffffff').box(24, 0, 10, 16, 3, 9, '#ffffff'); const m = v.mesh(on, 0.01); m.castShadow = false; m.scale.setScalar(s); m.position.set(x, y, z); m.userData.x = x; m.userData.v = 2 + n; scene.add(m); return m; });
  return { F, car, cable, mini, clouds, on, top, pick: [roofMesh, landMesh, ...F.slice(1).map((f) => f.mesh)] };
}

/* MEMO: a small orange robot with one blue memory B cell behind glass. */
export function memo(scene, mat) {
  const g = new T.Group(), part = (f, x = 0, y = 0, z = 0) => { const v = new Vox(); f(v); const m = v.mesh(mat, 0.02), h = new T.Group(); h.position.set(x, y, z); h.add(m); g.add(h); return h; };
  const leg = (v) => v.box(-1, -4, -1, 2, 4, 3, (x, y) => y === -4 ? C.ink : C.stone), arm = (v) => v.box(-1, -4, -1, 1, 5, 2, (x, y) => y < -2 ? C.ink : C.hot);
  const legs = [part(leg, -1.6, 4, -0.5), part(leg, 1.6, 4, -0.5)], body = part((v) => v.box(-3, 0, -2, 7, 5, 4, (x, y, z) => z === 1 && Math.abs(x) < 2 && y > 0 && y < 4 ? (x === 0 && y === 2 ? C.sky : C.blue) : y === 0 ? C.ink : C.hot), -0.5, 4, 0), arms = [part(arm, -3.5, 8, 0), part(arm, 4.5, 8, 0)];
  const head = part((v) => v.box(-3, 0, -2, 7, 5, 5, (x, y, z) => z === 2 && y > 0 && y < 4 && Math.abs(x) < 3 ? C.ink : C.hot).set(-1, 2, 2, C.paper).set(1, 2, 2, C.paper).set(0, 5, 0, C.ink).set(0, 6, 0, C.sky), -0.5, 9.4, 0);
  scene.add(g); return { g, legs, arms, body, head };
}

/* The flu virus: a red ball covered in two kinds of spike. */
export function flu(scene, mat) {
  const v = new Vox(); v.ball(0, 0, 0, 6.2, (i, j, k) => wob(i * 5 + 3, j * 5 + k * 3) > 0.35 ? '#8a2712' : '#c4321a');
  for (let i = 0; i < 30; i++) { const y = 1 - 2 * (i + 0.5) / 30, r = Math.sqrt(1 - y * y), a = i * 2.4, d = [Math.cos(a) * r, y, Math.sin(a) * r]; for (let l = 6; l < 10; l++) v.set(d[0] * l, d[1] * l, d[2] * l, l > 8 ? (i % 4 ? C.ink : C.sand) : C.stone); if (i % 4) for (const [p, q] of [[1, 0], [0, 1]]) v.set(d[0] * 9.4 + p, d[1] * 9.4 + q, d[2] * 9.4, C.ink); }
  const m = v.mesh(mat), g = new T.Group(); m.position.set(-0.5, -0.5, -0.5); g.add(m); scene.add(g); return g;
}
