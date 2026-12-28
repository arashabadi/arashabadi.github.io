// Two gatherings of immune cells. A lymph node is a wedding: planned, every guest has a seat.
// An iBALT is a party: nobody planned it, it is messy, and it can still do the job.
// Everything is placed in blocks on the level of the tissue: k goes right, y goes up, the line is y = 0.
const TAU = Math.PI * 2, mix = (a, b, t) => a + (b - a) * t;
const FONT = "'Host Grotesk', sans-serif";

/* ---------- The lymph node ---------- */
export const NODE = { k: 22, y: -12.6, w: 17.6, h: 10.4 };
const tables = [[11.4, -9], [22, -7.7], [32.6, -9]];
const rim = Array.from({ length: 72 }, (_, i) => { // a bean with one dent, where the vessels meet it
  const a = i / 72 * TAU, dent = 3.4 * Math.exp(-(((a - TAU * .75) / .3) ** 2));
  return [NODE.k + NODE.w * Math.cos(a), NODE.y + NODE.h * Math.sin(a) + dent];
});
// kind 1 is a B cell, kind 2 is a T cell. An open seat waits for a guest.
export const seats = [];
tables.forEach(([k, y], n) => {
  for (const [count, r] of [[6, 1.75], [12, 3.3]]) {
    for (let i = 0; i < count; i++) {
      const a = i / count * TAU + n * .26;
      seats.push({
        k: k + Math.cos(a) * r,
        y: y + Math.sin(a) * r,
        kind: 1,
        open: count === 12 && (i === 2 + n * 3 || (n === 1 && i === 10)),
      });
    }
  }
});
[-14.4, -16, -17.6, -19.2].forEach((y, row) => {
  for (let i = -8; i <= 8; i++) {
    const k = NODE.k + i * 1.6,
      inside = ((k - NODE.k) / (NODE.w - 1.6)) ** 2 + ((y - NODE.y) / (NODE.h - 1.5)) ** 2 < 1;
    if (inside && !(row > 1 && Math.abs(i) < 2)) {
      seats.push({ k, y, kind: 2, open: (row === 0 && (i === -5 || i === 3)) || (row === 2 && (i === -4 || i === 5)) });
    }
  }
});
const openSeats = seats.filter((s) => s.open);
// The last guests take their seats while Mirza walks by. u goes from 0 to 1
export function drawGuests({ x, C, z, at }, u, shown) {
  const n = openSeats.length,
    now = u * n,
    spot = (i) => [24.6 + i * 1.35, .62],
    dot = (kind, p, r) => {
      x.fillStyle = kind === 1 ? C.text : C.tee;
      x.beginPath();
      x.arc(...at(...p), z * r, 0, TAU);
      x.fill();
    };
  openSeats.forEach((s, i) => {
    s.open = i + 1 > now;
  });
  if (shown <= 0) return;
  x.save();
  x.globalAlpha = shown;
  openSeats.forEach((s, i) => {
    if (!s.open || i - now > 4.5) return;
    const t = Math.max(0, now - i), e = t * t * (3 - 2 * t), [k, y] = spot(Math.max(0, i - now));
    dot(s.kind, [mix(k, s.k, e), mix(y, s.y, e) + Math.sin(e * Math.PI) * 1.6], .5);
  });
  x.restore();
}

