import * as T from '../../assets/vendor/three.module.min.js';
import { still, clamp, mix, smooth, track } from './shared.js';
export { T, still, clamp, mix, smooth };

const site = 'https://arashabadi.github.io/';
export const stations = [
  ['arash', 'Arash', 'Arash Bagherabadi', 'Computational Immunology. Spatial Biology. I am a PhD student at UAB studying immune biology with spatial and computational methods, especially where the work can inform vaccines and immunotherapy.', []],
  ['ibalt', 'B cells & iBALT', 'B cells and iBALT', 'Resident-memory B cells and inducible bronchus-associated lymphoid tissue in influenza.', [['Mouse Lung Explorer', site + 'mlung3d/']]],
  ['cancer', 'Cancer', 'Cancer and Tregs', 'Regulatory T-cell metabolism in cancer and obesity, and gene networks in prostate cancer.', [['NTRK1 in prostate cancer, Genes 2022', 'https://www.mdpi.com/2073-4425/13/5/840']]],
  ['spatial', 'Spatial biology', '3D spatial biology', 'Single-cell and spatial biology across scales, including Xenium and COMET imaging.', [['Lab protocols', site + 'lab/']]],
  ['bioinformatics', 'Bioinformatics', 'Bioinformatics', 'Reproducible pipelines, machine learning, and agentic AI.', [['CellRank 2 Learning Lab', site + 'cellrank2-learning-lab/'], ['PATOQ Book', site + 'patoq/'], ['DNA methylation and machine learning, Clinical Epigenetics 2025', 'https://link.springer.com/article/10.1186/s13148-025-01967-0']]],
  ['robotics', 'Robotics', 'Robotics and 3D printing', 'Lab robotics, and a 3D-printed ELISPOT plate reader with a vision language model counter, in progress.', [['All projects', site + 'projects.html']]],
  ['running', 'Running', 'Running', 'Running, time in nature, and pickleball.', []],
  ['dioramas', 'Dioramas', 'Dioramas', 'Miniature art, mathematics, and hands-on experiments.', []],
  ['contact', 'Contact', 'Contact', 'Profiles, publications, and a digital card.', [['Contact card', site + 'connect.html'], ['Publications', site + 'publications.html'], ['GitHub', 'https://github.com/arashabadi'], ['LinkedIn', 'https://www.linkedin.com/in/arashbagherabadi']]]];

export const small = innerWidth <= 800;
export function rng(seed) { let s = seed; return () => (s = s * 16807 % 2147483647) / 2147483647; }
export const gauss = (r) => Math.sqrt(-2 * Math.log(r() + 1e-6)) * Math.cos(6.283 * r());
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);

