export const verbs = [
  ['Study', 'immune systems', 'Resident-memory B cells and iBALT in influenza, plus regulatory T-cell metabolism in cancer and obesity.'],
  ['Compute', 'across scales', 'Single-cell and spatial biology, including Xenium, supported by reproducible bioinformatics, machine learning, and agentic AI.'],
  ['Build', 'and communicate', 'Lab robotics, 3D printing, educational tools, scientific writing, and visual design.'],
  ['Explore', 'life beyond the lab', 'Running, time in nature, pickleball, miniature art, mathematics, and hands-on experiments.']];
export const about = 'I am a PhD student at UAB studying immune biology with spatial and computational methods, especially where the work can inform vaccines and immunotherapy.';
export const papers = [
  ['Clinical Epigenetics, 2025', 'DNA methylation and machine learning: challenges and perspective toward enhanced clinical diagnostics', 'https://link.springer.com/article/10.1186/s13148-025-01967-0'],
  ['Genes, 2022', 'Correlation of NTRK1 Downregulation with Low Levels of Tumor-Infiltrating Immune Cells and Poor Prognosis of Prostate Cancer Revealed by Gene Network Analysis', 'https://www.mdpi.com/2073-4425/13/5/840']];
export const projects = [
  ['Lab protocol', 'Reproducible computing, single-cell analysis, and COMET imaging.', 'https://arashabadi.github.io/lab/'],
  ['PATOQ Book', 'A learning resource across bioinformatics, data science, and machine learning.', 'https://arashabadi.github.io/patoq/'],
  ['CellRank 2 Learning Lab', 'How neighborhood graphs become directional transitions, macrostates, and fate probabilities.', 'https://arashabadi.github.io/cellrank2-learning-lab/'],
  ['Mouse Lung Explorer', 'A 3D mouse lung reference with a section plane you can position.', 'https://arashabadi.github.io/mlung3d/']];
export const links = [['Contact card', 'https://arashabadi.github.io/connect.html'], ['GitHub', 'https://github.com/arashabadi'], ['LinkedIn', 'https://www.linkedin.com/in/arashbagherabadi']];

export const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
export const linkRow = () => `<p class="links">${links.map(([n, u]) => `<a href="${u}">${n}</a>`).join('')}</p>`;
export const paperList = () => papers.map(([m, t, u]) => `<a class="item" href="${u}"><small>${m}</small><b>${t}</b></a>`).join('');
export const projectList = () => projects.map(([n, d, u]) => `<a class="item" href="${u}"><b>${n}</b><span>${d}</span></a>`).join('');

/* Continuous step index from scroll: 0 = first step centred, 1 = second ... */
export function track(steps) {
  const probe = innerHeight / 2;
  const mids = steps.map((s) => { const r = s.getBoundingClientRect(); return r.top + r.height / 2; });
  if (scrollY <= 0) return 0;
  if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) return steps.length - 1;
  for (let i = 0; i < mids.length - 1; i++) if (probe < mids[i + 1]) return i + clamp((probe - mids[i]) / (mids[i + 1] - mids[i]));
  return steps.length - 1;
}
const names = [['1-cell', 'One cell'], ['2-depth', 'Focal depth'], ['3-machine', 'The machine'], ['4-type', 'Pure type'], ['5-strider', 'Strider'], ['6-assembler', 'Assembler'], ['7-stack', 'The stack'], ['8-seven-blocks', 'Seven blocks']];
const bar = document.createElement('nav');
bar.id = 'switch';
bar.setAttribute('aria-label', 'Design concepts');
bar.innerHTML = names.map(([f, n], i) => `<a href="${f}.html" title="${n}" aria-label="Design ${i + 1}: ${n}" ${location.pathname.includes(f) ? 'aria-current="page"' : ''}>${i + 1}<span> ${n}</span></a>`).join('');
const css = document.createElement('style');
css.textContent = `#switch{position:fixed;z-index:99;right:1rem;bottom:1rem;display:flex;background:#fff;color:#111;border-radius:4px;overflow:hidden;font:600 13px/1 system-ui}
#switch a{color:inherit;text-decoration:none;padding:.8rem .9rem}#switch a[aria-current]{background:#111;color:#fff}#switch a:hover:not([aria-current]){background:#ddd}
#switch a:not([aria-current]) span{display:none}@media(max-width:800px){#switch span{display:none}#switch a{padding:.7rem .62rem}}`;
document.head.append(css);
document.body.append(bar);
