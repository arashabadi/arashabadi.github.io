// Four small games beside the story. Scrolling never starts one: the visitor opens it with a button and leaves by scrolling on.
// Each game has: enter, again, leave, step(dt), tap(point), draw(V). point is where the visitor tapped, in blocks, or null for the keyboard.
// a goes from 0 to 1 while the game is open. One round takes less than a minute.
// The first move teaches the game: time waits at cue, a place in blocks, until the visitor makes that move once.
import { drawPerson } from "../figures.js";
import { drawVirus } from "./scenes.js";
import { makeCourt } from "./court.js";
import { makeDna } from "./dna.js";
const TAU = Math.PI * 2,
  R = Math.random,
  clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
  mix = (a, b, t) => a + (b - a) * t,
  smooth = (t) => {
    t = clamp(t);
    return t * t * (3 - 2 * t);
  };
const FONT = "'Host Grotesk', sans-serif", toward = (v, to, by) => v + clamp(to - v, -by, by);

export const NET = 80;
// n and k: where Mirza stands. from and to: where the button shows. first and how: what to do, with a mouse and with a finger
export const GAMES = {
  party: {
    n: "C",
    k: 105,
    from: 95,
    to: 118,
    call: "help the party",
    first: ["Click this virus.", "Tap this virus."],
    how: ["Click the viruses before they settle.", "Tap the viruses before they settle."],
  },
  run: {
    n: "F",
    k: 24,
    from: 9,
    to: 42,
    call: "race Arash",
    first: ["Click or press Space. Mirza jumps.", "Tap anywhere. Mirza jumps."],
    how: ["Click or press Space to jump.", "Tap to jump."],
  },
  ball: {
    n: "F",
    k: 70,
    from: 60,
    to: 88,
    call: "play pickleball",
    how: ["Move with the mouse. Hold to load, let go to hit.", "Slide to move. Hold to load, let go to hit."],
    cues: {
      hold: ["Hold the button down.", "Hold your finger down."],
      more: ["Keep holding. More force!", "Keep holding. More force!"],
      go: ["Now let go!", "Now let go!"],
      less: ["Too much. Let go and try again.", "Too much. Let go and try again."],
    },
  },
  dna: { n: "D", k: 98, from: 88, to: 112, call: "read some DNA", how: ["", ""] },
};

