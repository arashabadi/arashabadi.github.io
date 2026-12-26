/* The room, built from the same list of parts as the stand-in photo, so the game and the picture line up.
   Units are centimetres. One material draws every surface; the patterns are in the shader. */
import * as T from 'three';
import parts from './parts.json';

const V = (x, y, z) => new T.Vector3(x, y, z);
export const SHOE = [169, 176], STATUE = [56, 59], DESK_FROM = 180;
const VASE = parts.map((p, i) => i).filter(i => parts[i][0] && Math.abs(parts[i][2] - 12.05) < .02 && parts[i][3] > 4 && parts[i][3] < 6);

/* ---------- one part to geometry ---------- */
function rounded(h, r) {
  const n = r > .1 ? 5 : r > 0 ? 3 : 1, g = new T.BoxGeometry(2, 2, 2, n, n, n), p = g.attributes.position, m = g.attributes.normal; if (!r) { for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * h[0], p.getY(i) * h[1], p.getZ(i) * h[2]); return g; }
  const at = (u, e) => { const a = Math.abs(u), k = a > .99 ? e : n === 5 && a > .5 ? e - r * .42 : e - r; return Math.sign(u) * k; };
  for (let i = 0; i < p.count; i++) {
    const q = [p.getX(i), p.getY(i), p.getZ(i)].map((u, k) => at(u, h[k])), c = q.map((u, k) => Math.max(-(h[k] - r), Math.min(h[k] - r, u))), d = V(q[0] - c[0], q[1] - c[1], q[2] - c[2]);
    if (d.lengthSq() < 1e-9) d.set(m.getX(i), m.getY(i), m.getZ(i)); d.normalize(); p.setXYZ(i, c[0] + d.x * r, c[1] + d.y * r, c[2] + d.z * r); m.setXYZ(i, d.x, d.y, d.z);
  } return g;
}
/* part = [type, pattern, centre, half size, radius, colour, gloss, glow, axes?] */
function shape(q) {
  const [t, pat] = q, c = q.slice(2, 5), h = q.slice(5, 8), g = t === 0 ? rounded(h, q[8]) : t === 1 ? new T.SphereGeometry(1, 18, 12) : new T.CylinderGeometry(h[2], h[0], 2 * h[1], h[0] > 1 ? 40 : 18);
  if (t === 1) { const m = g.attributes.normal; g.scale(...h); for (let i = 0; i < m.count; i++) { const d = V(m.getX(i) / h[0], m.getY(i) / h[1], m.getZ(i) / h[2]).normalize(); m.setXYZ(i, d.x, d.y, d.z); } }
  const n = g.attributes.position.count, L = new Float32Array(g.attributes.position.array), H = new Float32Array(n * 4), C = new Float32Array(n * 3), E = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { H.set([...h, pat], i * 4); C.set(q.slice(9, 12), i * 3); E.set([q[12], q[13]], i * 2); }
  g.deleteAttribute('uv'); g.setAttribute('aL', new T.BufferAttribute(L, 3)); g.setAttribute('aH', new T.BufferAttribute(H, 4)); g.setAttribute('color', new T.BufferAttribute(C, 3)); g.setAttribute('aE', new T.BufferAttribute(E, 2));
  const M = new T.Matrix4(); if (q.length > 14) M.makeBasis(V(...q.slice(14, 17)), V(...q.slice(17, 20)), V(...q.slice(20, 23))); M.setPosition(...c); g.applyMatrix4(M); return g;
}
export function merge(list) {
  const out = new T.BufferGeometry(), sum = (f) => list.reduce((a, g) => a + f(g), 0), nv = sum(g => g.attributes.position.count), ix = new Uint32Array(sum(g => g.index.count));
  for (const k of ['position', 'normal', 'color', 'aL', 'aH', 'aE']) { const s = list[0].attributes[k].itemSize, a = new Float32Array(nv * s); let o = 0; for (const g of list) { a.set(g.attributes[k].array, o); o += g.attributes[k].array.length; } out.setAttribute(k, new T.BufferAttribute(a, s)); }
  let o = 0, b = 0; for (const g of list) { const s = g.index.array; for (let i = 0; i < s.length; i++) ix[o + i] = s[i] + b; o += s.length; b += g.attributes.position.count; } out.setIndex(new T.BufferAttribute(ix, 1)); return out;
}
/* short form for the things the game adds */
const lin = (hex) => { const c = new T.Color(hex); return [c.r, c.g, c.b]; };
export const box = (x, y, z, a, b, c, col, r = .04, o = {}) => [0, o.pat || 0, x, y, z, a, b, c, Math.min(r, a * .99, b * .99, c * .99), ...lin(col), o.gloss || 0, o.glow || 0];
export const ball = (x, y, z, a, b, c, col, o = {}) => [1, 0, x, y, z, a, b, c, 0, ...lin(col), o.gloss || 0, o.glow || 0];
export const tube = (x, y, z, r0, h, r1, col, o = {}) => [2, 0, x, y, z, r0, h, r1, 0, ...lin(col), o.gloss || 0, o.glow || 0];
export const solid = (list) => merge(list.map(shape));