export function rbox(w, h, d, r = 0.05) {
  const s = new T.Shape(), x = w / 2 - r, y = h / 2 - r, b = Math.min(r, d / 2.2) * 0.6;
  s.moveTo(-x, -y - r + b); s.lineTo(x, -y - r + b); s.quadraticCurveTo(x + r - b, -y - r + b, x + r - b, -y);
  s.lineTo(x + r - b, y); s.quadraticCurveTo(x + r - b, y + r - b, x, y + r - b);
  s.lineTo(-x, y + r - b); s.quadraticCurveTo(-x - r + b, y + r - b, -x - r + b, y);
  s.lineTo(-x - r + b, -y); s.quadraticCurveTo(-x - r + b, -y - r + b, -x, -y - r + b);
  return new T.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2, curveSegments: 4 }).translate(0, 0, -d / 2 + b);
}
const UP = V(0, 1, 0), tmp = V();
export function between(mesh, a, b) {
  tmp.subVectors(b, a); const l = tmp.length() || 1e-4;
  mesh.position.addVectors(a, b).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(UP, tmp.multiplyScalar(1 / l));
  mesh.scale.set(1, l, 1);
}
/* Two-bone inverse kinematics: where the elbow goes, bending toward `bend`. */
export function elbow(root, tip, a, b, bend) {
  const d = V().subVectors(tip, root), l = clamp(d.length(), Math.abs(a - b) + 0.01, a + b - 0.01); d.normalize();
  tip.copy(root).addScaledVector(d, l);
  const x = (a * a - b * b + l * l) / (2 * l), h = Math.sqrt(Math.max(0, a * a - x * x));
  const n = bend.clone().addScaledVector(d, -bend.dot(d)).normalize();
  return V().copy(root).addScaledVector(d, x).addScaledVector(n, h);
}
/* A person running toward +x, one unit tall: [from, to, radius] segments plus a head. */
export function runner(ph) {
  const S = [], hip = V(0, 0.53 + 0.03 * Math.abs(Math.sin(ph)), 0), chest = V(0.06, 0.28, 0).add(hip), neck = V(0.03, 0.06, 0).add(chest);
  S.push([hip, chest, 0.062], [chest, neck, 0.03]);
  for (const s of [0, 1]) {
    const p = ph + s * Math.PI, z = s ? 0.055 : -0.055, a = 0.8 * Math.sin(p) + 0.18, k = 0.2 + 1.35 * Math.max(0, Math.cos(p)), c = a - k;
    const h = V(0, 0, z).add(hip), kn = V(Math.sin(a) * 0.25, -Math.cos(a) * 0.25, 0).add(h), f = V(Math.sin(c) * 0.26, -Math.cos(c) * 0.26, 0).add(kn);
    S.push([h, kn, 0.042], [kn, f, 0.03], [f, V(Math.cos(c) * 0.08, Math.sin(c) * 0.08, 0).add(f), 0.024]);
    const u = -0.85 * Math.sin(p) - 0.1, sh = V(0, -0.01, z * 1.9).add(chest), e = V(Math.sin(u) * 0.16, -Math.cos(u) * 0.16, 0).add(sh);
    S.push([sh, e, 0.026], [e, V(Math.sin(u + 1.5) * 0.15, -Math.cos(u + 1.5) * 0.15, 0).add(e), 0.021]);
  }
  return { S, head: V(0.03, 0.09, 0).add(neck) };
}

const css = `*{box-sizing:border-box}html{background:var(--bg);color:var(--ink);font:400 1.1rem/1.5 var(--font)}body{margin:0}a{color:inherit;text-decoration:none}h1,h2,p{margin:0}
canvas{position:fixed;inset:0;width:100%;height:100%}#sp section{height:100vh}
#stage{position:fixed;inset:0;pointer-events:none}
#stage::before{content:"";position:absolute;inset:0 50% 0 0;background:linear-gradient(90deg,var(--bg) 58%,transparent)}
#stage article{position:absolute;left:4vw;top:50%;width:min(27rem,33vw);transform:translateY(calc(-50% + 1.5rem));opacity:0;visibility:hidden;transition:opacity .35s,transform .5s cubic-bezier(.2,.8,.2,1),visibility 0s .35s}
#stage article.on{opacity:1;visibility:visible;transform:translateY(-50%);pointer-events:auto;transition-delay:0s}
#stage h1,#stage h2{font-weight:var(--hw,600);letter-spacing:-.035em;line-height:.98;text-wrap:balance;margin-bottom:1.1rem}#stage h1{font-size:clamp(2.7rem,5vw,5.6rem)}#stage h2{font-size:clamp(2.2rem,3.9vw,4.3rem)}
#stage ul{list-style:none;margin:1.4rem 0 0;padding:0}#stage li a{display:inline-block;font-weight:600;padding:.35rem 0;border-bottom:2px solid var(--ac);margin-bottom:.5rem;line-height:1.25}#stage li a:hover{color:var(--ac)}
#index{z-index:2;position:fixed;left:0;right:0;bottom:0;display:flex;justify-content:space-between;padding:2.6rem 4vw 1.3rem;gap:.4rem;background:linear-gradient(transparent,var(--bg) 2.4rem);pointer-events:none;overflow-x:auto;scrollbar-width:none}
#index a{pointer-events:auto;position:relative;flex:1 0 auto;padding:.85rem .9rem .2rem 0;font-size:.95rem;font-weight:500;color:var(--mut);white-space:nowrap}
#index a::before,#index a::after{content:"";position:absolute;left:0;right:.6rem;top:0;height:2px;background:var(--line)}#index a::after{background:var(--ac);transform:scaleX(var(--f,0));transform-origin:0 0}
#index a[aria-current],#index a:hover{color:var(--ink)}
.tag{position:fixed;left:0;top:0;border:0;background:var(--ink);color:var(--bg);font:600 .84rem/1 var(--font);padding:.5rem .7rem;border-radius:3px;cursor:pointer;opacity:0;visibility:hidden;transition:opacity .3s,background-color .15s;white-space:nowrap}.tag.on{opacity:1;visibility:visible}.tag:hover{background:var(--ac);color:#fff}
:focus-visible{outline:2px solid var(--ac);outline-offset:3px}#switch{top:1rem;bottom:auto!important}
#stage.init article{transition:none}
@media(max-width:800px){#stage::before{display:none}#stage article{left:0;right:0;top:auto;bottom:0;width:auto;transform:translateY(1rem);padding:1.6rem 1.25rem 5.2rem;background:var(--bg)}#stage article.on{transform:none}#stage h1,#stage h2{font-size:2.3rem;margin-bottom:.7rem}#stage article p{font-size:1rem;line-height:1.4}#stage ul{margin-top:.7rem}#stage li a{margin-bottom:.25rem;font-size:1rem}.tag{display:none}#index{padding:0 1.25rem 1.1rem;background:var(--bg)}#switch{right:.6rem;top:.6rem}}
@media(prefers-reduced-motion:reduce){#stage article,.tag{transition:none!important}}`;