export function makeGames({ still, say, won, height, shake }) {
  const games = {};
  // A short flash where something went right
  const pops = [],
    pop = (at, k, y, col, size = 1) => {
      if (!still) pops.push({ at, k, y, col, size, t: 0 });
    };
  games.flash = (V, dt) => {
    const { x, z, C } = V;
    for (const p of pops) {
      p.t += dt * 2.6;
      const [a, b] = V.level[p.at](p.k, p.y), u = 1 - (1 - Math.min(1, p.t)) ** 3;
      x.save();
      x.globalAlpha = Math.max(0, 1 - p.t);
      x.strokeStyle = x.fillStyle = C[p.col];
      x.lineWidth = z * .16;
      x.beginPath();
      x.arc(a, b, z * p.size * (.5 + u * 1.5), 0, TAU);
      x.stroke();
      for (let i = 0; i < 8; i++) {
        const q = i / 8 * TAU + p.k, d = z * p.size * (.8 + u * 2.6);
        x.fillRect(a + Math.cos(q) * d - 2, b + Math.sin(q) * d - 2, 4, 4);
      }
      x.restore();
    }
    for (let i = pops.length - 1; i >= 0; i--) if (pops[i].t > 1) pops.splice(i, 1);
  };
  // A mouse with its left button blinking, or a fingertip, exactly where the first move belongs
  const showMe = ({ x, C, z, T, at, finger }, p, a, side = 1) => {
    if (!p) return;
    const s = Math.max(17, z * 1.15),
      [px, py] = at(...p),
      on = T * 1.6 % 1 < .5,
      cx = px + side * s * 1.5,
      cy = py - s * 1.9,
      word = finger ? "Tap" : "Click";
    x.save();
    x.globalAlpha = a;
    x.lineCap = x.lineJoin = "round";
    x.strokeStyle = C.mirza;
    x.lineWidth = s * .13;
    x.beginPath();
    x.arc(px, py, s * (.8 + T * 1.6 % 1 * .9), 0, TAU);
    x.globalAlpha = a * (1 - T * 1.6 % 1);
    x.stroke();
    x.globalAlpha = a;
    x.font = `700 ${(s * .95).toFixed(0)}px ${FONT}`;
    const w = x.measureText(word).width + s * 2.3, l = side > 0 ? cx - s * .8 : cx - w + s * .8;
    x.fillStyle = C.text;
    x.beginPath();
    x.roundRect(l, cy - s * .95, w, s * 1.9, s * .5);
    x.fill();
    x.beginPath();
    x.moveTo(px + side * s * .9, cy + s * .8);
    x.lineTo(px + side * s * .35, cy + s * 1.45);
    x.lineTo(px + side * s * 1.7, cy + s * .8);
    x.fill();
    const ix = l + s * .95;
    x.strokeStyle = C.ground;
    x.fillStyle = C.mirza;
    if (finger) {
      x.beginPath();
      x.arc(ix, cy, s * (on ? .3 : .42), 0, TAU);
      x.fill();
      x.beginPath();
      x.arc(ix, cy, s * .6, 0, TAU);
      x.stroke();
    } else {
      if (on) {
        x.beginPath();
        x.roundRect(ix - s * .4, cy - s * .62, s * .4, s * .56, [s * .36, 0, 0, 0]);
        x.fill();
      }
      x.beginPath();
      x.roundRect(ix - s * .4, cy - s * .62, s * .8, s * 1.24, s * .38);
      x.moveTo(ix, cy - s * .62);
      x.lineTo(ix, cy - s * .06);
      x.moveTo(ix - s * .4, cy - s * .06);
      x.lineTo(ix + s * .4, cy - s * .06);
      x.stroke();
    }
    x.fillStyle = C.ground;
    x.textAlign = "left";
    x.textBaseline = "middle";
    x.fillText(word, ix + s * .85, cy + s * .05);
    x.restore();
  };
  const dot = (x, col, p, r) => {
    x.fillStyle = col;
    x.beginPath();
    x.arc(...p, r, 0, TAU);
    x.fill();
  };

  /* ---------- Party: antibodies against the virus ---------- */
  const LIMIT = 5; // every wave is longer and faster
  games.party = {
    a: 0,
    live: false,
    left: 0,
    sick: [],
    bugs: [],
    shots: [],
    wait: 0,
    homes: [],
    bases: [],
    over: "",
    joy: 0,
    wave: 1,
    total: 12,
    learn: true,
    cue: null,
    enter() {
      this.wave = 1;
      this.reset(true);
      if (this.learn) this.bugs = [{ k: 99, y: -10, w: 0, to: [99, -10], first: true }];
    },
    again() {
      this.wave = this.over === "won" ? this.wave + 1 : 1;
      this.reset(true);
    },
    leave() {
      this.live = false;
      this.over = "";
      this.sick = [];
      this.shots = [];
      this.bugs = [];
      this.cue = null;
    },
    reset(live) {
      this.live = live;
      this.total = 9 + this.wave * 3;
      this.left = live ? this.total : 0;
      this.sick = [];
      this.bugs = [];
      this.wait = .3;
      if (live) this.over = "";
    },
    tap(p) {
      if (!this.live) return true;
      const goal = p && p.y < -.5 ? p : this.bugs[0] && { k: this.bugs[0].k, y: this.bugs[0].y };
      if (!goal) return false;
      if (this.shots.some((s) => s.t < .16)) return true;
      const base =
        this.bases.map((b) => [b, Math.hypot(b[0] - goal.k, b[1] - goal.y)]).sort((m, n) => m[1] - n[1])[0][0];
      this.shots.push({ from: base, to: [goal.k, goal.y], t: 0, hits: 0 });
      return true;
    },
    step(dt) {
      this.since = (this.since || 0) + dt;
      this.joy = Math.max(0, this.joy - dt * .2);
      const pace = this.live ? 1.9 + this.wave * .4 + (this.total - this.left) * .08 : 1.1;
      const first = this.bugs.find((b) => b.first);
      this.cue = first ? [first.k, first.y] : null;
      if (!first) this.wait -= dt;
      if (
        !first && !this.over && this.wait < 0 && this.left > 0 && this.bugs.length < (this.live ? 5 + this.wave : 3) &&
        this.homes.length
      ) {
        const from = this.doors[Math.floor(R() * this.doors.length)],
          to = this.homes[Math.floor(R() * this.homes.length)];
        this.bugs.push({ k: from[0], y: from[1], to, w: R() * 9 });
        this.left--;
        this.wait = this.live ? Math.max(.25, 1.05 - this.wave * .11 - (this.total - this.left) * .02) : 1.6;
      }
      for (const b of this.bugs) {
        if (b.first) {
          b.w += dt;
          continue;
        }
        const d = Math.hypot(b.to[0] - b.k, b.to[1] - b.y);
        b.w += dt * 2;
        if (d < .4) {
          b.gone = true;
          if (this.live) {
            this.sick.push(b.to);
            shake(5);
          }
        } else {
          const v = pace * dt / d;
          b.k += (b.to[0] - b.k) * v + Math.sin(b.w) * dt * .8;
          b.y += (b.to[1] - b.y) * v + Math.cos(b.w * 1.3) * dt * .8;
        }
      }
      for (const s of this.shots) {
        s.t += dt;
        if (s.t > .22 && s.t < .6) {
          for (const b of this.bugs) {
            if (!b.gone && Math.hypot(b.k - s.to[0], b.y - s.to[1]) < 2.7) {
              b.gone = true;
              if (b.first) {
                this.learn = false;
                this.cue = null;
                say("Just like that!", 1.6);
              }
              s.hits++;
              pop("C", b.k, b.y, s.hits > 1 ? "fdc" : "mirza", s.hits > 1 ? 1.5 : .9);
            }
          }
        }
      }
      this.bugs = this.bugs.filter((b) => !b.gone);
      this.shots = this.shots.filter((s) => s.t < .7);
      if (this.live && this.sick.length >= LIMIT) {
        this.live = false;
        this.over = "lost";
        this.since = 0;
        this.bugs = [];
        say("Too many got through.", 5);
      } else if (this.live && !this.left && !this.bugs.length) {
        this.live = false;
        this.over = "won";
        this.since = 0;
        this.joy = 1;
        say(this.wave > 1 ? `Wave ${this.wave} is over, too!` : "Messy. But it worked!", 5);
        won("party");
      }
    },
    draw({ x, C, z, at, T, finger }) {
      if (this.a < .02) return;
      x.save();
      x.globalAlpha = this.a;
      for (const p of this.sick) {
        x.globalAlpha = this.a * .55;
        dot(x, C.mirza, at(...p), z * 1.35);
      }
      x.globalAlpha = this.a;
      for (const b of this.bugs) drawVirus(x, C, ...at(b.k, b.y), Math.max(8, z * .72), T + b.w);
      for (const s of this.shots) {
        const u = smooth(s.t / .22);
        x.strokeStyle = C.fdc;
        x.lineCap = "round";
        x.lineWidth = Math.max(2, z * .17);
        x.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = i / 6 * TAU,
            out = s.t > .22 ? smooth((s.t - .22) / .3) * 2.3 : .5,
            k = mix(s.from[0], s.to[0], u) + Math.cos(a) * out,
            y = mix(s.from[1], s.to[1], u) + Math.sin(a) * out,
            l = .45,
            ray = (b, d) => at(k + Math.cos(a + b) * d, y + Math.sin(a + b) * d);
          x.moveTo(...ray(Math.PI, l));
          x.lineTo(...at(k, y));
          x.moveTo(...ray(.7, l));
          x.lineTo(...at(k, y));
          x.lineTo(...ray(-.7, l));
        } // small Y shapes
        x.globalAlpha = this.a * (1 - smooth((s.t - .4) / .3));
        x.stroke();
      }
      showMe({ x, C, z, T, at, finger }, this.cue, this.a);
      x.globalAlpha = this.a;
      if (this.live) {
        for (let i = 0; i < LIMIT; i++) {
          const [a, b] = at(96, -24.4);
          x.fillStyle = i < LIMIT - this.sick.length ? C.text : C.mirza;
          x.fillRect(a + i * 14, b, 9, 9);
        }
      }
      x.restore();
    },
  };

  /* ---------- Run: hurdles, beside Arash ---------- */
  const COURSE = 150;
  games.run = {
    a: 0,
    open: false,
    learn: true,
    cue: null,
    on: false,
    wait: 1,
    d: 0,
    v: 0,
    ad: -2,
    av: 0,
    hop: 0,
    bars: [],
    streak: 0,
    trip: 0,
    level: 0,
    get live() {
      return this.on;
    },
    over: "",
    since: 0,
    enter() {
      this.open = true;
      this.wait = 1.1;
      this.over = "";
      this.on = false;
      this.d = this.v = this.av = 0;
      this.ad = -4;
      this.bars = [];
    },
    again() {
      this.enter();
      this.wait = .5;
    },
    leave() {
      this.open = this.on = false;
      this.over = "";
      this.cue = null;
    },
    start() {
      this.on = true;
      this.streak = 0;
      for (let k = 17; k < COURSE - 8; k += Math.max(9.5, 13 - this.level * .5) + R() * 9) {
        this.bars.push({ k });
        if (this.level > 1 && R() < .22) this.bars.push({ k: k + 1.5 });
      }
    },
    tap() {
      return !this.on;
    }, // false: Mirza jumps
    step(dt) {
      if (still) return;
      const next = this.on && this.learn && this.bars[0];
      this.cue = null;
      if (next && next.k - this.d < 2.7) {
        if (height() < .25) {
          this.cue = [24, 1.6];
          return;
        }
        this.learn = false;
        say("Just like that!", 1.4);
      } // wait for the first jump
      this.since += dt;
      this.trip = Math.max(0, this.trip - dt);
      if (this.open && !this.on && !this.over && (this.wait -= dt) < 0) this.start();
      const fast = this.on ? (this.trip > .45 ? 3 : 9.6 + Math.min(this.streak, 6) * .42) : 0, ahead = this.ad - this.d;
      this.v = toward(this.v, fast, dt * (fast < this.v && this.on ? 60 : 13));
      this.av = toward(this.av, this.on ? (ahead > 8 ? 9.4 : 10.4 + this.level * .3) : 0, dt * 11);
      const before = this.d;
      this.d += this.v * dt;
      this.ad += this.av * dt;
      this.hop = Math.max(0, this.hop - dt);
      for (const b of this.bars) {
        if (b.hit) b.down = Math.min(1, (b.down || 0) + dt * 5);
        if (!b.past && b.k <= this.d + .5 && b.k > before - 1) {
          if (height() < 1.15) {
            b.past = b.hit = true;
            this.trip = .8;
            this.streak = 0;
            shake(7);
          } else if (b.k < this.d - .5) {
            b.past = true;
            this.streak++;
            pop("F", 24 - .5, .4, this.streak > 4 ? "mirza" : "text", .6 + Math.min(this.streak, 8) * .06);
          }
        }
        if (!b.his && b.k - this.ad < 2.8) {
          b.his = true;
          this.hop = .62;
        }
      }
      if (this.on && (this.d >= COURSE || this.ad >= COURSE)) {
        this.on = false;
        this.since = 0;
        if (this.d >= this.ad) {
          this.over = "won";
          this.level++;
          say(this.level > 1 ? `We won! ${this.level} in a row.` : "We won!", 5);
          won("run");
        } else {
          this.over = "lost";
          const near = this.ad - this.d < 3;
          this.level = 0;
          say(near ? "So close!" : "Arash won.", 5);
        }
      }
    },
    draw({ x, C, z, at, T, W, finger }) {
      const g = this.a, here = (k) => 24 + k - this.d, V0 = (k, y) => at(k, y);
      // Trees pass by at half the speed
      for (let i = 0; i < 11; i++) {
        const k = -6 + (((i * 7.4 - this.d * .55) % 81.4) + 81.4) % 81.4,
          inside = k > 2 && k < 43 ? 1 : g,
          h = 4.4 + (i * 37 % 5) * .5;
        if (inside < .02) continue;
        x.save();
        x.globalAlpha *= inside;
        drawTree(x, C, V0(k, 0), z, h, still ? 0 : Math.sin(T * .9 + i) * .12);
        x.restore();
      }
      if (g < .02) return;
      x.save();
      x.globalAlpha = g;
      for (const b of this.bars) {
        const k = here(b.k);
        if (k < -20 || k > 74) continue;
        const [a, c] = at(k, 0);
        x.save();
        x.translate(a, c);
        x.rotate((b.down || 0) * 1.35);
        x.strokeStyle = C.stone;
        x.lineWidth = z * .2;
        x.beginPath();
        x.moveTo(0, 0);
        x.lineTo(0, -z * 1.5);
        x.stroke();
        x.fillStyle = b.hit ? C.mirza : C.text;
        x.fillRect(-z * .22, -z * 1.75, z * .44, z * .7);
        x.restore();
      }
      const e = here(COURSE);
      if (e < 74) banner(x, z, C, at, e);
      const gap = clamp(this.ad - this.d, -17, 30),
        up = this.hop > 0 ? Math.sin((1 - this.hop / .62) * Math.PI) * 34 : 0,
        go = clamp(this.av / 8),
        fine = this.over === "lost";
      drawPerson(x, C, ...at(24 + gap, 0), z * .082, {
        T,
        still,
        face: 1,
        side: true,
        ph: this.ad * .8,
        walk: go,
        lean: .1 * go,
        look: 1,
        happy: fine,
        hop: up,
        L: fine ? [2.5, 2.8] : [-.5 + Math.sin(this.ad * .8) * .6 * go, .9 * go],
        R: fine ? [2.5, 2.8] : [.5 + Math.sin(this.ad * .8) * .6 * go, 1.3 * go],
      });
      showMe({ x, C, z, T, at, finger }, this.cue, g);
      // How far each of them is, under the line
      if (this.on || this.over) {
        const [a, c] = at(24, -1.9), wide = Math.min(W * .4, 260), l = Math.min(a, W - wide - 24);
        x.fillStyle = C.stone;
        x.fillRect(l, c, wide, 2);
        x.fillStyle = C.text;
        x.fillRect(l + wide - 2, c - 6, 3, 14);
        for (const [d, col, s] of [[this.ad, C.tee, 9], [this.d, C.mirza, 11]]) {
          x.fillStyle = col;
          x.fillRect(l + clamp(d / COURSE) * wide - s / 2, c - s / 2 + 1, s, s);
        }
      }
      x.restore();
    },
  };

  games.ball = makeCourt({ still, say, won, shake });
  games.dna = makeDna({ still, say, won });
  return games;
}