/* ---------- the material ---------- */
export const U = { uLamp: { value: 1 }, uPic: { value: null }, uHas: { value: new T.Vector4(0, 0, 0, 0) }, uWall: { value: null }, uRug: { value: null }, uFloor: { value: null } };
const glsl = `
varying vec3 vL; varying vec4 vH; varying vec2 vE; varying vec3 vP; varying vec3 vN0;
uniform float uLamp; uniform sampler2D uPic, uWall, uRug, uFloor; uniform vec4 uHas;
float h2(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
float grain(vec2 p){ return .5*ns(p*vec2(.35,9.))+.3*ns(p*vec2(.9,24.))+.2*ns(p*vec2(3.,60.)); }
vec3 tint(vec3 c){ vec3 l=vL,h=vH.xyz,w=vP; int p=int(vH.w+.5);
 if(p==1){ if(uHas.z>.5&&h.x>5.)return texture2D(uFloor,vec2(l.x/h.x*.5+.5,.5-l.z/h.z*.5)).rgb; float k=floor(l.z/1.15),s=h2(vec2(k,3.))*20.+floor((l.x+h2(vec2(k,1.))*9.)/6.5)*7.; c*=(.68+.42*h2(vec2(k,s)))*(.72+.5*grain(vec2(l.x+s,l.z))); if(abs(l.z/1.15-k-.5)>.475)c*=.4; }
 else if(p==5) c*=.5+grain(l.xz*.12);
 else if(p==2){ vec2 q=abs(vN0.x)>.5?w.zy:w.xy; if(uHas.x>.5)return texture2D(uWall,q/6.).rgb; float u=abs(fract((q.x+q.y)*.62)-.5),t=abs(fract((q.x-q.y)*.62)-.5); if(u>.462||t>.462)c*=.86; else if(u<.07&&t<.07)c*=vec3(.82,.70,.50); c*=.96+.08*ns(q*9.); }
 else if(p==3){ if(uHas.y>.5)return texture2D(uRug,vec2(l.x/h.x*.5+.5,.5-l.z/h.z*.5)).rgb; float a=abs(l.x)/h.x,b=abs(l.z)/h.z,e=min((1.-a)*h.x,(1.-b)*h.z); vec3 nv=vec3(.05,.08,.16),cr=vec3(.72,.62,.45);
  if(e<.22)c=nv; else if(e<.32)c=cr; else if(e<.85){ float k=abs(fract((a*h.x+b*h.z)*2.6)-.5); c=k<.16?cr:c*.7; } else if(e<.95)c=cr; else { float d=a*1.25+b; if(d<.42)c=d<.16?c:(d<.22?cr:nv); else { vec2 z=fract(l.xz*1.5)-.5; float k=abs(z.x)+abs(z.y); if(k<.2)c=cr; else if(k<.3)c=nv; } } c*=.72+.5*ns(l.xz*22.); }
 else if(p==4){ vec2 a=fract(l.xz),A=fract(l.xz/5.); if(A.x<.012||A.y<.012)c=vec3(.34,.42,.36); else if(a.x<.035||a.y<.035)c*=1.7; }
 else if(p==6){ vec2 q=vec2(l.z/h.z,l.y/h.y); if(uHas.w>.5){ float n=h.y>1.?0.:h.y>.7005||mod(floor((w.y-l.y)*10.),2.)>.5?1.:2.; return texture2D(uPic,vec2((n+.5-q.x*.5)/3.,q.y*.5+.5)).rgb; }
  if(h.y>1.){ float z=-.15+.18*sin(q.x*3.1+1.)+.05*sin(q.x*11.); c=q.y<z-.35?vec3(.08,.17,.16):q.y<z?vec3(.20,.33,.31):length(vec2((q.x-.35)*.62,q.y-.45))<.17?vec3(.72,.30,.08):vec3(.72,.66,.50); }
  else if(h.y>.7005||w.y-l.y<8.){ float r=length(vec2(q.x*.62,q.y)); c=r<.16?vec3(.10,.14,.26):r<.52?vec3(.45,.54,.60):vec3(.80,.77,.68); }
  else { float u=abs(q.x)-(q.y>0.?q.y*.62:0.); bool on=q.y<0.?abs(q.x)<.13&&q.y>-.68:abs(u)<.14&&q.y<.66; c=on?vec3(.55,.17,.07):vec3(.80,.77,.68); } }
 else if(p==7) c*=.70+.35*ns(vec2(w.x*20.+w.y*7.,w.z*20.+w.y*13.))+.2*ns(vec2(w.x*55.,w.z*55.+w.y*55.));
 else if(p==9){ float a=l.x+h.x; if(l.z<-h.z+(mod(floor(a),5.)<.5?.95:.55)&&fract(a)<.07)c*=.15; }
 else if(p==10){ if(fract(l.z*7.)<.34&&abs(l.x)<h.x*.78&&abs(l.z)<h.z*.8&&h2(floor(vec2(l.z*7.,l.x*9.)))<.86)c*=.55; }
 return c; }
/* soft darkness where the floor and the walls meet, and under the furniture */
float corner(){ vec3 p=vP,n=abs(vN0); if(p.x<-.02||p.x>14.7||p.z<-.02||p.z>10.6||p.y<-.02||p.y>12.3)return 1.; float a=1.; if(n.y<.5)a*=mix(.62,1.,smoothstep(0.,1.6,p.y)); if(n.x<.5)a*=mix(.6,1.,smoothstep(0.,1.5,p.x)); if(n.z<.5)a*=mix(.6,1.,smoothstep(0.,1.5,p.z));
 if(vH.w>.5&&vH.w<3.5&&p.y<.2){ vec2 q=max(abs(p.xz-vec2(2.4,5.95))-vec2(1.7,3.4),0.); a*=mix(.35,1.,smoothstep(0.,.9,length(q))); q=max(abs(p.xz-vec2(7.8,6.05))-vec2(1.5,1.),0.); a*=mix(.6,1.,smoothstep(0.,1.3,length(q))); } return a; }`;