const smoothPath = (x, points, at) => {
  x.beginPath();
  points.forEach((p, i) => {
    const q = points[(i + 1) % points.length], middle = at((p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
    if (!i) {
      const l = points.at(-1);
      x.moveTo(...at((p[0] + l[0]) / 2, (p[1] + l[1]) / 2));
    }
    x.quadraticCurveTo(...at(...p), ...middle);
  });
  x.closePath();
};

export function drawNode(V, come) {
  const { x, C, T, z, still, at } = V, shown = come(NODE.k - 12);
  if (shown <= 0) return;
  x.save();
  x.globalAlpha = shown;
  smoothPath(x, rim, at);
  x.fillStyle = C.soft;
  x.fill();
  x.strokeStyle = C.stone;
  x.lineWidth = Math.max(2, z * .28);
  x.stroke();
  // Table tops
  for (const [k, y] of tables) {
    x.globalAlpha = shown * .5;
    x.strokeStyle = C.stone;
    x.lineWidth = 1;
    x.beginPath();
    x.arc(...at(k, y), z * 2.52, 0, TAU);
    x.stroke();
  }
  for (const kind of [1, 2]) {
    x.fillStyle = kind === 1 ? C.text : C.tee;
    x.beginPath();
    for (const s of seats) {
      if (s.kind === kind && !s.open) {
        const g = come(s.k - 4);
        if (g <= 0) continue;
        const [a, b] = at(s.k, s.y), r = z * .5 * g;
        x.moveTo(a + r, b);
        x.arc(a, b, r, 0, TAU);
      }
    }
    x.globalAlpha = 1;
    x.fill();
  }
  x.strokeStyle = C.stone;
  x.lineWidth = Math.max(1.2, z * .1);
  x.setLineDash([z * .26, z * .2]);
  x.beginPath();
  for (const s of seats) {
    if (s.open && come(s.k - 4) > .5) {
      const [a, b] = at(s.k, s.y);
      x.moveTo(a + z * .52, b);
      x.arc(a, b, z * .52, 0, TAU);
    }
  }
  x.stroke();
  x.setLineDash([]);
  tables.forEach(([k, y], n) => {
    const g = come(k - 2);
    if (g > 0) drawFdc(V, k, y, 1.05 * g, n + (still ? 0 : Math.sin(T * .6) * .05));
  });
  x.restore();
}
function drawFdc({ x, C, z, at }, k, y, size, turn) {
  x.strokeStyle = x.fillStyle = C.fdc;
  x.lineCap = "round";
  x.lineWidth = Math.max(1.4, z * .17);
  x.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = turn + i / 6 * TAU;
    x.moveTo(...at(k, y));
    x.lineTo(...at(k + Math.cos(a) * size, y + Math.sin(a) * size));
  }
  x.stroke();
  x.beginPath();
  x.arc(...at(k, y), z * .42 * size, 0, TAU);
  x.fill();
}

// An arch, straight strings of lights and a cake: everything is level and in its place
export function drawWedding(V, come, joy) {
  const { x, C, T, z, still, at } = V, line = Math.max(1.4, z * .11);
  x.save();
  x.lineCap = "round";
  for (const [from, to] of [[3, 17.6], [26.4, 41]]) {
    const g = come(from);
    if (g <= 0) continue;
    x.globalAlpha = g;
    x.strokeStyle = C.stone;
    x.lineWidth = line * 1.5;
    x.beginPath();
    for (const k of from < 10 ? [from] : [to]) {
      x.moveTo(...at(k, 0));
      x.lineTo(...at(k, 6.6));
    }
    x.stroke();
    x.lineWidth = line;
    const spans = 2, wide = (to - from) / spans;
    for (let s = 0; s < spans; s++) {
      const a = from + s * wide;
      x.beginPath();
      x.moveTo(...at(a, 6.4));
      x.quadraticCurveTo(...at(a + wide / 2, 3.6), ...at(a + wide, 6.4));
      x.stroke();
      for (let i = 1; i < 6; i++) {
        const u = i / 6,
          p = at(a + wide * u, 6.4 - 2.8 * 2 * u * (1 - u) - .35),
          on = still ? 1 : .72 + .28 * Math.sin(T * 1.6 + i + s);
        x.globalAlpha = g * on;
        x.fillStyle = C.fdc;
        x.beginPath();
        x.arc(...p, z * (.24 + joy * .1), 0, TAU);
        x.fill();
        x.globalAlpha = g * .13;
        x.beginPath();
        x.arc(...p, z * .75, 0, TAU);
        x.fill();
        x.globalAlpha = g;
      }
    }
  }
  const g = come(17);
  if (g > 0) {
    x.globalAlpha = g;
    x.strokeStyle = C.text;
    x.lineWidth = line * 2;
    x.beginPath();
    x.moveTo(...at(18, 0));
    x.lineTo(...at(18, 4.2));
    x.bezierCurveTo(...at(18, 8.2), ...at(26, 8.2), ...at(26, 4.2));
    x.lineTo(...at(26, 0));
    x.stroke();
    for (let i = 0; i <= 18; i++) { // leaves along the arch
      const u = i / 18,
        q = 1 - u,
        k = q ** 3 * 18 + 3 * q * q * u * 18 + 3 * q * u * u * 26 + u ** 3 * 26,
        y = q ** 3 * 4.2 + 3 * q * q * u * 8.2 + 3 * q * u * u * 8.2 + u ** 3 * 4.2;
      x.fillStyle = i % 3 ? C.cast.shirt : C.tee;
      const [a, b] = at(k, y);
      x.beginPath();
      x.ellipse(a, b, z * .52, z * .26, i * 2.1, 0, TAU);
      x.fill();
    }
  }
  const c = come(33);
  if (c > 0) { // the cake
    x.globalAlpha = c;
    x.fillStyle = C.stone;
    const box = (k, y, w, h) => {
      const [a, b] = at(k, y + h);
      x.beginPath();
      x.roundRect(a, b, w * z, h * z, z * .14);
      x.fill();
    };
    box(31, 1.5, 5, .3);
    box(31.5, 0, .3, 1.6);
    box(35.2, 0, .3, 1.6);
    x.fillStyle = C.text;
    box(31.9, 1.8, 3.2, 1.05);
    box(32.4, 2.85, 2.2, .85);
    box(32.9, 3.7, 1.2, .7);
    x.fillStyle = C.tee;
    box(31.9, 1.8, 3.2, .18);
    box(32.4, 2.85, 2.2, .16);
    box(32.9, 3.7, 1.2, .14);
  }
  x.restore();
}

// Cells leave the node in lymph, which joins the blood; blood brings them to the lung. The way is much shorter here
export function drawVessel(V, come, from, to) {
  const g = come(from), { x, C, T, z, still, at } = V;
  if (g <= 0) return;
  const y = (k, side) => -12.6 + Math.sin((k - from) / (to - from) * Math.PI) * 2.2 + side;
  x.save();
  x.globalAlpha = g;
  x.strokeStyle = C.stone;
  x.lineWidth = Math.max(1.6, z * .2);
  const half = (from + to) / 2;
  for (const [a, b, col] of [[from, half, C.stone], [half, to, C.mirza]]) {
    x.strokeStyle = col;
    for (const side of [-1.5, 1.5]) {
      x.beginPath();
      for (let i = 0; i <= 12; i++) {
        const k = mix(a, b, i / 12);
        i ? x.lineTo(...at(k, y(k, side))) : x.moveTo(...at(k, y(k, side)));
      }
      x.stroke();
    }
  }
  x.font = `600 ${Math.max(14, z * .8).toFixed(0)}px ${FONT}`;
  x.textAlign = "center";
  x.fillStyle = C.text;
  for (const [name, u] of [["Lymph", .3], ["Blood", .72]]) {
    x.fillText(name, ...at(mix(from, to, u), y(mix(from, to, u), 2.4)));
  }
  for (let i = 0; i < 9; i++) {
    const u = ((still ? 0 : T * .09) + i / 9) % 1, k = mix(from, to, u);
    x.globalAlpha = g * Math.min(1, u * 8, (1 - u) * 8);
    x.fillStyle = i % 3 ? C.text : C.tee;
    x.beginPath();
    x.arc(...at(k, y(k, Math.sin(i * 7) * .7)), z * .46, 0, TAU);
    x.fill();
  }
  x.restore();
}

/* ---------- The party ---------- */
// Crooked bunting, a mirror ball, a loud box and a tipped cup. o is where the lung begins.
export function drawParty(V, come, o, joy) {
  const { x, C, T, z, still, at } = V, line = Math.max(1.4, z * .11), g = come(o + 36);
  if (g <= 0) return;
  x.save();
  x.lineCap = "round";
  x.globalAlpha = g;
  x.strokeStyle = C.stone;
  x.lineWidth = line * 1.5;
  const pole = [o + 32.6, 7.3], sway = still ? 0 : Math.sin(T * 1.3) * .12;
  x.beginPath();
  x.moveTo(...at(o + 31.6, 0));
  x.lineTo(...at(...pole));
  x.moveTo(...at(o + 57, 0));
  x.lineTo(...at(o + 57.9, 5.4));
  x.stroke();
  const string = [pole, [o + 39, 4.6], [o + 43, 6.9], [o + 50, 4], [o + 57.9, 5.4]];
  x.lineWidth = line;
  x.beginPath();
  x.moveTo(...at(...pole));
  x.quadraticCurveTo(...at(...string[1]), ...at(...string[2]));
  x.quadraticCurveTo(...at(...string[3]), ...at(...string[4]));
  x.stroke();
  for (const half of [0, 2]) {
    for (let i = 1; i < 8; i++) { // flags, and two that fell off
      if ((half + i) % 7 === 5) continue;
      const u = i / 8,
        q = 1 - u,
        [a, b, c] = string.slice(half, half + 3),
        k = q * q * a[0] + 2 * q * u * b[0] + u * u * c[0],
        y = q * q * a[1] + 2 * q * u * b[1] + u * u * c[1],
        tilt = Math.sin(i * 5 + half) * .3 + sway;
      x.fillStyle = [C.text, C.tee, C.mirza][(i + half) % 3];
      x.beginPath();
      x.moveTo(...at(k - .5, y));
      x.lineTo(...at(k + .5, y));
      x.lineTo(...at(k + tilt, y - 1.25));
      x.fill();
    }
  }
  // The mirror ball
  const [bx, by] = at(o + 36 + sway * 2, 3.9), r = z * 1.15;
  x.strokeStyle = C.stone;
  x.beginPath();
  x.moveTo(...at(o + 35.6, 5.8));
  x.lineTo(bx, by);
  x.stroke();
  x.fillStyle = C.stone;
  x.beginPath();
  x.arc(bx, by, r, 0, TAU);
  x.fill();
  x.save();
  x.beginPath();
  x.arc(bx, by, r, 0, TAU);
  x.clip();
  for (let i = -3; i < 4; i++) {
    for (let j = -3; j < 4; j++) {
      const s = Math.sin(i * 12.9 + j * 78.2 + Math.floor(still ? 0 : T * 3));
      if (s > .1) {
        x.fillStyle = s > .8 ? C.mirza : C.text;
        x.globalAlpha = g * (.4 + s * .5);
        x.fillRect(bx + i * z * .36, by + j * z * .36, z * .3, z * .3);
      }
    }
  }
  x.restore();
  // The loud box
  const beat = still ? 0 : Math.max(0, Math.sin(T * 7)) * .12, [sx, sy] = at(o + 52.5, 0);
  x.save();
  x.translate(sx, sy);
  x.rotate(.05);
  x.fillStyle = C.mass;
  x.strokeStyle = C.stone;
  x.beginPath();
  x.roundRect(-z * 1.3, -z * 3.7, z * 2.6, z * 3.7, z * .2);
  x.fill();
  x.stroke();
  for (const [y, q] of [[1.2, .85], [2.8, .45]]) {
    x.fillStyle = C.text;
    x.beginPath();
    x.arc(0, -z * y, z * (q + beat), 0, TAU);
    x.fill();
    x.fillStyle = C.mass;
    x.beginPath();
    x.arc(0, -z * y, z * q * .45, 0, TAU);
    x.fill();
  }
  x.restore();
  // A cup on its side
  x.save();
  x.translate(...at(o + 40.4, .38));
  x.rotate(1.4);
  x.fillStyle = C.mirza;
  x.beginPath();
  x.moveTo(-z * .4, -z * .6);
  x.lineTo(z * .4, -z * .6);
  x.lineTo(z * .28, z * .5);
  x.lineTo(-z * .28, z * .5);
  x.fill();
  x.restore();
  if (joy > 0) {
    x.globalAlpha = joy * g;
    x.fillStyle = C.text;
    x.font = `600 ${z * 1.5}px ${FONT}`;
    for (let i = 0; i < 3; i++) {
      const u = ((still ? .3 : T * .4) + i / 3) % 1;
      x.globalAlpha = joy * (1 - u);
      x.fillText("♪", ...at(o + 53.6 + i * .8 + Math.sin(u * 6), 3.6 + u * 3));
    }
  }
  x.restore();
}
// Light from the mirror ball falls on the tissue
export function drawBeams(V, o, level, depth) {
  if (level < .02) return;
  const { x, C, T, still, at } = V, a0 = still ? 0 : T * .35;
  x.save();
  for (let i = 0; i < 6; i++) {
    const a = Math.sin(a0 + i * 1.7) * 1.05, k = o + 36 + Math.tan(a) * depth * .8;
    x.globalAlpha = level * .1;
    x.fillStyle = [C.tee, C.mirza, C.text][i % 3];
    x.beginPath();
    x.moveTo(...at(o + 36, 0));
    x.lineTo(...at(k - 1.6, -depth));
    x.lineTo(...at(k + 1.6, -depth));
    x.fill();
  }
  x.restore();
}

/* ---------- Pictures beside the papers and the projects ---------- */
// Two strands of DNA find each other, letter by letter. u goes from 0 to 1
const PAIR = { A: "T", T: "A", G: "C", C: "G" }, TOP_STRAND = [..."GATTACAGC"];
export function drawPairs({ x, C, T, z, still, at }, u, shown) {
  if (shown <= 0) return;
  const n = TOP_STRAND.length,
    now = u * n,
    mid = -8.4,
    k = (i) => 98 - (i - (n - 1) / 2) * 2.05,
    twist = (i, s) => s * (u >= 1 && !still ? Math.cos(T * 1.2 + i * .5) : 1);
  x.save();
  x.globalAlpha = shown;
  x.textAlign = "center";
  x.textBaseline = "middle";
  x.lineCap = "round";
  const strand = (s, col, upto) => {
    x.strokeStyle = col;
    x.lineWidth = z * .32;
    x.beginPath();
    for (let i = 0; i < upto; i++) {
      const p = at(k(i), mid + twist(i, s * 2.5));
      i ? x.lineTo(...p) : x.moveTo(...p);
    }
    x.stroke();
  };
  x.strokeStyle = C.stone;
  x.lineWidth = z * .14;
  x.beginPath();
  for (const i of [0, n - 1]) {
    x.moveTo(...at(k(i), 0));
    x.lineTo(...at(k(i), mid + twist(i, 2.5)));
  }
  x.stroke();
  strand(1, C.stone, n);
  strand(-1, C.tee, Math.floor(now));
  const tab = (i, s, letter, col, ink, drop = 0) => {
    const [a, b] = at(k(i), mid + twist(i, s * 1.25) - drop);
    x.fillStyle = col;
    x.beginPath();
    x.roundRect(a - z * .78, b - z * .95, z * 1.56, z * 1.9, z * .25);
    x.fill();
    x.fillStyle = ink;
    x.font = `700 ${Math.max(13, z * 1.05).toFixed(1)}px ${FONT}`;
    x.fillText(letter, a, b + z * .05);
  };
  TOP_STRAND.forEach((l, i) => {
    tab(i, 1, l, C.mass, C.text);
    const t = Math.min(1, now - i);
    if (t > 0) {
      x.globalAlpha = shown * t;
      tab(i, -1, PAIR[l], C.tee, "#10171c", (1 - t) * 4);
      x.globalAlpha = shown;
    }
  });
  x.restore();
}

// One cell after another chooses what it becomes
const FORK = [[-4.5, 9.6], [2.5, 12.9], [2.5, 6.3]],
  ENDS = [[10, 14.6], [10, 11.2], [10, 7.9], [10, 4.4]],
  ROOT = [-11, 9.6];
export function drawFate({ x, C, T, z, still, at }, shown) {
  if (shown <= 0) return;
  const P = ([k, y]) => at(50 + k, y),
    time = still ? 0 : T / 1.1,
    turn = Math.floor(time / 4),
    u = still ? 4 : time % 4,
    end = [1, 3, 0, 2, 3, 1, 2, 0][turn % 8],
    fork = FORK[1 + (end >> 1)],
    legs = [[ROOT, FORK[0]], [FORK[0], fork], [fork, ENDS[end]]];
  x.save();
  x.globalAlpha = shown;
  x.lineCap = "round";
  const road = (a, b, col, w) => {
      const p = P(a), q = P(b), m = (p[0] + q[0]) / 2;
      x.strokeStyle = col;
      x.lineWidth = z * w;
      x.beginPath();
      x.moveTo(...p);
      x.bezierCurveTo(m, p[1], m, q[1], ...q);
      x.stroke();
    },
    dot = (col, p, r) => {
      x.fillStyle = col;
      x.beginPath();
      x.arc(...p, r, 0, TAU);
      x.fill();
    };
  for (
    const [a, b] of [
      [ROOT, FORK[0]],
      [FORK[0], FORK[1]],
      [FORK[0], FORK[2]],
      ...ENDS.map((e, i) => [FORK[1 + (i >> 1)], e]),
    ]
  ) road(a, b, C.mass, .62);
  legs.forEach(([a, b], i) => {
    if (u > i) road(a, b, C.text, .42);
  });
  FORK.forEach((f) => {
    dot(C.ground, P(f), z * .72);
    x.strokeStyle = C.text;
    x.lineWidth = z * .2;
    x.stroke();
  });
  ENDS.forEach((e, i) => {
    const [a, b] = P(e), r = z * 1.05 * (i === end && u > 3 ? 1 + Math.sin(Math.min(1, u - 3) * Math.PI) * .35 : 1);
    x.fillStyle = [C.text, C.tee, C.stone, C.fdc][i];
    x.beginPath();
    if (i === 0) x.arc(a, b, r * .9, 0, TAU);
    else if (i === 1) x.roundRect(a - r * .85, b - r * .85, r * 1.7, r * 1.7, r * .3);
    else if (i === 2) x.ellipse(a, b, r * 1.15, r * .7, 0, 0, TAU);
    else {for (let j = 0; j < 14; j++) {
        const q = j % 2 ? r * .6 : r * 1.1, t = j / 14 * TAU;
        x[j ? "lineTo" : "moveTo"](a + Math.cos(t) * q, b + Math.sin(t) * q);
      }}
    x.fill();
  });
  if (u < 3) {
    const [a, b] = legs[Math.floor(u)], t = u % 1, m = (a[0] + b[0]) / 2, q = 1 - t;
    dot(
      C.mirza,
      P([q ** 3 * a[0] + 3 * q * t * m + t ** 3 * b[0], q * q * (1 + 2 * t) * a[1] + t * t * (3 - 2 * t) * b[1]]),
      z * .62,
    );
  }
  x.restore();
}

// A tiny house grows floor by floor. u goes from 0 to 1
export function drawHouse({ x, C, z, at }, o, u, shown) {
  if (shown <= 0) return;
  const n = 5, h = 1.45, w = 5.4, now = u * (n + 1);
  x.save();
  x.globalAlpha = shown;
  x.fillStyle = C.stone;
  x.fillRect(...at(o - 3.4, .2), z * 6.8, z * .2);
  for (let i = 0; i <= n; i++) {
    const t = Math.min(1, now - i);
    if (t <= 0) break;
    x.globalAlpha = shown * Math.min(1, t * 3);
    const y = i * h + (1 - t) ** 2 * 5, [a, b] = at(o - w / 2, y + h);
    if (i === n) {
      x.fillStyle = C.mirza;
      x.beginPath();
      x.moveTo(...at(o - w / 2 - .5, y));
      x.lineTo(...at(o, y + 2.2));
      x.lineTo(...at(o + w / 2 + .5, y));
      x.fill();
      break;
    }
    x.fillStyle = i % 2 ? C.tee : C.text;
    x.fillRect(a, b + 1, w * z, h * z - 2);
    for (let j = 0; j < 3; j++) {
      x.fillStyle = (i * 2 + j) % 3 && u > .4 ? C.fdc : C.ground;
      x.fillRect(...at(o - 1.75 + j * 1.5, y + 1.08), z * .55, z * .7);
    }
  }
  x.restore();
}

/* ---------- Small things ---------- */
export function drawVirus(x, C, px, py, r, turn = 0) {
  x.save();
  x.translate(px, py);
  x.rotate(turn);
  x.strokeStyle = x.fillStyle = C.mirza;
  x.lineCap = "round";
  x.lineWidth = r * .22;
  x.beginPath();
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * TAU;
    x.moveTo(Math.cos(a) * r * .6, Math.sin(a) * r * .6);
    x.lineTo(Math.cos(a) * r * 1.25, Math.sin(a) * r * 1.25);
  }
  x.stroke();
  x.beginPath();
  x.arc(0, 0, r * .74, 0, TAU);
  x.fill();
  x.fillStyle = C.ground;
  x.beginPath();
  x.arc(-r * .2, -r * .16, r * .15, 0, TAU);
  x.arc(r * .24, r * .14, r * .12, 0, TAU);
  x.fill();
  x.restore();
}
// A road sign where a new part of the story begins. down is for the part that hangs from the line.
export function drawSign({ x, C, z }, px, py, text, g, down) {
  if (g <= 0) return;
  const s = Math.max(15, z * .9), d = down ? -1 : 1;
  x.save();
  x.globalAlpha = g;
  x.font = `600 ${s.toFixed(1)}px ${FONT}`;
  const w = x.measureText(text).width + s * 1.3, h = s * 2, y = py - d * (s * 3.1 * g);
  x.strokeStyle = C.stone;
  x.lineWidth = Math.max(2, z * .2);
  x.beginPath();
  x.moveTo(px, py);
  x.lineTo(px, y);
  x.stroke();
  x.fillStyle = C.text;
  x.beginPath();
  x.roundRect(px - w * .2, y - h / 2, w, h, s * .3);
  x.fill();
  x.fillStyle = C.ground;
  x.textBaseline = "middle";
  x.fillText(text, px - w * .2 + s * .65, y + s * .06);
  x.restore();
}
