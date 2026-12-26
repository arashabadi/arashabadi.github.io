// Small games along the line. The page never locks: scrolling always walks on, a tap (or Space) plays.
// Each game has: enter, leave, step(dt), tap(point), draw(V). point is where the visitor tapped, in blocks, or null for the keyboard.
// a goes from 0 to 1 while Mirza stands at the game. Every game gets harder as it goes, ends quickly, and starts again with one tap.
import { drawPerson } from './figures.js';
import { drawVirus, openSeats } from './scenes.js';
const TAU = Math.PI * 2, R = Math.random, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const FONT = "'Host Grotesk', sans-serif", toward = (v, to, by) => v + clamp(to - v, -by, by);

// part of the line, place, how many blocks of scrolling the stop lasts, game
export const STOPS = [['C', 22, 14, 'wedding'], ['C', 105, 16, 'party'], ['D', 98, 14, 'dna'], ['G', 50, 14, 'fate'], ['F', 24, 24, 'run'], ['F', 70, 24, 'ball'], ['F', 126, 14, 'tower']];
export const PRIZES = ['castle', ...STOPS.map((s) => s[3])];
export const NET = 80, TOWER = 134;

export function makeGames({ still, say, won, height, best, shake }) {
  const games = {}, WAIT = .5; // seconds before a tap starts the next round
  // Keeps the best result. Returns a few words about it for Mirza
  const record = (name, n) => { const was = best.get(name) || 0; if (n > was) best.set(name, n); return n > was && was ? 'A new record!' : 'Best: ' + Math.max(n, was) + '.'; };
  // A short flash where something went right
  const pops = [], pop = (at, k, y, col, size = 1) => { if (!still) pops.push({ at, k, y, col, size, t: 0 }); };
  games.flash = (V, dt) => { const { x, z, C } = V; for (const p of pops) { p.t += dt * 2.6; const [a, b] = V.level[p.at](p.k, p.y), u = 1 - (1 - Math.min(1, p.t)) ** 3; x.save(); x.globalAlpha = Math.max(0, 1 - p.t); x.strokeStyle = x.fillStyle = C[p.col]; x.lineWidth = z * .16; x.beginPath(); x.arc(a, b, z * p.size * (.5 + u * 1.5), 0, TAU); x.stroke(); for (let i = 0; i < 8; i++) { const q = i / 8 * TAU + p.k, d = z * p.size * (.8 + u * 2.6); x.fillRect(a + Math.cos(q) * d - 2, b + Math.sin(q) * d - 2, 4, 4); } x.restore(); } for (let i = pops.length - 1; i >= 0; i--) if (pops[i].t > 1) pops.splice(i, 1); };
  // The score, the record next to it, and the tries that are left
  const score = ({ x, C, z }, [a, b], name, n, tries) => { const size = Math.max(24, z * 1.9); x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.font = `600 ${size.toFixed(0)}px ${FONT}`; x.fillStyle = C.text; x.fillText(n, a, b); const w = x.measureText(n).width, top = best.get(name) || 0; if (top) { x.font = `500 ${Math.max(13, size * .42).toFixed(0)}px ${FONT}`; x.fillStyle = C.stone; x.fillText('best ' + top, a + w + size * .3, b); } if (tries !== undefined) for (let i = 0; i < 3; i++) { x.fillStyle = i < tries ? C.mirza : C.mass; x.fillRect(a + i * 14, b + 9, 9, 9); } };
  const dot = (x, col, p, r) => { x.fillStyle = col; x.beginPath(); x.arc(...p, r, 0, TAU); x.fill(); };

  /* ---------- Wedding: every guest to the right seat ---------- */
  games.wedding = {
    a: 0, guests: [], fly: null, t: 0, joy: 0, clock: 0, live: false,
    enter() { if (!this.guests.length && openSeats.some((s) => s.open)) this.guests = openSeats.filter((s) => s.open).map((s) => s.kind).sort(() => R() - .5); },
    leave() { this.live = false; },
    tap(p) {
      if (this.fly) return true;
      if (!this.guests.length) { if (this.joy > .2) return false; openSeats.forEach((s) => { s.open = true; }); this.clock = 0; this.enter(); return true; }
      const free = openSeats.filter((s) => s.open), kind = this.guests[0]; let seat;
      if (!p) seat = free.find((s) => s.kind === kind); else seat = free.map((s) => [s, Math.hypot(s.k - p.k, s.y - p.y)]).filter((s) => s[1] < 3).sort((m, n) => m[1] - n[1])[0]?.[0];
      if (!seat) return false; this.live = true; this.fly = { seat, kind, t: 0, ok: seat.kind === kind }; return true;
    },
    step(dt) {
      this.t += dt; this.joy = Math.max(0, this.joy - dt * .16); if (this.live) this.clock += dt; const f = this.fly; if (!f) return; f.t += still ? 9 : dt / .32;
      if (f.t < (f.ok ? 1 : 2)) return; this.fly = null;
      if (!f.ok) { shake(3); this.clock += 2; } if (!f.ok) return say(f.kind === 1 ? 'Not there. B cells like round tables.' : 'Not there. T cells sit in rows.');
      f.seat.open = false; this.guests.shift(); if (!this.guests.length) { this.joy = 1; this.live = false; const n = Math.max(1, Math.round(this.clock)), was = best.get('wedding'); if (!was || n < was) best.set('wedding', n); say(`Everyone has a seat! ${n} seconds. ${was && n < was ? 'A new record!' : 'Best: ' + Math.min(n, was || n) + '.'}`, 5); won('wedding'); } else pop('C', f.seat.k, f.seat.y, 'fdc');
    },
    draw({ x, C, z, at }) {
      const g = this.a; if (g < .02) return; x.save(); x.globalAlpha = g;
      this.guests.forEach((kind, i) => { if (i > 4 || (i === 0 && this.fly)) return; const hop = still || i ? 0 : Math.abs(Math.sin(this.t * 4)) * .5; dot(x, kind === 1 ? C.text : C.tee, at(24.6 + i * 1.35, .62 + hop), z * (i ? .42 : .56)); });
      const f = this.fly; if (f) { const u = f.t > 1 ? 2 - f.t : f.t, e = smooth(u); dot(x, f.kind === 1 ? C.text : C.tee, at(mix(24.6, f.seat.k, e), mix(.62, f.seat.y, e) + Math.sin(e * Math.PI) * 1.6), z * .54); }
      x.restore();
    }
  };

  /* ---------- Party: antibodies against the virus ---------- */
  const LIMIT = 5; // every wave is longer and faster
  games.party = {
    a: 0, live: false, left: 0, sick: [], bugs: [], shots: [], wait: 0, homes: [], bases: [], over: '', joy: 0, wave: 1, total: 12,
    enter() { this.over = ''; this.wave = 1; this.reset(false); }, leave() { this.live = false; this.sick = []; this.shots = []; this.bugs = []; },
    reset(live) { this.live = live; this.total = 9 + this.wave * 3; this.left = live ? this.total : 1e9; this.sick = []; this.wait = .3; if (live) this.over = ''; },
    tap(p) {
      if (this.over) { if (this.since < WAIT) return true; this.wave = this.over === 'won' ? this.wave + 1 : 1; this.bugs = []; this.reset(true); return true; }
      const goal = p && p.y < -.5 ? p : this.bugs[0] && { k: this.bugs[0].k, y: this.bugs[0].y }; if (!goal) return false;
      if (this.shots.some((s) => s.t < .16)) return true; const base = this.bases.map((b) => [b, Math.hypot(b[0] - goal.k, b[1] - goal.y)]).sort((m, n) => m[1] - n[1])[0][0];
      this.shots.push({ from: base, to: [goal.k, goal.y], t: 0, hits: 0 }); return true;
    },
    step(dt) {
      this.since = (this.since || 0) + dt; this.joy = Math.max(0, this.joy - dt * .2); const pace = this.live ? 1.9 + this.wave * .4 + (this.total - this.left) * .08 : 1.1;
      this.wait -= dt; if (!this.over && this.wait < 0 && this.left > 0 && this.bugs.length < (this.live ? 5 + this.wave : 3) && this.homes.length) {
        const from = this.doors[Math.floor(R() * this.doors.length)], to = this.homes[Math.floor(R() * this.homes.length)]; this.bugs.push({ k: from[0], y: from[1], to, w: R() * 9 }); this.left--; this.wait = this.live ? Math.max(.25, 1.05 - this.wave * .11 - (this.total - this.left) * .02) : 1.6;
      }
      for (const b of this.bugs) { const d = Math.hypot(b.to[0] - b.k, b.to[1] - b.y); b.w += dt * 2; if (d < .4) { b.gone = true; if (this.live) { this.sick.push(b.to); shake(5); } } else { const v = pace * dt / d; b.k += (b.to[0] - b.k) * v + Math.sin(b.w) * dt * .8; b.y += (b.to[1] - b.y) * v + Math.cos(b.w * 1.3) * dt * .8; } }
      for (const s of this.shots) { s.t += dt; if (s.t > .22 && s.t < .6) for (const b of this.bugs) if (!b.gone && Math.hypot(b.k - s.to[0], b.y - s.to[1]) < 2.7) { b.gone = true; s.hits++; pop('C', b.k, b.y, s.hits > 1 ? 'fdc' : 'mirza', s.hits > 1 ? 1.5 : .9); if (!this.live && !this.over) this.reset(true); } }
      this.bugs = this.bugs.filter((b) => !b.gone); this.shots = this.shots.filter((s) => s.t < .7);
      if (this.live && this.sick.length >= LIMIT) { this.live = false; this.over = 'lost'; this.since = 0; this.bugs = []; say(`Too many got through. ${record('party', this.wave - 1)} Again?`, 5); }
      else if (this.live && !this.left && !this.bugs.length) { this.live = false; this.over = 'won'; this.since = 0; this.joy = 1; say(`Wave ${this.wave} is done! ${record('party', this.wave)} More?`, 5); won('party'); }
    },
    draw({ x, C, z, at, T }) {
      if (this.a < .02) return; x.save(); x.globalAlpha = this.a;
      for (const p of this.sick) { x.globalAlpha = this.a * .55; dot(x, C.mirza, at(...p), z * 1.35); } x.globalAlpha = this.a;
      for (const b of this.bugs) drawVirus(x, C, ...at(b.k, b.y), Math.max(8, z * .72), T + b.w);
      for (const s of this.shots) {
        const u = smooth(s.t / .22); x.strokeStyle = C.fdc; x.lineCap = 'round'; x.lineWidth = Math.max(2, z * .17); x.beginPath();
        for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, out = s.t > .22 ? smooth((s.t - .22) / .3) * 2.3 : .5, k = mix(s.from[0], s.to[0], u) + Math.cos(a) * out, y = mix(s.from[1], s.to[1], u) + Math.sin(a) * out, l = .45, ray = (b, d) => at(k + Math.cos(a + b) * d, y + Math.sin(a + b) * d); x.moveTo(...ray(Math.PI, l)); x.lineTo(...at(k, y)); x.moveTo(...ray(.7, l)); x.lineTo(...at(k, y)); x.lineTo(...ray(-.7, l)); } // small Y shapes
        x.globalAlpha = this.a * (1 - smooth((s.t - .4) / .3)); x.stroke();
      }
      x.globalAlpha = this.a; if (this.live) for (let i = 0; i < LIMIT; i++) { const [a, b] = at(96, -24.4); x.fillStyle = i < LIMIT - this.sick.length ? C.text : C.mirza; x.fillRect(a + i * 14, b, 9, 9); }
      x.restore();
    }
  };

  /* ---------- DNA: the letter that fits ---------- */
  const PAIR = { A: 'T', T: 'A', G: 'C', C: 'G' }, LETTERS = ['A', 'G', 'T', 'C'], LONG = 9;
  games.dna = {
    a: 0, top: [], n: 0, t: 0, miss: 0, bad: 0, done: 0, apart: 0, total: 0, live: false,
    enter() { this.total = 0; this.fresh(); this.miss = 0; }, leave() { this.live = false; },
    fresh() { this.top = Array.from({ length: LONG }, () => LETTERS[Math.floor(R() * 4)]); this.n = this.done = this.apart = 0; },
    letter() { return LETTERS[Math.floor(this.t / Math.max(.26, .7 - this.total * .016)) % 4]; },
    tap() {
      if (this.done) return true; if (this.apart) { if (this.apart > WAIT) { this.total = this.miss = 0; this.fresh(); this.live = true; } return true; } this.live = true;
      if (this.letter() === PAIR[this.top[this.n]]) { pop('D', 98 - (this.n - (LONG - 1) / 2) * 2.05, -9.6, 'tee'); this.n++; this.total++; this.t = R() * 9; if (this.n === LONG) { this.done = .01; if (this.total === LONG) won('dna'); } }
      else { this.bad = 1; this.miss++; shake(4); if (this.miss > 2) { this.apart = .01; this.live = false; say(`${this.total} ${this.total === 1 ? 'pair' : 'pairs'}. ${record('dna', this.total)} Again?`, 5); } else say(PAIR[this.top[this.n]] === 'T' || PAIR[this.top[this.n]] === 'A' ? 'A goes with T.' : 'G goes with C.'); }
      return true;
    },
    step(dt) { this.t += dt; this.bad = Math.max(0, this.bad - dt * 2.5); if (this.done && (this.done += dt) > 1.3) this.fresh(); if (this.apart) this.apart += dt; },
    draw({ x, C, z, at, T }, shown) {
      if (!this.top.length) this.fresh(); if (shown <= 0) return; x.save(); x.globalAlpha = shown; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineCap = 'round';
      const size = Math.max(13, z * 1.05), k = (i) => 98 - (i - (LONG - 1) / 2) * 2.05, twist = (i, s) => this.done && !still ? Math.cos(T * 1.6 + i * .5) * s : s, mid = -8.4, fall = smooth(this.apart / .7) * 5;
      const strand = (s, col, upto) => { x.strokeStyle = col; x.lineWidth = z * .32; x.beginPath(); for (let i = 0; i < upto; i++) { const p = at(k(i), mid + twist(i, s * 2.5) - (s < 0 ? fall : 0)); i ? x.lineTo(...p) : x.moveTo(...p); } x.stroke(); };
      x.strokeStyle = C.stone; x.lineWidth = z * .14; x.beginPath(); for (const i of [0, LONG - 1]) { x.moveTo(...at(k(i), 0)); x.lineTo(...at(k(i), mid + twist(i, 2.5))); } x.stroke(); strand(1, C.stone, LONG); strand(-1, C.tee, this.n);
      const tab = (i, s, letter, col, ink, drop = 0) => { const [a, b] = at(k(i), mid + twist(i, s * 1.25) - drop); x.fillStyle = col; x.beginPath(); x.roundRect(a - z * .78, b - z * .95, z * 1.56, z * 1.9, z * .25); x.fill(); x.fillStyle = ink; x.font = `700 ${size.toFixed(1)}px ${FONT}`; x.fillText(letter, a, b + size * .05); };
      this.top.forEach((l, i) => { tab(i, 1, l, i === this.n && this.a > .3 ? C.text : C.mass, i === this.n && this.a > .3 ? C.ground : C.text); if (i < this.n) tab(i, -1, PAIR[l], C.tee, '#10171c', fall); });
      if (this.a > .05 && this.n < LONG && !this.apart) { x.globalAlpha = shown * this.a; tab(this.n, -1 - this.bad * .35 * Math.sin(this.bad * 20), this.letter(), C.mirza, '#10171c'); }
      if (this.live || this.apart) { x.globalAlpha = shown * this.a; score({ x, C, z }, at(k(0) + .8, -14.8), 'dna', this.total, 3 - this.miss); }
      x.restore();
    }
  };

  /* ---------- Fate: choose what a cell becomes ---------- */
  // Points of the path, relative to the stop. Gates are forks 0, 1 and 2.
  const FORK = [[-4.5, 9.6], [2.5, 12.9], [2.5, 6.3]], ENDS = [[10, 14.6], [10, 11.2], [10, 7.9], [10, 4.4]], ROOT = [-11, 9.6], NEED = 6;
  const curve = ([a, b], [c, d], t) => { const m = (a + c) / 2, q = 1 - t; return [q ** 3 * a + 3 * q * q * t * m + 3 * q * t * t * m + t ** 3 * c, q ** 3 * b + 3 * q * q * t * b + 3 * q * t * t * d + t ** 3 * d]; };
  games.fate = {
    a: 0, gate: [0, 0, 0], u: 0, way: [], want: 1, good: 0, miss: 0, live: false, flash: 0, hit: 0, over: '', since: 0,
    enter() { this.next(); }, leave() { this.live = false; this.over = ''; this.good = this.miss = 0; },
    next() { this.u = 0; let w; do w = Math.floor(R() * 4); while (w === this.want); this.want = w; this.way = []; },
    tap(p) {
      if (this.over) { if (this.since > WAIT) { this.over = ''; this.good = this.miss = 0; this.live = true; this.next(); } return true; } this.live = true;
      let g = this.u < 1 ? 0 : this.way[0] === 0 ? 1 : 2; if (p) { const near = FORK.map((f, i) => [i, Math.hypot(50 + f[0] - p.k, f[1] - p.y)]).sort((m, n) => m[1] - n[1])[0]; if (near[1] < 3.4) g = near[0]; }
      this.gate[g] ^= 1; return true;
    },
    step(dt) {
      this.flash = Math.max(0, this.flash - dt * 1.6); this.since += dt; if (this.over || still) return; const was = Math.floor(this.u); this.u += dt * (this.live ? Math.min(2.4, .8 + this.good * .075) : .6); const now = Math.floor(this.u);
      if (now > was) {
        if (now === 1) this.way[0] = this.gate[0]; if (now === 2) this.way[1] = this.way[0] * 2 + this.gate[1 + this.way[0]];
        if (now === 3) { const ok = this.way[1] === this.want; this.flash = 1; this.hit = ok; this.end = this.way[1]; if (this.live) { if (ok) { this.good++; pop('G', 60, ENDS[this.end][1], 'tee', 1.3); if (this.good === NEED) won('fate'); } else { this.miss++; shake(5); } }
          if (this.miss > 2) { this.over = 'lost'; this.live = false; this.since = 0; say(`${this.good} ${this.good === 1 ? 'cell' : 'cells'} found the way. ${record('fate', this.good)} Again?`, 5); } this.next(); }
      }
    },
    draw({ x, C, z, at, T }, shown) {
      if (shown <= 0) return; const P = ([k, y]) => at(50 + k, y); x.save(); x.globalAlpha = shown; x.lineCap = 'round';
      const road = (a, b, on) => { const [p, q] = [P(a), P(b)], m = (p[0] + q[0]) / 2; x.strokeStyle = on ? C.text : C.mass; x.lineWidth = z * (on ? .42 : .62); x.beginPath(); x.moveTo(...p); x.bezierCurveTo(m, p[1], m, q[1], ...q); x.stroke(); };
      const roads = [[ROOT, FORK[0], 1], ...[0, 1].map((i) => [FORK[0], FORK[1 + i], this.gate[0] === i]), ...[0, 1, 2, 3].map((i) => [FORK[1 + (i >> 1)], ENDS[i], this.gate[1 + (i >> 1)] === i % 2])]; for (const on of [false, true]) roads.filter((r) => !!r[2] === on).forEach((r) => road(...r));
      FORK.forEach((f) => { dot(x, C.ground, P(f), z * .72); x.strokeStyle = C.text; x.lineWidth = z * .2; x.stroke(); });
      ENDS.forEach((e, i) => { const [a, b] = P(e), want = i === this.want && this.a > .3 && !this.over, r = z * 1.05; x.fillStyle = this.flash > 0 && this.end === i ? (this.hit ? C.tee : C.mirza) : [C.text, C.tee, C.stone, C.fdc][i]; x.beginPath(); if (i === 0) x.arc(a, b, r * .9, 0, TAU); else if (i === 1) x.roundRect(a - r * .85, b - r * .85, r * 1.7, r * 1.7, r * .3); else if (i === 2) x.ellipse(a, b, r * 1.15, r * .7, 0, 0, TAU); else { for (let j = 0; j < 14; j++) { const q = j % 2 ? r * .6 : r * 1.1, t = j / 14 * TAU; x[j ? 'lineTo' : 'moveTo'](a + Math.cos(t) * q, b + Math.sin(t) * q); } } x.fill(); if (want) { x.strokeStyle = C.mirza; x.lineWidth = z * .24; x.beginPath(); x.arc(a, b, r * (1.5 + (still ? 0 : Math.sin(T * 6) * .12)), 0, TAU); x.stroke(); } });
      if (this.a > .05 && !this.over) { const u = this.u % 1, leg = Math.floor(this.u), from = leg === 0 ? ROOT : leg === 1 ? FORK[0] : FORK[1 + this.way[0]], to = leg === 0 ? FORK[0] : leg === 1 ? FORK[1 + this.way[0]] : ENDS[this.way[1]]; if (to) { x.globalAlpha = shown * this.a; dot(x, C.mirza, P(curve(from, to, u)), z * .62); } }
      if (this.live || this.over) score({ x, C, z }, at(39, 13.4), 'fate', this.good, 3 - this.miss); x.restore();
    }
  };

  /* ---------- Run: hurdles, beside Arash ---------- */
  const COURSE = 150;
  games.run = {
    a: 0, on: false, wait: 1, d: 0, v: 0, ad: -2, av: 0, hop: 0, bars: [], streak: 0, trip: 0, level: 0, get live() { return this.on; }, over: '', since: 0,
    enter() { this.wait = 1.1; this.over = ''; this.on = false; this.d = this.v = this.av = 0; this.ad = -4; this.bars = []; }, leave() { this.on = false; this.over = ''; },
    start() { this.enter(); this.on = true; this.streak = 0; for (let k = 17; k < COURSE - 8; k += Math.max(9.5, 13 - this.level * .5) + R() * 9) { this.bars.push({ k }); if (this.level > 1 && R() < .22) this.bars.push({ k: k + 1.5 }); } },
    tap() { if (this.over) { if (this.since > WAIT) this.start(); return true; } return false; }, // otherwise Mirza jumps
    step(dt) {
      if (still) return; this.since += dt; this.trip = Math.max(0, this.trip - dt); if (!this.on && !this.over && (this.wait -= dt) < 0) this.start();
      const fast = this.on ? (this.trip > .45 ? 3 : 9.6 + Math.min(this.streak, 6) * .42) : 0, ahead = this.ad - this.d; this.v = toward(this.v, fast, dt * (fast < this.v && this.on ? 60 : 13));
      this.av = toward(this.av, this.on ? (ahead > 8 ? 9.4 : 10.4 + this.level * .3) : 0, dt * 11); const before = this.d; this.d += this.v * dt; this.ad += this.av * dt; this.hop = Math.max(0, this.hop - dt);
      for (const b of this.bars) {
        if (b.hit) b.down = Math.min(1, (b.down || 0) + dt * 5);
        if (!b.past && b.k <= this.d + .5 && b.k > before - 1) { if (height() < 1.15) { b.past = b.hit = true; this.trip = .8; this.streak = 0; shake(7); } else if (b.k < this.d - .5) { b.past = true; this.streak++; pop('F', 24 - .5, .4, this.streak > 4 ? 'mirza' : 'text', .6 + Math.min(this.streak, 8) * .06); } }
        if (!b.his && b.k - this.ad < 2.8) { b.his = true; this.hop = .62; }
      }
      if (this.on && (this.d >= COURSE || this.ad >= COURSE)) { this.on = false; this.since = 0; if (this.d >= this.ad) { this.over = 'won'; this.level++; say(`We won! ${this.level > 1 ? this.level + ' in a row. ' : ''}${record('run', this.level)} Again?`, 5); won('run'); } else { this.over = 'lost'; const near = this.ad - this.d < 3; this.level = 0; say(near ? 'So close! Again?' : 'Arash won. Again?', 5); } }
    },
    draw({ x, C, z, at, T, W }) {
      const g = this.a, here = (k) => 24 + k - this.d, V0 = (k, y) => at(k, y);
      // Trees pass by at half the speed
      for (let i = 0; i < 11; i++) { const k = -6 + (((i * 7.4 - this.d * .55) % 81.4) + 81.4) % 81.4, inside = k > 2 && k < 43 ? 1 : g, h = 4.4 + (i * 37 % 5) * .5; if (inside < .02) continue; x.save(); x.globalAlpha *= inside; drawTree(x, C, V0(k, 0), z, h, still ? 0 : Math.sin(T * .9 + i) * .12); x.restore(); }
      if (g < .02) return; x.save(); x.globalAlpha = g;
      for (const b of this.bars) { const k = here(b.k); if (k < -20 || k > 74) continue; const [a, c] = at(k, 0); x.save(); x.translate(a, c); x.rotate((b.down || 0) * 1.35); x.strokeStyle = C.stone; x.lineWidth = z * .2; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -z * 1.5); x.stroke(); x.fillStyle = b.hit ? C.mirza : C.text; x.fillRect(-z * .22, -z * 1.75, z * .44, z * .7); x.restore(); }
      const e = here(COURSE); if (e < 74) banner(x, z, C, at, e);
      const gap = clamp(this.ad - this.d, -17, 30), up = this.hop > 0 ? Math.sin((1 - this.hop / .62) * Math.PI) * 34 : 0, go = clamp(this.av / 8), fine = this.over === 'lost';
      drawPerson(x, C, ...at(24 + gap, 0), z * .082, { T, still, face: 1, side: true, ph: this.ad * .8, walk: go, lean: .1 * go, look: 1, happy: fine, hop: up, L: fine ? [2.5, 2.8] : [-.5 + Math.sin(this.ad * .8) * .6 * go, .9 * go], R: fine ? [2.5, 2.8] : [.5 + Math.sin(this.ad * .8) * .6 * go, 1.3 * go] });
      // How far each of them is, under the line
      if (this.on || this.over) { const [a, c] = at(24, -1.9), wide = Math.min(W * .4, 260), l = Math.min(a, W - wide - 24); x.fillStyle = C.stone; x.fillRect(l, c, wide, 2); x.fillStyle = C.text; x.fillRect(l + wide - 2, c - 6, 3, 14); for (const [d, col, s] of [[this.ad, C.tee, 9], [this.d, C.mirza, 11]]) { x.fillStyle = col; x.fillRect(l + clamp(d / COURSE) * wide - s / 2, c - s / 2 + 1, s, s); } }
      x.restore();
    }
  };

  /* ---------- Pickleball: early is long, late is short, just right is a smash ---------- */
  const GAME = 5, HOME = 8, HAND = [-8.1, 2.3], WINDOW = .27;
  games.ball = {
    a: 0, live: false, me: 0, he: 0, ax: HOME, shot: null, n: 0, swing: 9, hit: 9, rest: .6, auto: 0, level: 0, over: '', since: 0, smash: 0, lock: 0,
    enter() { this.live = false; this.me = this.he = 0; this.over = ''; this.shot = null; this.rest = .6; this.ax = HOME; }, leave() { this.enter(); this.a = 0; },
    place() { const s = this.shot; if (!s) return null; const u = s.t / s.dur; return [mix(s.from[0], s.to[0], u), Math.max(.4, mix(s.from[1], s.to[1], u) + 4 * u * (1 - u) * s.peak)]; },
    ready() { const s = this.shot; return !!s && s.by === 'he' && Math.abs(s.t - s.dur) < WINDOW; },
    strike(e) {
      const far = Math.abs(12.8 - this.ax) > Math.abs(3.4 - this.ax) ? 12.8 : 3.4; this.swing = 0; this.n++; const from = this.place(), kind = e < 0 ? 'long' : 'short'; this.same = kind === this.kind ? this.same + 1 : 0; this.kind = kind; this.smash = Math.abs(e) < .085 ? 1 : 0; if (this.live) pop('F', NET + from[0], from[1], this.smash ? 'mirza' : 'text', this.smash ? 1.5 : .7); if (this.smash && this.live) shake(5);
      this.shot = { by: 'me', from, t: 0, ...(this.smash ? { to: [far, 1.6], dur: .55, peak: 1.9 } : e < 0 ? { to: [12.8, 2], dur: 1.15, peak: 6 } : { to: [3.4, 1.8], dur: .8, peak: 3.6 }) };
    },
    tap(p) {
      if (this.over) { if (this.since > WAIT) { this.enter(); this.live = true; this.rest = .3; } return true; }
      if (!this.live) { this.live = true; this.me = this.he = 0; } if (this.lock > 0) return true; const s = this.shot; this.swing = 0; if (!s || s.by !== 'he') return true;
      const e = s.t - s.dur - (p?.touch ? .05 : 0); if (Math.abs(e) <= WINDOW) this.strike(e); else this.lock = .32; return true; // too early costs a moment
    },
    point(mine) {
      this.shot = null; this.rest = 1.15; if (!this.live) { say('Oops.', 1.4); return; } if (mine) this.me++; else this.he++; this.cheer = mine ? 1 : 0;
      if (this.me >= GAME || this.he >= GAME) { this.over = mine ? 'won' : 'lost'; this.since = 0; this.live = false; if (mine) { this.level++; say(`We won! ${this.level > 1 ? this.level + ' in a row. ' : ''}${record('ball', this.level)} Again?`, 5); won('ball'); } else { say(this.me === GAME - 1 ? 'So close! Again?' : 'Arash won. Again?', 5); this.level = 0; } }
    },
    step(dt) {
      if (still) return; this.since += dt; this.swing += dt; this.hit += dt; this.lock = Math.max(0, this.lock - dt); this.cheer = Math.max(0, (this.cheer || 0) - dt);
      if (this.over) return; const s = this.shot;
      if (!s) { this.ax = toward(this.ax, HOME, dt * 6); if ((this.rest -= dt) < 0) { this.n = 0; this.hit = 0; this.shot = { by: 'he', from: [this.ax - 1.3, 2.6], to: HAND, t: 0, dur: 1.45, peak: 4.6 }; } return; }
      s.t += dt;
      if (s.by === 'he') {
        this.ax = toward(this.ax, HOME, dt * 3); if (!this.live && s.t >= s.dur && ++this.auto % 5) return this.strike([-.12, .12, 0][this.auto % 3]); if (s.t > s.dur + (this.live ? WINDOW : .3)) this.point(false);
      } else {
        const legs = Math.max(3, 9.4 + this.level * .5 - this.n * .3); if (s.t > .15) this.ax = toward(this.ax, s.to[0] + .9, dt * legs);
        if (s.t >= s.dur && !s.passed) { if (Math.abs(s.to[0] + .9 - this.ax) <= 2.1 - Math.max(0, this.n - 8) * .14) { this.hit = 0; this.n++; this.shot = { by: 'he', from: this.place(), to: HAND, t: 0, dur: Math.max(.56, 1.22 - this.n * .035 - this.level * .05) * (this.same > 1 ? .66 : 1), peak: 2.6 + R() * 3 }; } else s.passed = true; }
        if (s.t > s.dur + .55) this.point(true);
      }
    },
    draw({ x, C, z, at }) { // the ball, its trail and the score. The net and Arash belong to the page
      if (this.a < .02) return; x.save(); const s = this.shot, p = this.place();
      if (p) { const col = this.ready() || (s.by === 'me' && this.smash) ? C.mirza : C.text; for (let i = 5; i >= 0; i--) { const back = { ...s, t: s.t - i * .028 }; if (back.t < 0) continue; const q = this.place.call({ shot: back }); x.globalAlpha = this.a * (i ? .32 - i * .05 : 1); dot(x, col, at(NET + q[0], q[1]), z * (i ? .3 : .42)); } }
      if (this.live || this.over) { x.globalAlpha = this.a; const size = Math.max(22, z * 1.7), [a, b] = at(NET, -2.4); x.font = `600 ${size.toFixed(0)}px ${FONT}`; x.textBaseline = 'middle'; x.textAlign = 'right'; x.fillStyle = C.mirza; x.fillText(this.me, a - size * .5, b); x.textAlign = 'left'; x.fillStyle = C.tee; x.fillText(this.he, a + size * .5, b); x.fillStyle = C.stone; x.fillRect(a - size * .16, b - 1, size * .32, 2); }
      x.restore();
    }
  };

  /* ---------- Tower: a tiny house, floor by floor ---------- */
  const FLOORS = 8, TALL = 1.25;
  games.tower = {
    a: 0, floors: [], t: 0, bits: [], over: '', since: 0, sure: 0, low: 0, get live() { return this.floors.length > 0 && !this.over; },
    enter() { if (this.over) this.fresh(); }, leave() {}, fresh() { this.floors = []; this.sure = this.low = 0; this.bits = []; this.over = ''; this.t = 0; },
    now() { const last = this.floors.at(-1) || { x: 0, w: 5.6 }; return { x: Math.sin(this.t * (1.5 + Math.min(20, this.floors.length) * .11)) * 6.2, w: last.w, last }; },
    tap() {
      if (this.over) { if (this.since > WAIT) this.fresh(); return true; } if (still) return false;
      const { x: c, w, last } = this.now(), first = !this.floors.length, d = first ? 0 : c - last.x, near = Math.abs(d) < .26, wide = near ? Math.min(5.6, w + (this.sure > 1 ? .5 : 0)) : w - Math.abs(d);
      if (wide < .35) { this.over = 'lost'; this.since = 0; const n = this.floors.length; this.floors.push({ x: c, w }); shake(9); say(`${n} ${n === 1 ? 'floor' : 'floors'}. ${record('tower', n)} Again?`, 5); return true; }
      if (!near) this.bits.push({ x: c + Math.sign(d) * wide / 2, w: Math.abs(d), n: this.floors.length, t: 0, side: Math.sign(d) });
      this.floors.push({ x: near ? (first ? c : last.x) : last.x + d / 2, w: wide, near: near && !first, t: 0 }); this.t = R() * 6; if (first) return true; this.sure = near ? this.sure + 1 : 0; const n = this.floors.length; if (near) pop('F', TOWER + last.x, (n - .5 - Math.max(0, n - FLOORS + 1)) * TALL, 'fdc', 1 + this.sure * .2); else shake(2); if (n === FLOORS) won('tower'); return true;
    },
    step(dt) { this.t += dt; this.since += dt; this.low = mix(this.low, Math.max(0, this.floors.length - FLOORS + 1), 1 - Math.exp(-dt * 8)); for (const f of this.floors) f.t = (f.t || 0) + dt; for (const b of this.bits) b.t += dt; this.bits = this.bits.filter((b) => b.t < 1.2); },
    draw({ x, C, z, at }, shown) {
      if (shown <= 0) return; x.save(); x.globalAlpha = shown; const lost = this.over === 'lost' ? this.since : 0, box = (c, w, n, col, turn = 0, fall = 0, slide = 0) => { n -= this.low; const [a, b] = at(TOWER + c + slide, Math.max(TALL / 2, (n + .5) * TALL - fall)); if (n < -.4) return [a, b, true]; x.save(); x.translate(a, b); x.rotate(turn); x.fillStyle = col; x.fillRect(-w * z / 2, -TALL * z / 2 + 1, w * z, TALL * z - 2); x.restore(); return [a, b]; };
      x.fillStyle = C.stone; { const [a, b] = at(TOWER - 3.4, .2); x.fillRect(a, b, z * 6.8, z * .2); }
      this.floors.forEach((f, i) => {
        const go = lost * (i + 1) * .5, [a, b, under] = box(f.x, f.w, i, f.near ? C.tee : C.text, Math.sin(i * 3 + 1) * Math.min(1.4, go), lost * lost * 9 * (i / 3), Math.sin(i * 5) * go);
        if (!lost && !under && f.w > .9) { x.fillStyle = f.t < .4 || (i * 7) % 3 === 0 ? C.fdc : C.ground; const n = Math.max(1, Math.floor(f.w / 1.5)); for (let j = 0; j < n; j++) x.fillRect(a + ((j + .5) / n - .5) * f.w * z - z * .22, b - z * .28, z * .44, z * .56); }
      });
      for (const b of this.bits) { x.globalAlpha = shown * (1 - b.t / 1.2); box(b.x, b.w, b.n, C.stone, b.side * b.t * 3, b.t * b.t * 16, b.side * b.t * 2); } x.globalAlpha = shown;
      if (this.live || this.over) score({ x, C, z }, at(TOWER + 5.2, 6.5), 'tower', this.floors.length - +(this.over === 'lost'));
      if (!this.over && this.a > .05) { x.globalAlpha = shown * this.a; const c = this.now(); box(c.x, c.w, this.floors.length + (this.floors.length ? .25 : .6), C.mirza); }
      x.restore();
    }
  };
  return games;
}