// The court lies on both sides of the line, seen a little from above. The net stands across it
export function drawCourt({ x, C, z, at }, g) {
  if (g <= 0) return;
  const P = (k, y) => at(NET + k - y * .55, y),
    path = (...p) => {
      x.beginPath();
      p.forEach((q, i) => (i ? x.lineTo(...P(...q)) : x.moveTo(...P(...q))));
    },
    A = 1.15,
    B = -1.7,
    E = 11.6;
  x.save();
  x.lineJoin = "round";
  x.globalAlpha = g * .2;
  x.fillStyle = C.tee;
  path([-E, A], [E, A], [E, B], [-E, B]);
  x.fill();
  x.globalAlpha = g * .34;
  path([-3.4, A], [3.4, A], [3.4, B], [-3.4, B]);
  x.fill();
  x.globalAlpha = g;
  x.strokeStyle = C.stone;
  x.lineWidth = Math.max(1.4, z * .1);
  path([-E, A], [E, A], [E, B], [-E, B]);
  x.closePath();
  x.stroke();
  for (const k of [-3.4, 3.4]) {
    path([k, A], [k, B]);
    x.stroke();
  }
  x.restore();
}
export function drawNet({ x, C, z, at }, g) {
  if (g <= 0) return;
  const P = (d, y) => at(NET - d * .55, d + y), A = 1.35, B = -1.9, tall = 2.7;
  x.save();
  x.globalAlpha = g * .55;
  x.strokeStyle = C.stone;
  x.lineWidth = Math.max(1, z * .05);
  x.beginPath();
  for (let i = 0; i <= 7; i++) {
    const d = mix(A, B, i / 7);
    x.moveTo(...P(d, .25));
    x.lineTo(...P(d, tall));
  }
  for (let i = 1; i < 5; i++) {
    x.moveTo(...P(A, tall * i / 5));
    x.lineTo(...P(B, tall * i / 5));
  }
  x.stroke();
  x.globalAlpha = g;
  x.lineCap = "round";
  x.strokeStyle = C.text;
  x.lineWidth = Math.max(2.4, z * .24);
  x.beginPath();
  x.moveTo(...P(A, 0));
  x.lineTo(...P(A, tall));
  x.lineTo(...P(B, tall));
  x.lineTo(...P(B, 0));
  x.stroke();
  x.restore();
}