export function material({ free, ...o } = {}) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .92, metalness: 0, ...o });
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aL; attribute vec4 aH; attribute vec2 aE; varying vec3 vL; varying vec4 vH; varying vec2 vE; varying vec3 vP; varying vec3 vN0;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvL=aL; vH=aH; vE=aE; vP=position; vN0=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + glsl).replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb=tint(diffuseColor.rgb)' + (free ? ';' : '*corner();')).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(roughness,.3,clamp(vE.x,0.,1.));').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=vE.y>4.?vec3(1.,.60,.25)*vE.y*.4*uLamp:diffuseColor.rgb*vE.y;'); };
  m.customProgramCacheKey = () => 'room' + !!free; return m;
}

/* ---------- the scene ---------- */
const cut = (i) => (i >= SHOE[0] && i < SHOE[1]) || (i >= STATUE[0] && i < STATUE[1]) || VASE.includes(i);
export const house = () => merge(parts.slice(2, DESK_FROM).map((p, i) => cut(i + 2) || i === 0 ? null : shape(p)).filter(Boolean));
export const desk = () => merge([...parts.slice(0, 3), ...parts.slice(DESK_FROM)].map(shape));
export const statue = () => merge(parts.slice(...STATUE).map(shape));
/* the right shoe, moved to the origin and pointing along +z */
export function shoe() { const g = merge(parts.slice(...SHOE).map(shape)), s = parts[SHOE[0]]; g.translate(-s[2], 0, -s[4]); g.rotateY(-Math.atan2(s[20], s[22])); return { g, at: V(s[2], 0, s[4]), yaw: Math.atan2(s[20], s[22]) }; }

/* what MEMO can stand on or bump into: [x0,x1,y0,y1,z0,z1] */
export function solids() {
  const out = []; parts.forEach((p, i) => { if (i < 3 || cut(i) || i === 36 || i === 37) return; const [t, , x, y, z, a, b, c] = p, thin = Math.min(a, c) < .03;
    if (i >= DESK_FROM) { if (t === 0 && i !== 182 && p[7] > .5) { const w = Math.abs(p[14] || 1) * a + Math.abs(p[20] || 0) * c, d = Math.abs(p[16] || 0) * a + Math.abs(p[22] || 1) * c; if (w < 13) out.push([x - w, x + w, y - b, y + b, z - d, z + d]); } return; }
    if (t === 0 && (p.length < 15 || i === 42 || p[1] === 10) && !thin) out.push([x - a, x + a, y - b, y + b, z - c, z + c]);
    else if (t === 2 && p.length < 15 && a > .15) { const r = Math.max(a, c) * .85; if (y < 11 && !(Math.abs(x - 13.75) < .1 && y > 5)) out.push([x - r, x + r, y - b, y + b, z - r, z + r]); } });
  out.push([1.5, 2.55, 2.4, 4.3, 3.6, 5.3], [1.5, 2.5, 2.4, 4.2, 6.7, 8.3], [13.6, 13.9, 0, 7, 2.85, 3.15], [11.55, 12.35, 0, .8, 8.1, 9.7], [29.3, 36.7, -1.3, 8, -6.7, .7], [26.5, 29.3, -1.3, 7, -3.6, -2.4], [-45, -41, -1.3, 6, 1, 5]); return out;
}
/* where the photo was taken from */
export const PHOTO = { at: V(1.6, 3.1, 3.2), eye: V(1.6 + 35.1, 3.1 + 25.35, 3.2 + 59.7), w: 1.2, h: .675 };