/* Shared stage: scroll, menu, 3D labels and arrow keys all drive the same station index. */
export function run({ scene, poses, tags = [], update, fov = 28, picks = [], shift = 0.17, setup }) {
  if (small && scene.fog) { scene.fog.near *= 1.75; scene.fog.far *= 1.75; } // phones view from further back
  document.head.append(Object.assign(document.createElement('style'), { textContent: css }));
  const canvas = Object.assign(document.createElement('canvas'), { tabIndex: -1 }); canvas.setAttribute('aria-hidden', 'true');
  const make = (tag, id, html) => { const e = document.createElement(tag); e.id = id; e.innerHTML = html; return e; };
  const sp = make('div', 'sp', stations.map(() => '<section></section>').join(''));
  const stage = make('main', 'stage', stations.map(([, , h, p, l], i) => `<article><h${i ? 2 : 1}>${h}</h${i ? 2 : 1}><p>${p}</p>${l.length ? `<ul>${l.map(([n, u]) => `<li><a href="${u}">${n}</a></li>`).join('')}</ul>` : ''}</article>`).join(''));
  const index = make('nav', 'index', stations.map(([id, n]) => `<a href="#${id}">${n}</a>`).join('')); index.setAttribute('aria-label', 'Sections');
  document.body.prepend(canvas, sp, index, stage); stage.className = 'init';
  const steps = [...sp.children], arts = [...stage.children], menu = [...index.children];
  const go = (i) => { i = clamp(i, 0, steps.length - 1); scrollTo({ top: i * steps[0].offsetHeight, behavior: 'instant' }); history.replaceState(null, '', '#' + stations[i][0]); };
  menu.forEach((a, i) => a.addEventListener('click', (e) => { e.preventDefault(); go(i); }));
  addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); go(Math.round(track(steps)) + d); } });
  const btns = tags.map(([i, at]) => { const b = document.createElement('button'); b.className = 'tag'; b.textContent = stations[i][1]; b.onclick = () => go(i); document.body.append(b); return { b, at, o: 0 }; });

  const ren = new T.WebGLRenderer({ canvas, antialias: true }), cam = new T.PerspectiveCamera(fov, 1, 0.1, 200);
  setup?.(ren);
  let W, H; const size = () => { W = innerWidth; H = innerHeight; ren.setPixelRatio(Math.min(devicePixelRatio, 2)); ren.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); };
  addEventListener('resize', size); size();
  let mx = 0, my = 0, px = 0, py = 0, last = 0, cur, at = -1, seen = 0;
  addEventListener('pointermove', (e) => { mx = e.clientX / W - 0.5; my = e.clientY / H - 0.5; });
  const ray = new T.Raycaster(), hit = (e) => { ray.setFromCamera({ x: e.clientX / W * 2 - 1, y: 1 - e.clientY / H * 2 }, cam); const h = ray.intersectObjects(picks, true)[0]; let o = h?.object; while (o && o.userData.s === undefined) o = o.parent; return o?.userData.s; };
  document.addEventListener('click', (e) => { if (e.target.closest('a,button,article')) return; const s = hit(e); if (s !== undefined) go(s); });
  const v = V(), look = V();
  /* Labels follow their objects and slide apart when two would overlap. */
  function labels(dt, on) {
    btns.forEach((L) => { L.b.classList.toggle('on', on); if (!on) return; L.w ||= L.b.offsetWidth; v.copy(typeof L.at === 'function' ? L.at() : L.at).project(cam); L.x = clamp((v.x + 1) / 2 * W, L.w / 2 + 8, W - L.w / 2 - 8); L.y = (1 - v.y) / 2 * H; });
    if (!on) return;
    const done = [];
    [...btns].sort((a, b) => a.y - b.y).forEach((L) => {
      let y = L.y; done.forEach((D) => { if (Math.abs(D.x - L.x) < (D.w + L.w) / 2 + 5 && Math.abs(D.f - y) < 36) y = D.f + 36; });
      L.f = y; done.push(L); L.o = mix(L.o, y - L.y, still ? 1 : 1 - Math.exp(-dt * 8));
      L.b.style.transform = `translate(${L.x.toFixed(1)}px,${(L.y + L.o).toFixed(1)}px) translate(-50%,-50%)`;
    });
  }
  function frame(ms) {
    const dt = clamp((ms - last) / 1000, 0, 0.1); last = ms; const t = ms / 1000, q = track(steps), n = Math.round(q);
    px += (mx - px) * Math.min(1, dt * 4); py += (my - py) * Math.min(1, dt * 4);
    const i = Math.min(poses.length - 2, Math.floor(q)), e = smooth((q - i - 0.12) / 0.76), P = typeof poses[i] === 'function' ? poses[i](t) : poses[i], Q = typeof poses[i + 1] === 'function' ? poses[i + 1](t) : poses[i + 1];
    const goal = P.map((a, k) => mix(a, Q[k], e)); // azimuth, elevation, distance, look x, y, z
    if (!cur || still) cur = goal; else { const k = 1 - Math.exp(-dt * 4.2); cur = cur.map((a, j) => mix(a, goal[j], k)); }
    const az = cur[0] + px * 0.3 + (still ? 0 : Math.sin(t * 0.22) * 0.05), el = clamp(cur[1] + py * 0.14, -0.2, 1.5), d = cur[2] * (small ? 1.75 : Math.max(1, 1.5 / cam.aspect));
    look.set(cur[3], cur[4], cur[5]);
    cam.position.set(Math.sin(az) * Math.cos(el) * d, Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d).add(look); cam.lookAt(look);
    cam.setViewOffset(W, H, small ? 0 : -shift * W, small ? H * 0.17 : 0, W, H);
    if (n !== at) { arts.forEach((a, k) => a.classList.toggle('on', k === n)); menu.forEach((a, k) => k === n ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); if (small) index.scrollTo({ left: menu[n].offsetLeft - 40, behavior: 'smooth' }); at = n; }
    menu.forEach((a, k) => a.style.setProperty('--f', clamp(q - k + 1)));
    update(still ? 0 : t, still ? 0 : dt, q, n, cam);
    ren.render(scene, cam);
    if (!small) labels(dt, n === 0 && q < 0.35);
    if (++seen === 3) stage.classList.remove('init'); // the first text appears at once, later ones fade
    requestAnimationFrame(frame);
  }
  const h = stations.findIndex(([id]) => '#' + id === location.hash); if (h > 0) go(h);
  history.scrollRestoration = 'manual';
  requestAnimationFrame(frame);
}