export function drawTree(x, C, [px, py], g, h, sway) {
  x.strokeStyle = C.stone;
  x.lineCap = "round";
  x.lineWidth = g * .42;
  x.beginPath();
  x.moveTo(px, py - g * .2);
  x.lineTo(px, py - g * (h - 1.6));
  x.moveTo(px, py - g * (h - 3));
  x.lineTo(px + g * .9, py - g * (h - 2.1));
  x.stroke();
  x.fillStyle = C.cast.sleeve;
  x.beginPath();
  for (const [a, b, q] of [[0, .3, 1.5], [-1.1, -.7, 1.05], [1.15, -.6, 1.1]]) {
    x.moveTo(px + g * (a + sway + q), py - g * (h - .6 + b));
    x.arc(px + g * (a + sway), py - g * (h - .6 + b), g * q, 0, TAU);
  }
  x.fill();
  x.fillStyle = C.cast.shirt;
  x.beginPath();
  x.arc(px + g * (-.35 + sway), py - g * (h + .1), g * .85, 0, TAU);
  x.fill();
}
// The finish: a chequered banner between two posts
export function banner(x, z, C, at, k) {
  const [a, b] = at(k, 9.6), base = at(k, 0)[1];
  x.fillStyle = C.stone;
  x.fillRect(a, b, z * .3, base - b);
  x.fillRect(a + z * 6.9, b, z * .3, base - b);
  x.fillStyle = "#f6f2ea";
  x.fillRect(a, b, z * 7.2, z * 1.8);
  x.fillStyle = "#10171c";
  for (let i = 0; i < 12; i++) {
    for (let j = 0; j < 3; j++) if ((i + j) % 2) x.fillRect(a + i * z * .6, b + j * z * .6, z * .6, z * .6);
  }
}
// Paper in the air after a win, in pixels
export function makePaper() {
  let bits = [];
  return {
    throw(px, py) {
      for (let i = 0; i < 80; i++) {
        const a = -Math.PI / 2 + (R() - .5) * 2.2, v = 260 + R() * 460;
        bits.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, r: R() * 6, n: i % 4 });
      }
    },
    draw(x, C, dt) {
      for (const b of bits) {
        b.t += dt;
        b.vy += 620 * dt;
        b.vx *= 1 - dt * 1.2;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        x.save();
        x.globalAlpha = clamp((2.4 - b.t) * 1.5);
        x.translate(b.x, b.y);
        x.rotate(b.r + b.t * 4);
        x.fillStyle = [C.text, C.tee, C.mirza, C.fdc][b.n];
        x.fillRect(-5, -3 * Math.cos(b.t * 7 + b.r), 10, 6 * Math.cos(b.t * 7 + b.r));
        x.restore();
      }
      bits = bits.filter((b) => b.t < 2.4);
    },
  };
}
