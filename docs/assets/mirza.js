// Mirza, Arash's assistant. He walks the ground line, which is also a map of the page.
import { still, clamp, mix, smooth } from './world.js';

const body = `<g class="legs" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" fill="none"><path/><path/></g>
<g class="top"><path d="M22 12V6" stroke="currentColor" stroke-width="2.2"/><circle class="light" cx="22" cy="4.4" r="3" fill="var(--cell)"/><rect x="7" y="11" width="30" height="26" rx="7" fill="var(--mirza)"/><rect x="11.5" y="16.5" width="21" height="11.5" rx="5.75" fill="#10171c"/><g class="eyes" fill="#f4efe6"><rect x="16.6" y="19.6" width="2.9" height="5.2" rx="1.45"/><rect x="24.5" y="19.6" width="2.9" height="5.2" rx="1.45"/></g></g>`;

/* o.stops: [{ name, label, at() }] with at() from 0 to 1; o.progress(); o.goTo(p, behavior); o.says(state); o.drop(x, y); o.lift(x, y); o.tap(byKey) */
export function wakeMirza(o) {
  const g = document.createElement('div'); g.className = 'ground';
  g.innerHTML = `<div class="ground-line"></div><nav aria-label="Places on this page"></nav><p class="mirza-says" aria-hidden="true"></p><p class="sr" role="status"></p>
<div class="mirza" role="slider" tabindex="0" aria-label="Mirza. Move to another part of the page" aria-orientation="horizontal" aria-valuemin="0" aria-valuemax="100"><svg viewBox="0 0 44 50" aria-hidden="true">${body}</svg></div>`;
  document.body.append(g); document.body.classList.add('has-mirza');
  const $ = (s) => g.querySelector(s), el = $('.mirza'), say = $('.mirza-says'), top = $('.top'), eyes = $('.eyes'), light = $('.light'), legs = [...g.querySelectorAll('.legs path')], nav = $('nav');
  const M = { el, ground: g, x: 0, lift: 0, vy: 0, phase: 0, face: 1, mode: 'walk', idle: 0, go: 0, land: 0, sayX: 0, sayW: 0, note: '', noteFor: 0 };
  let W, pad, line, text = '', sayH = 0, now = -1, links = []; const P = { x: -999, y: -999 };
  const spot = (p) => pad + clamp(p) * (W - 2 * pad);
  M.head = () => [M.x, line - M.lift - 46];
  M.speak = (t, s = 4) => { M.note = t; M.noteFor = s; };
  M.announce = (t) => { $('.sr').textContent = t; };
  M.layout = () => {
    W = document.documentElement.clientWidth; pad = Math.max(30, W * .05); line = g.getBoundingClientRect().top + $('.ground-line').offsetTop; text = null;
    if (links.length !== o.stops.length) {
      nav.innerHTML = o.stops.map((s, i) => `<a href="${s.href || '#'}" data-i="${i}"><span></span></a>`).join(''); links = [...nav.children];
      links.forEach((a, i) => { a.firstChild.textContent = o.stops[i].label || o.stops[i].name; a.setAttribute('aria-label', o.stops[i].name); if (!o.stops[i].label) a.className = 'minor'; a.addEventListener('click', (e) => { e.preventDefault(); o.goTo(o.stops[i].at()); if (o.stops[i].href) history.replaceState(null, '', o.stops[i].href); }); });
    }
    links.forEach((a, i) => { a.style.left = spot(o.stops[i].at()) + 'px'; });
  };
  M.mark = (i) => links[i]?.classList.add('caught');
  M.setLight = (k) => light.setAttribute('r', (3 + k * 1.6).toFixed(2));
  const jump = (v = 430) => { M.idle = 0; if (still) return; M.mode = 'fall'; M.vy = v; };
  M.jump = jump;
  el.addEventListener('pointerdown', (e) => { e.preventDefault(); el.setPointerCapture?.(e.pointerId); M.mode = 'held'; M.moved = 0; M.vy = 0; M.from = [e.clientX, e.clientY]; M.off = e.clientX - M.x; });
  el.addEventListener('pointermove', (e) => {
    if (M.mode !== 'held') return;
    M.moved = Math.max(M.moved, Math.hypot(e.clientX - M.from[0], e.clientY - M.from[1])); if (M.moved < 5) return;
    const nx = clamp(e.clientX - M.off, 24, W - 24); M.phase += Math.abs(nx - M.x) / 7; if (nx !== M.x) M.face = Math.sign(nx - M.x); M.x = nx;
    M.lift = clamp(M.from[1] - e.clientY - 14, 0, line - 60);
    if (M.lift < 50) o.goTo(clamp((M.x - pad) / (W - 2 * pad)), 'instant'); else o.lift?.(M.x, line - M.lift - 22);
  });
  const release = () => {
    if (M.mode !== 'held') return;
    if (M.moved < 5) { M.mode = 'walk'; jump(); return o.tap?.(false); }
    M.mode = M.lift > 0 ? 'fall' : 'walk'; M.vy = 0; if (M.lift > 50) o.drop?.(M.x, line - M.lift - 25);
    if (o.settle) { const p = o.progress(); o.goTo(o.stops.map((k) => k.at()).reduce((x, y) => Math.abs(y - p) < Math.abs(x - p) ? y : x)); }
  };
  el.addEventListener('pointerup', release); el.addEventListener('pointercancel', release);
  const pace = (d) => {
    const p = o.progress(), s = o.stops.map((k) => k.at()), i = d > 0 ? s.findIndex((v) => v > p + .004) : s.findLastIndex((v) => v < p - .004);
    o.goTo(i < 0 ? (d > 0 ? 1 : 0) : s[i]);
  };
  addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.target.closest?.('input,textarea,select,[contenteditable],pre') || document.body.classList.contains('menu-open')) return;
    const on = e.target === el;
    if (e.key === 'ArrowRight' && (on || o.arrows)) pace(1); else if (e.key === 'ArrowLeft' && (on || o.arrows)) pace(-1);
    else if (on && (e.key === 'Enter' || e.key === ' ')) { jump(); o.tap?.(true); }
    else if (on && e.key === 'Home') o.goTo(0); else if (on && e.key === 'End') o.goTo(1); else return;
    e.preventDefault();
  });
  addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') { P.x = e.clientX; P.y = e.clientY; } }, { passive: true });

  M.update = (dt, T) => {
    const p = o.progress(), goal = spot(p), before = M.x;
    if (M.first === undefined) { M.first = 1; M.x = goal; }
    if (M.mode === 'fall') { M.vy -= 1500 * dt; M.lift += M.vy * dt; if (M.lift <= 0) { M.lift = 0; M.land = 1; M.mode = 'walk'; } }
    if (M.mode === 'walk') M.x += still ? goal - M.x : clamp((goal - M.x) * (1 - Math.exp(-dt * 8)), -1500 * dt, 1500 * dt);
    const v = M.x - before; if (M.mode === 'walk' && Math.abs(v) > .05) { M.phase += Math.abs(v) / 6.5; M.face = Math.sign(v); }
    M.go = mix(M.go, M.mode === 'walk' && !still ? clamp(Math.abs(v) / dt / 90) : 0, .3);
    M.idle = M.go > .05 || M.mode !== 'walk' ? 0 : M.idle + dt; M.land *= Math.exp(-dt * 9);
    const sit = smooth((M.idle - 20) / .8) * 6, air = M.lift > 2, bob = Math.abs(Math.sin(M.phase)) * 1.8 * M.go, low = sit + M.land * 5;
    legs.forEach((l, k) => {
      const a = M.phase + k * Math.PI, hx = k ? 27.5 : 16.5, fx = air ? Math.sin(T * 9 + k * 2) * 2.5 : Math.sin(a) * 6 * M.go * M.face + (k ? 1 : -1) * low * .6, fy = air ? 1.5 : -Math.max(0, Math.cos(a)) * 4 * M.go;
      l.setAttribute('d', `M${hx} ${34 + low - bob}L${(hx + fx).toFixed(1)} ${(47.6 + fy).toFixed(1)}`);
    });
    top.setAttribute('transform', `translate(0 ${(low - bob).toFixed(1)}) rotate(${(M.go * M.face * 5).toFixed(1)} 22 37)`);
    const near = M.go < .1 && P.x > -900, ex = near ? clamp((P.x - M.x) / 160, -1, 1) * 3.4 : M.face * 3.2 * clamp(M.go + .3), ey = near ? clamp((P.y - line + M.lift) / 300, -1, 0) * 1.6 : 0, blink = T % 4.1 < .12 ? .12 : 1;
    eyes.setAttribute('transform', `translate(${ex.toFixed(1)} ${(ey + 22.2 * (1 - blink)).toFixed(1)}) scale(1 ${blink})`);
    el.style.transform = `translate(${M.x.toFixed(1)}px,${(-M.lift).toFixed(1)}px)`;

    M.noteFor -= dt; const t = M.noteFor > 0 ? M.note : o.says(M) || '';
    if (t !== text) { text = t; say.textContent = t; }
    const left = M.x > W * .52, room = Math.round(((left ? M.x : W - M.x) - 48) / 6) * 6;
    if (room !== M.room) { M.room = room; say.style.setProperty('--room', Math.max(130, room) + 'px'); }
    M.sayW = say.offsetWidth; sayH = say.offsetHeight;
    M.sayX = clamp(left ? M.x - 36 - M.sayW : M.x + 36, 12, Math.max(12, W - M.sayW - 12));
    say.style.transform = `translate(${M.sayX.toFixed(1)}px,${(-sayH / 2).toFixed(1)}px)`;
    el.setAttribute('aria-valuenow', Math.round(p * 100));
    let i = 0; o.stops.forEach((s, k) => { if (s.at() <= p + .012) i = k; });
    if (i !== now && links.length) { now = i; el.setAttribute('aria-valuetext', o.stops[i].name); links.forEach((a, k) => k === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); }
  };
  M.layout(); return M;
}
