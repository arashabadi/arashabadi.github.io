// The reading part of a protocol. Text scrolls, the picture stays beside it and changes with each step.
// In a page:  ::: {.scene}  with steps  :::: {.step fig="qc" v="0.4"}.  The pictures live in pictures.js.
import { PICTURES } from './pictures.js';
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

for (const scene of document.querySelectorAll('.scene')) {
  const steps = [...scene.querySelectorAll('.step')].filter((s) => PICTURES[s.dataset.fig]); if (!steps.length) continue;
  const side = document.createElement('div'); side.className = 'scene-picture';
  side.innerHTML = '<svg viewBox="0 0 600 430" role="group"></svg><p role="status"></p>'; scene.prepend(side); scene.classList.add('ready');
  const svg = side.firstChild, note = side.lastChild; let now = -1, held = false, moving = 0;
  // Every step keeps its own state, so going back shows what the reader left there
  const states = steps.map((step) => ({ v: +(step.dataset.v ?? .5), fig: PICTURES[step.dataset.fig], ...structuredClone(PICTURES[step.dataset.fig].start || {}) }));
  const draw = () => {
    const s = states[now], focus = document.activeElement?.closest?.('[data-act]')?.dataset.act; svg.innerHTML = s.fig.draw(s); svg.setAttribute('aria-label', s.fig.name);
    const words = s.fig.says(s); if (note.textContent !== words) note.textContent = words; side.classList.toggle('drags', !!s.fig.drag);
    if (focus !== undefined) svg.querySelector(`[data-act="${focus}"]`)?.focus({ preventScroll: true });
  };
  const act = (e) => { const id = e.target.closest?.('[data-act]')?.dataset.act; if (id === undefined) return false; states[now].fig.act(states[now], id); draw(); return true; };
  const point = (e) => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 600, (e.clientY - r.top) / r.height * 430]; };
  const drag = (e) => { const s = states[now]; s.fig.drag(s, ...point(e)); s.touched = true; draw(); };
  svg.addEventListener('click', act);
  svg.addEventListener('pointerdown', (e) => { if (e.button || e.target.closest('[data-act]') || !states[now].fig.drag) return; held = true; svg.setPointerCapture(e.pointerId); drag(e); });
  svg.addEventListener('pointermove', (e) => { if (held) drag(e); });
  for (const n of ['pointerup', 'pointercancel']) svg.addEventListener(n, () => { held = false; });
  svg.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && act(e)) return e.preventDefault();
    const d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], s = states[now]; if (d && s.fig.nudge) { e.preventDefault(); s.fig.nudge(s, ...d); draw(); }
  });
  const follow = () => {
    const line = innerHeight * (innerWidth < 1000 ? .78 : .6); let i = 0; steps.forEach((step, n) => { if (step.getBoundingClientRect().top < line) i = n; });
    if (i === now) return; now = i; steps.forEach((step, n) => step.classList.toggle('now', n === i)); draw();
    if (!still) { cancelAnimationFrame(moving); svg.animate([{ opacity: .25 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' }); }
  };
  let queued = false; const soon = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; follow(); }); } };
  addEventListener('scroll', soon, { passive: true }); addEventListener('resize', soon); follow();
}

// A question with answers. The right one is marked with .yes; every answer explains itself
for (const box of document.querySelectorAll('.check')) {
  const list = box.querySelector('ul'); if (!list) continue; const say = document.createElement('p'); say.className = 'check-says'; say.setAttribute('role', 'status'); box.append(say);
  for (const item of [...list.children]) {
    const yes = !!item.querySelector('.yes'), why = item.querySelector('.why'), text = why?.textContent || ''; why?.remove();
    const b = document.createElement('button'); b.type = 'button'; b.textContent = item.textContent.trim(); item.replaceChildren(b);
    b.addEventListener('click', () => { list.querySelectorAll('button').forEach((o) => o.removeAttribute('data-answer')); b.dataset.answer = yes ? 'yes' : 'no'; say.textContent = text; });
  }
}

// The run record: fill the lines, copy the text. Nothing leaves the page
for (const form of document.querySelectorAll('[data-run-record]')) {
  const out = form.querySelector('pre'), says = form.querySelector('[role="status"]'), fields = [...form.querySelectorAll('input, select')];
  const write = () => { out.textContent = fields.map((f) => `${f.name}: ${/[:#\[\]{}"']/.test(f.value) ? JSON.stringify(f.value.trim()) : f.value.trim()}`.trimEnd()).join('\n'); const left = fields.filter((f) => !f.value.trim()).length; says.textContent = left ? `${left} ${left === 1 ? 'line is' : 'lines are'} still empty.` : 'Complete. The next person can start from here.'; };
  form.addEventListener('input', write); write();
  form.querySelector('button').addEventListener('click', async (e) => { try { await navigator.clipboard.writeText(out.textContent); e.target.textContent = 'Copied'; } catch { getSelection().selectAllChildren(out); e.target.textContent = 'Selected. Copy it now'; } setTimeout(() => { e.target.textContent = 'Copy the record'; }, 1800); });
}
