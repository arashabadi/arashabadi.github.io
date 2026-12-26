// Every page except the homepage: a living band above the title, and Mirza as the reader's place mark.
import { still, clamp, openField, fit, run } from './world.js';
import { wakeMirza } from './mirza.js';

async function start() {
  const path = location.pathname.split('/').pop(), title = document.querySelector('main h1')?.firstChild?.textContent.trim() || document.title;
  const guide = document.body.classList.contains('protocol-page');
  const lines = [[/publications/, 'Four papers so far. I keep the shelf in order.'], [/projects/, 'Take what you need. It is all meant to be used.'], [/blog/, 'The first notes are still being written.'], [/connect/, 'Write to Arash. I will keep the light on.']];
  const line = lines.find(([k]) => k.test(path))?.[1];
  const max = () => Math.max(1, document.documentElement.scrollHeight - innerHeight);
  const heads = [...document.querySelectorAll(guide ? 'main h2' : 'main h2.section-heading, .publication-feature h2')];
  const cut = (t) => t.length > 34 ? t.slice(0, 32).trimEnd() + '…' : t;
  const stops = [{ name: title, at: () => 0 }, ...heads.map((h) => { const s = h.closest('section[id]'); return { name: h.textContent.trim(), href: s ? '#' + s.id : h.id ? '#' + h.id : '', at: () => clamp((h.getBoundingClientRect().top + scrollY - 120) / max()) }; })];
  let field = null;
  const progress = () => clamp(scrollY / max());
  const mirza = wakeMirza({
    stops, progress,
    goTo: (p, behavior = still ? 'instant' : 'smooth') => scrollTo({ top: p * max(), behavior }),
    says: () => { if (!guide) return line; let k = 0; stops.forEach((s, i) => { if (s.at() <= progress() + .01) k = i; }); return cut(stops[k].name); },
    drop: (x, y) => field?.plant(x, y + scrollY), lift: (x, y) => field?.plant(x, y + scrollY)
  });

  let x, W, H, cv;
  if (!guide) {
    cv = document.createElement('canvas'); cv.className = 'band'; cv.setAttribute('aria-hidden', 'true'); document.body.prepend(cv);
    field = openField(() => [mirza.head()[0], H + 14]);
    field.word = title.split(' ')[0]; field.alive = true;
    addEventListener('click', (e) => { if (!e.target.closest('a,button,p,h1,h2,.ground,.site-menu,dialog')) { const b = cv.getBoundingClientRect(); field.plant(e.clientX - b.left, e.clientY - b.top); } });
  }
  const size = () => { mirza.layout(); if (cv && cv.clientWidth !== W) { [x, W, H] = fit(cv); field.build(0, 0, W, H, 3600); } };
  await document.fonts?.ready; size(); addEventListener('resize', size); addEventListener('load', () => mirza.layout());
  let T = 0;
  run((dt) => {
    T += still ? 0 : dt; mirza.update(dt, T);
    if (cv && cv.getBoundingClientRect().bottom > 0) { if (!still) field.tick(dt); x.clearRect(0, 0, W, H); field.draw(x); }
  });
}
if (!document.body.classList.contains('home-page')) start();
