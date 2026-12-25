import * as T from '../../assets/vendor/three.module.min.js';

/* A tiny voxel engine: culled faces, baked corner shading, and a colour wave that brings a grey model to life. */
const K = (x, y, z) => (x + 256) + (z + 256) * 512 + (y + 64) * 262144, DX = 1, DZ = 512, DY = 262144;
const hash = (n) => { n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d); n = Math.imul(n ^ (n >>> 12), 0x297a2d39); return ((n ^ (n >>> 15)) >>> 0) / 4294967296; };
const cache = new Map();
export const col = (c) => { let v = cache.get(c); if (!v) { const a = new T.Color(c), l = 0.2126 * a.r + 0.7152 * a.g + 0.0722 * a.b, g = 0.36 + 0.46 * Math.sqrt(l); cache.set(c, v = { c: a, g: new T.Color(g * 0.98, g, g * 1.01) }); } return v; };
const SHADE = [0.52, 0.7, 0.86, 1];
const FACES = [ // normal, u, v: chosen so that u × v = normal
  [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]],
  [[0, 1, 0], [0, 0, 1], [1, 0, 0]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]],
  [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [0, 1, 0], [1, 0, 0]]];
const off = ([x, y, z]) => x * DX + y * DY + z * DZ;

export class Vox {
  m = new Map();
  set(x, y, z, c) { x = Math.round(x); y = Math.round(y); z = Math.round(z); if (c) this.m.set(K(x, y, z), c); else this.m.delete(K(x, y, z)); return this; }
  has(x, y, z) { return this.m.has(K(x, y, z)); }
  box(x, y, z, w, h, d, c) { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) for (let k = 0; k < d; k++) this.set(x + i, y + j, z + k, typeof c === 'function' ? c(x + i, y + j, z + k) : c); return this; }
  ball(x, y, z, r, c, sy = 1) { const n = Math.ceil(r); for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) for (let k = -n; k <= n; k++) if (Math.hypot(i, j / sy, k) <= r) this.set(x + i, y + j, z + k, typeof c === 'function' ? c(i, j, k) : c); return this; }
  geometry(jitter = 0.05) {
    const P = [], N = [], C = [], A = [], F = [], O = [], I = []; let n = 0;
    const dirs = FACES.map(([a, u, v]) => ({ a, u, v, o: off(a), ou: off(u), ov: off(v) }));
    for (const [k, c] of this.m) {
      const x = (k & 511) - 256, z = ((k >> 9) & 511) - 256, y = (k >> 18) - 64, b = col(c).c, j = 1 - jitter + 1.6 * jitter * hash(k);
      for (const { a, u, v, o, ou, ov } of dirs) {
        const q = k + o; if (this.m.has(q)) continue;
        const ao = []; 
        for (const [s, t] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
          const e = this.m.has(q + s * ou) ? 1 : 0, f = this.m.has(q + t * ov) ? 1 : 0, g = this.m.has(q + s * ou + t * ov) ? 1 : 0;
          const l = SHADE[e && f ? 0 : 3 - e - f - g]; ao.push(l);
          for (let i = 0; i < 3; i++) P.push([x, y, z][i] + 0.5 + a[i] / 2 + s * u[i] / 2 + t * v[i] / 2);
          N.push(...a); C.push(b.r * j, b.g * j, b.b * j); A.push(l); F.push((s + 1) / 2, (t + 1) / 2); O.push(x + 0.5, y + 0.5, z + 0.5);
        }
        if (ao[0] + ao[2] > ao[1] + ao[3]) I.push(n, n + 1, n + 2, n, n + 2, n + 3); else I.push(n + 1, n + 2, n + 3, n + 1, n + 3, n);
        n += 4;
      }
    }
    const g = new T.BufferGeometry();
    for (const [name, arr, s] of [['position', P, 3], ['normal', N, 3], ['color', C, 3], ['ao', A, 1], ['fuv', F, 2], ['ctr', O, 3]]) g.setAttribute(name, new T.Float32BufferAttribute(arr, s));
    g.setIndex(I); return g;
  }
  mesh(mat, jitter) { const o = new T.Mesh(this.geometry(jitter), mat); o.castShadow = o.receiveShadow = true; return o; }
}

/* uR is how far the colour has spread from uO. Blocks hop as the front passes. */
export function material(lit = true) {
  const m = new T.MeshLambertMaterial({ vertexColors: true }), u = m.userData.u = { uR: { value: lit ? 1e5 : -100 }, uO: { value: new T.Vector3() } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute float ao; attribute vec2 fuv; attribute vec3 ctr; uniform float uR; uniform vec3 uO; varying float vAo, vLit; varying vec2 vF;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      float dd = distance(ctr, uO), bump = exp(-pow((dd - uR) / 4.5, 2.0)); transformed.y += bump * 2.2; vLit = smoothstep(uR + 1.0, uR - 5.0, dd); vAo = ao; vF = fuv;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying float vAo, vLit; varying vec2 vF;`).replace('#include <color_fragment>', `#include <color_fragment>
      float lum = 0.36 + 0.46 * sqrt(dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722)));
      diffuseColor.rgb = mix(vec3(lum * 0.98, lum, lum * 1.01), diffuseColor.rgb, vLit) * vAo;
      vec2 fw = fwidth(vF), ed = min(vF, 1.0 - vF) / max(fw, vec2(1e-4)); float px = max(fw.x, fw.y);
      diffuseColor.rgb *= 1.0 - 0.16 * (1.0 - smoothstep(0.0, 1.3, min(ed.x, ed.y))) * smoothstep(0.32, 0.1, px);`);
  };
  m.customProgramCacheKey = () => 'vox';
  return m;
}

/* Loose cubes that move on their own. `l` is how much of the real colour shows. */
const unit = new T.BoxGeometry(1, 1, 1), M = new T.Matrix4(), tc = new T.Color(), qi = new T.Quaternion(), vp = new T.Vector3(), vs = new T.Vector3();
export class Cubes {
  constructor(n, parent, opts = {}) { this.o = new T.InstancedMesh(unit, new T.MeshLambertMaterial(opts), n); this.n = n; this.o.frustumCulled = false; this.o.castShadow = this.o.receiveShadow = true; for (let i = 0; i < n; i++) this.put(i, 0, 0, 0, 0, '#ffffff', 1); parent.add(this.o); }
  put(i, x, y, z, s, c, l = 1, q = qi) { vp.set(x, y, z); Array.isArray(s) ? vs.set(...s) : vs.setScalar(s); this.o.setMatrixAt(i, M.compose(vp, q, vs)); const k = col(c); this.o.setColorAt(i, tc.lerpColors(k.g, k.c, l)); }
  done() { this.o.instanceMatrix.needsUpdate = true; this.o.instanceColor.needsUpdate = true; }
}
/* 5 by 7 pixel letters for signs. */
export const GLYPH = { A: '01110100011000111111100011000110001', R: '11110100011000111110101001001010001', S: '01111100001000001110000010000111110', H: '10001100011000111111100011000110001' };
export const wob = (x, z = 0) => Math.sin(x * 0.31 + z * 0.17) * 0.5 + Math.sin(x * 0.13 - z * 0.29 + 2) * 0.5;