export function drawTree(x, C, [px, py], g, h, sway) {
  x.strokeStyle = C.stone; x.lineCap = 'round'; x.lineWidth = g * .42; x.beginPath(); x.moveTo(px, py - g * .2); x.lineTo(px, py - g * (h - 1.6)); x.moveTo(px, py - g * (h - 3)); x.lineTo(px + g * .9, py - g * (h - 2.1)); x.stroke();
  x.fillStyle = C.cast.sleeve; x.beginPath(); for (const [a, b, q] of [[0, .3, 1.5], [-1.1, -.7, 1.05], [1.15, -.6, 1.1]]) { x.moveTo(px + g * (a + sway + q), py - g * (h - .6 + b)); x.arc(px + g * (a + sway), py - g * (h - .6 + b), g * q, 0, TAU); } x.fill();
  x.fillStyle = C.cast.shirt; x.beginPath(); x.arc(px + g * (-.35 + sway), py - g * (h + .1), g * .85, 0, TAU); x.fill();
}
// The finish: a chequered banner between two posts
export function banner(x, z, C, at, k) {
  const [a, b] = at(k, 9.6), base = at(k, 0)[1]; x.fillStyle = C.stone; x.fillRect(a, b, z * .3, base - b); x.fillRect(a + z * 6.9, b, z * .3, base - b); x.fillStyle = '#f6f2ea'; x.fillRect(a, b, z * 7.2, z * 1.8); x.fillStyle = '#10171c';
  for (let i = 0; i < 12; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2) x.fillRect(a + i * z * .6, b + j * z * .6, z * .6, z * .6);
}
// Paper in the air after a win, in pixels
export function makePaper() {
  let bits = [];
  return {
    throw(px, py) { for (let i = 0; i < 80; i++) { const a = -Math.PI / 2 + (R() - .5) * 2.2, v = 260 + R() * 460; bits.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, r: R() * 6, n: i % 4 }); } },
    draw(x, C, dt) { for (const b of bits) { b.t += dt; b.vy += 620 * dt; b.vx *= 1 - dt * 1.2; b.x += b.vx * dt; b.y += b.vy * dt; x.save(); x.globalAlpha = clamp((2.4 - b.t) * 1.5); x.translate(b.x, b.y); x.rotate(b.r + b.t * 4); x.fillStyle = [C.text, C.tee, C.mirza, C.fdc][b.n]; x.fillRect(-5, -3 * Math.cos(b.t * 7 + b.r), 10, 6 * Math.cos(b.t * 7 + b.r)); x.restore(); } bits = bits.filter((b) => b.t < 2.4); }
  };
}
