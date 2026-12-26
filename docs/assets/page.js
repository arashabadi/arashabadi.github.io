// Every page except the homepage: the robot on the line is the reader's place mark.
import { still, clamp, run } from './world.js';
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
  const progress = () => clamp(scrollY / max());
  const mirza = wakeMirza({
    stops, progress,
    goTo: (p, behavior = still ? 'instant' : 'smooth') => scrollTo({ top: p * max(), behavior }),
    says: () => { if (!guide) return line; let k = 0; stops.forEach((s, i) => { if (s.at() <= progress() + .01) k = i; }); return cut(stops[k].name); }
  });

  const size = () => mirza.layout(); await document.fonts?.ready; size(); addEventListener('resize', size); addEventListener('load', size);
  let T = 0; run((dt) => { T += still ? 0 : dt; mirza.update(dt, T); });
}
if (!document.body.classList.contains('home-page')) start();
