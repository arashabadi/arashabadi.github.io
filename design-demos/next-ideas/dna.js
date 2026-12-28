// Three steps: pair the letters, find the place of a read, and tell a variant from an error.
const lab = document.querySelector('#lab'), hint = document.querySelector('#hint'), start = document.querySelector('#again');
const PAIR = { A: 'T', T: 'A', G: 'C', C: 'G' }, GENOME = [...'GATTACAGCTTGAC'], READ = [...'CAGCT'], HOME = 5, SPOT = 7; // SPOT: the column where every read has another letter
const READS = [[1, 9, 'T', [4, 'C']], [3, 9, 'T'], [5, 9, 'T'], [6, 8, 'T']]; // start, length, letter at SPOT, and one error of the machine
const say = (t) => { hint.textContent = t; }, make = (tag, cls, text) => { const e = document.createElement(tag); if (tag === 'button') e.type = 'button'; e.className = cls; e.textContent = text ?? ''; return e; };
const row = (n) => { const r = make('div', 'row'); r.style.setProperty('--n', n); return r; }, shake = (e) => { e.classList.remove('shake'); void e.offsetWidth; e.classList.add('shake'); };

function pairs() {
  const top = [...'GATTAC'], a = row(6), b = row(6), keys = make('div', 'keys'); let n = 0; say('Step 1 of 3. Which letter fits under the white one?');
  top.forEach((l) => { a.append(make('span', '', l)); b.append(make('span', 'none')); });
  const mark = () => [...a.children].forEach((e, i) => { e.className = i === n ? 'now' : ''; });
  for (const l of 'ATCG') { const k = make('button', '', l); k.setAttribute('aria-label', 'Letter ' + l); k.addEventListener('click', () => { if (n > 5) return; if (PAIR[top[n]] !== l) { shake(b); return say(`Not ${l}. A goes with T, and G goes with C.`); } b.children[n].className = 'good'; b.children[n].textContent = l; n++; mark(); if (n === 6) { say('Two strands. One molecule.'); setTimeout(align, 1300); } else say('Yes.'); }); keys.append(k); }
  mark(); lab.replaceChildren(a, b, keys);
}
function align() {
  const a = row(GENOME.length), b = row(GENOME.length), keys = make('div', 'keys'), last = GENOME.length - READ.length; let at = 0, done = false; b.className = 'row read'; say('Step 2 of 3. This short read was cut from the long one. Slide it to its place.');
  const draw = () => {
    a.replaceChildren(...GENOME.map((l) => make('span', '', l))); let ok = 0; b.replaceChildren(...GENOME.map((l, i) => { const r = READ[i - at], fits = r === l; if (r && fits) ok++; return make('span', r ? (fits ? 'good' : 'bad') : 'none', r); }));
    if (ok === READ.length && !done) { done = true; say('Every letter fits. This is called alignment.'); setTimeout(variant, 1900); } else if (!done) say(`${ok} of ${READ.length} letters fit. Keep sliding.`);
  };
  const move = (d) => { if (done) return; const to = Math.min(last, Math.max(0, at + d)); if (to !== at) { at = to; draw(); } };
  for (const [t, d, name] of [['←', -1, 'left'], ['→', 1, 'right']]) { const k = make('button', '', t); k.setAttribute('aria-label', 'Move the read ' + name); k.addEventListener('click', () => move(d)); keys.append(k); }
  let from = null; b.addEventListener('pointerdown', (e) => { from = [e.clientX, at]; b.setPointerCapture(e.pointerId); }); b.addEventListener('pointermove', (e) => { if (from) move(from[1] + Math.round((e.clientX - from[0]) / (b.clientWidth / GENOME.length)) - at); }); for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, () => { from = null; });
  lab.replaceChildren(a, b, keys); draw(); say('Step 2 of 3. This short read was cut from the long one. Slide it to its place.');
}
function variant() {
  const rows = [row(GENOME.length)]; GENOME.forEach((l) => rows[0].append(make('span', '', l))); let done = false; say('Step 3 of 3. Many reads, one place. Where do all of them disagree with the top row?');
  for (const [s, n, v, wrong] of READS) { const r = row(GENOME.length); GENOME.forEach((l, i) => {
    if (i < s || i >= s + n) return r.append(make('span', 'none')); const t = i === SPOT ? v : wrong?.[0] === i ? wrong[1] : l, k = make('button', '', t); k.setAttribute('aria-label', `Letter ${t}, position ${i + 1}`);
    k.addEventListener('click', () => { if (done) return; if (i === SPOT) { done = true; rows.slice(1).forEach((q) => { if (q.children[SPOT].tagName === 'BUTTON') q.children[SPOT].className = 'good'; }); rows[0].children[SPOT].className = 'now'; say('You found a variant! A difference, not yet a disease.'); start.hidden = false; start.textContent = 'Play again'; } else if (wrong?.[0] === i) { k.className = 'bad'; say('Only one read says so. That is probably an error of the machine.'); } else { shake(k); say('Here they agree with the top row.'); } }); r.append(k);
  }); rows.push(r); }
  lab.replaceChildren(...rows);
}
const rest = row(6); [...'ATCGAT'].forEach((l) => rest.append(make('span', '', l))); lab.append(rest); say('Every letter has a partner. Do you know them?');
start.addEventListener('click', () => { start.hidden = true; pairs(); });
