// How the story begins: Arash prints a small Mirza, crosses an ocean, and looks into a microscope.
// Inside the eyepiece is a lung. A virus comes, and one cell carries the news to the lymph node.
// k goes right and y goes up, in blocks. The line is y = 0. u goes from 0 to 1 while Mirza walks by.
import { MOUSTACHE } from "../helpers.js";
import { drawPerson } from "../figures.js";
import { drawVirus } from "./scenes.js";
const TAU = Math.PI * 2,
  clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
  mix = (a, b, t) => a + (b - a) * t,
  smooth = (t) => {
    t = clamp(t);
    return t * t * (3 - 2 * t);
  };
const FONT = "'Host Grotesk', sans-serif", lip = new Path2D(MOUSTACHE);
const tools = ({ x, z, at }) => ({
  box: (col, k, y, w, h, r = .2) => {
    const [a, b] = at(k, y + h);
    x.fillStyle = col;
    x.beginPath();
    x.roundRect(a, b, w * z, h * z, r * z);
    x.fill();
  },
  line: (col, wide, ...p) => {
    x.strokeStyle = col;
    x.lineWidth = wide * z;
    x.beginPath();
    p.forEach((q, i) => (i ? x.lineTo(...at(...q)) : x.moveTo(...at(...q))));
    x.stroke();
  },
  dot: (col, k, y, r) => {
    x.fillStyle = col;
    x.beginPath();
    x.arc(...at(k, y), r * z, 0, TAU);
    x.fill();
  },
});

/* ---------- The printer ---------- */
// A frame, a bed and a nozzle. It makes a Mirza out of thin layers, and the scroll is its motor
export const PRINTER = { k: 30, tall: 8.6 };
export function drawPrinter(V, u, g, hop = 0) {
  if (g <= 0) return;
  const { x, C, T, z, still, at } = V,
    { box, line, dot } = tools(V),
    K = PRINTER.k,
    tall = PRINTER.tall,
    done = u >= 1,
    high = .9 + tall * u;
  x.save();
  x.globalAlpha = g;
  x.lineCap = "round";
  x.lineJoin = "round";
  line(C.stone, .55, [K - 7, 0], [K - 7, 13.4], [K + 7, 13.4], [K + 7, 0]);
  box(C.mass, K - 5, .25, 10, .55, .15);
  box(C.stone, K - 5.6, 0, 11.2, .3, .1);
  // The print: one flat colour, cut off where the nozzle is now
  const s = tall / 49, [bx, by] = at(K, .8 + hop), size = s * z;
  x.save();
  x.beginPath();
  {
    const [a, b] = at(K - 7, high + hop);
    x.rect(a, b, 14 * z, (high + hop + 1) * z);
  }
  x.clip();
  x.translate(bx, by);
  x.scale(size, size);
  x.translate(-22, -49);
  x.strokeStyle = x.fillStyle = C.stone;
  x.lineWidth = 3.6;
  x.beginPath();
  x.moveTo(16.5, 34);
  x.lineTo(16.5, 47.4);
  x.moveTo(27.5, 34);
  x.lineTo(27.5, 47.4);
  x.stroke();
  x.lineWidth = 2.2;
  x.beginPath();
  x.moveTo(22, 12);
  x.lineTo(22, 6);
  x.stroke();
  x.fillStyle = done ? C.mirza : C.stone;
  x.beginPath();
  x.arc(22, 4.4, 3, 0, TAU);
  x.fill();
  const body = new Path2D();
  body.roundRect(7, 11, 30, 26, 7);
  x.fillStyle = C.tee;
  x.fill(body);
  x.save();
  x.clip(body);
  x.strokeStyle = C.ground;
  x.globalAlpha = g * .22;
  x.lineWidth = .5;
  x.beginPath();
  for (let y = 12.5; y < 37; y += 2) {
    x.moveTo(6, y);
    x.lineTo(38, y);
  }
  x.stroke();
  x.restore();
  x.fillStyle = "#10171c";
  x.beginPath();
  x.roundRect(11.5, 14.5, 21, 10.5, 5.25);
  x.fill();
  if (done) {
    const blink = !still && T % 3.4 < .13 ? .15 : 1;
    x.fillStyle = "#f4efe6";
    for (const e of [16.6, 24.5]) {
      x.beginPath();
      x.roundRect(e, 19.8 - 2.6 * blink, 2.9, 5.2 * blink, 1.4 * blink);
      x.fill();
    }
  }
  x.fillStyle = C.text;
  x.fill(lip);
  x.restore();
  // The nozzle runs from side to side, and rests in the corner when it is done
  const go = still || done ? (done ? 1 : 0) : Math.sin(u * 90),
    nk = done ? K + 5.4 : K + go * 2.9,
    ny = done ? 10.4 : high + .15;
  line(C.stone, .45, [K - 7, ny + 1.9], [K + 7, ny + 1.9]);
  box(C.text, nk - .9, ny + 1.1, 1.8, 1.7, .25);
  {
    const [a, b] = at(nk, ny);
    x.fillStyle = C.fdc;
    x.beginPath();
    x.moveTo(a - .5 * z, b - 1.1 * z);
    x.lineTo(a + .5 * z, b - 1.1 * z);
    x.lineTo(a + .13 * z, b);
    x.lineTo(a - .13 * z, b);
    x.fill();
  }
  if (!done && u > 0) {
    x.globalAlpha = g * .5;
    dot(C.mirza, nk, ny - .1, .42);
    x.globalAlpha = g;
  }
  x.strokeStyle = C.mirza;
  x.lineWidth = .16 * z;
  x.beginPath();
  x.moveTo(...at(nk, ny + 2.8));
  x.quadraticCurveTo(...at(nk + 1, 15.4), ...at(K + 6.4, 15.2));
  x.stroke();
  x.strokeStyle = C.mirza;
  x.lineWidth = .7 * z;
  x.beginPath();
  x.arc(...at(K + 7.4, 15), 1.15 * z, 0, TAU);
  x.stroke();
  x.restore();
}

/* ---------- The journey ---------- */
// A paper plane from Iran to Birmingham, with the sea between them. The two places are in places.js
export function drawJourney(V, from, to, u, g) {
  if (g <= 0) return;
  const { x, C, T, z, still, at } = V, arc = (t) => [mix(from, to, t), 7 + 4 * 7.4 * t * (1 - t)];
  x.save();
  x.globalAlpha = g;
  x.lineCap = x.lineJoin = "round";
  x.strokeStyle = C.tee;
  x.lineWidth = .22 * z;
  for (let r = 0; r < 2; r++) {
    for (let i = 0; i < 10; i++) {
      const k = mix(from + 2.6, to - 5.4, i / 9) + r, y = .8 + r * 1.1 + (still ? 0 : Math.sin(T * 1.6 + i + r) * .12);
      x.beginPath();
      x.moveTo(...at(k - .8, y));
      x.quadraticCurveTo(...at(k - .4, y + .7), ...at(k, y));
      x.quadraticCurveTo(...at(k + .4, y - .7), ...at(k + .8, y));
      x.stroke();
    }
  }
  x.fillStyle = C.text;
  for (let i = 0; i < 28; i++) {
    const t = i / 28;
    if (t > u - .03) break;
    x.beginPath();
    x.arc(...at(...arc(t)), .14 * z, 0, TAU);
    x.fill();
  }
  // The plane is there only while it flies
  const p = clamp(u), here = smooth(u / .04) * (1 - smooth((u - .97) / .03));
  if (here > 0) {
    const [a, b] = at(...arc(p)), [c, d] = at(...arc(p + .02));
    x.globalAlpha = g * here;
    x.translate(a, b);
    x.rotate(Math.atan2(d - b, c - a));
    x.scale(z, z);
    x.fillStyle = C.text;
    x.beginPath();
    x.moveTo(1.9, 0);
    x.lineTo(-1.4, -1.1);
    x.lineTo(-.6, 0);
    x.lineTo(-1.4, 1.1);
    x.fill();
    x.fillStyle = C.stone;
    x.beginPath();
    x.moveTo(1.9, 0);
    x.lineTo(-.6, 0);
    x.lineTo(-1.2, .55);
    x.fill();
  }
  x.restore();
}

/* ---------- The microscope ---------- */
export const EYE = [5.1, 13.7]; // the eyepiece, measured from the foot of the microscope
export function drawScope(V, k, g) {
  if (g <= 0) return;
  const { x, C, T, z, still, at } = V, { box, line, dot } = tools(V);
  x.save();
  x.globalAlpha = g;
  x.lineCap = x.lineJoin = "round";
  {
    const [a, b] = at(k + .4, 4.4), glow = x.createRadialGradient(a, b, 0, a, b, 3.4 * z);
    glow.addColorStop(0, C.fdc);
    glow.addColorStop(1, "rgba(0,0,0,0)");
    x.globalAlpha = g * (.3 + (still ? 0 : Math.sin(T * 1.7) * .04));
    x.fillStyle = glow;
    x.beginPath();
    x.arc(a, b, 3.4 * z, 0, TAU);
    x.fill();
    x.globalAlpha = g;
  }
  // Foot and arm in one curve, then the stage with a slide on it
  box(C.text, k - 5, 0, 9.6, 1.2, .5);
  x.strokeStyle = C.text;
  x.lineWidth = 1.5 * z;
  x.beginPath();
  x.moveTo(...at(k - 3.6, 1.1));
  x.bezierCurveTo(...at(k - 5.4, 5), ...at(k - 4.6, 9.8), ...at(k - .2, 10.4));
  x.stroke();
  dot(C.stone, k - 4.2, 3.4, 1.05);
  dot(C.ground, k - 4.2, 3.4, .42);
  box(C.fdc, k - .5, 1.2, 1.8, 1, .15);
  box(C.stone, k - 4.2, 4, 8, .6, .15);
  box(C.tee, k - 1.7, 4.6, 4.2, .28, .05);
  // Lenses: one looks down, one waits
  x.save();
  x.translate(...at(k + .4, 9));
  x.fillStyle = C.stone;
  x.beginPath();
  x.roundRect(-.62 * z, 0, 1.24 * z, 2.6 * z, .2 * z);
  x.fill();
  x.fillStyle = C.fdc;
  x.fillRect(-.42 * z, 2.6 * z, .84 * z, .9 * z);
  x.rotate(.85);
  x.fillStyle = C.stone;
  x.beginPath();
  x.roundRect(-.55 * z, .2 * z, 1.1 * z, 2.3 * z, .2 * z);
  x.fill();
  x.restore();
  dot(C.text, k + .4, 9.5, 1.5);
  // The tube leans to the person
  line(C.text, 1.7, [k + .9, 10], [k + 4, 12.7]);
  line(C.stone, 1.25, [k + 3.6, 12.35], [k + 4.6, 13.25]);
  line(C.fdc, .5, [k + 4.5, 14.3], [k + 5.65, 13.05]);
  x.restore();
}
// Arash behind the desk. He bends down until his eye meets the lens
export function drawWatcher(V, k, u, g, wave = 0) {
  if (g <= 0) return;
  const { x, C, T, z, still, at } = V,
    s = .32,
    lean = mix(.02, .3, smooth((u - .3) / .7)),
    rise = (1 - smooth(u / .35)) * 26;
  x.save();
  x.beginPath();
  x.rect(0, 0, 1e5, at(0, 0)[1]);
  x.clip();
  drawPerson(x, C, ...at(k + 17.2, -14.5 - rise), s * z, {
    T,
    still,
    desk: true,
    face: -1,
    lean,
    look: 1.5,
    happy: wave > 0 || u > .97,
    breath: still ? 0 : Math.sin(T * 1.7),
    R: mix(0, 1, smooth((u - .25) / .5)) > .5 ? [.75, 1.62] : [.4, .7],
    L: wave > 0 ? [1.9, 2.8 + Math.sin(T * 12) * .3] : [.3, .12],
  });
  x.restore();
}

/* ---------- The lung, the virus and the messenger ---------- */
export const BREATH = 78; // the way through the lung, in blocks; the lymph node begins where it ends
let seed = 23;
const R = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const HIGH = -4.6, LOWER = -14.8, FAR = 47, sacs = [];
for (let i = 0; i < 9000 && sacs.length < 240; i++) {
  const k = -56 + R() * 138, y = -1.6 - R() * 24, r = 1.5 + R() * 1.15;
  if (
    (k < FAR + 3 && y < HIGH + 2.7 + r * .2 && y > LOWER - 2.7 - r * .2) || (k > 40 && Math.abs(y + 17.5) < 4) ||
    (k > BREATH - 4 && y < -3) || sacs.some((q) => Math.hypot(q[0] - k, q[1] - y) < (q[2] + r) * .93)
  ) continue;
  sacs.push([k, y, r, Array.from({ length: 7 }, () => .86 + R() * .26)]);
}
// Two curves: through the tissue and the lymph vessel, then inside the node to a free place among the T cells
const DOOR = [BREATH + 4.6, -12.6], INSIDE = [DOOR, [BREATH + 12, -13.4], [BREATH + 22, -12.4], [BREATH + 22, -18.1]];
const ROAD = [[38, -18.4], [56, -22.5], [68, -15], DOOR],
  way = (t, road = ROAD) => {
    const q = 1 - t;
    return [0, 1].map((i) =>
      q ** 3 * road[0][i] + 3 * q * q * t * road[1][i] + 3 * q * t * t * road[2][i] + t ** 3 * road[3][i]
    );
  };
const pill = ({ x, C, z, at }, k, y, name, a, col) => {
  if (a < .03) return;
  const s = Math.max(15, z * .85);
  x.save();
  x.globalAlpha *= a;
  x.font = `600 ${s.toFixed(1)}px ${FONT}`;
  const w = x.measureText(name).width + s * (col ? 2.1 : 1.2), [px, py] = at(k, y);
  x.fillStyle = C.ground;
  x.strokeStyle = C.stone;
  x.lineWidth = 1.5;
  x.beginPath();
  x.roundRect(px - w / 2, py - s * .95, w, s * 1.9, s * .95);
  x.fill();
  x.stroke();
  if (col) {
    x.fillStyle = col;
    x.beginPath();
    x.arc(px - w / 2 + s * .95, py, s * .36, 0, TAU);
    x.fill();
  }
  x.fillStyle = C.text;
  x.textBaseline = "middle";
  x.fillText(name, px - w / 2 + s * (col ? 1.5 : .6), py + s * .06);
  x.restore();
};
const between = (q, a, b) => smooth((q - a) / 2.5) * smooth((b - q) / 2.5);
// q is how far Mirza has walked into the lung
export function drawInfection(V, q, g) {
  if (g <= 0) return;
  const { x, C, T, z, still, at } = V, t = still ? 0 : T, sick = smooth((q - 27) / 9), { box } = tools(V);
  x.save();
  x.globalAlpha = g;
  {
    const [a, b] = at(-58, -.05);
    x.beginPath();
    x.rect(a, b, 144 * z, 25.4 * z);
    x.clip();
  }
  x.lineCap = "round";
  x.strokeStyle = C.mass;
  x.lineWidth = Math.max(1, z * .16);
  x.beginPath();
  for (const [k, y, r, w] of sacs) {
    const br = r * (1 + Math.sin(t * 1.1) * .025);
    for (let i = 0; i <= 7; i++) {
      const p = (n) => {
          const a = n / 7 * TAU;
          return at(k + Math.cos(a) * br * w[n % 7], y + Math.sin(a) * br * w[n % 7]);
        },
        A = p(i),
        B = p(i + 1),
        m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
      i ? x.quadraticCurveTo(...A, ...m) : x.moveTo(...m);
    }
  }
  x.stroke();
  // The airway: two walls of cells with small moving hairs. Near the end they come together
  const pinch = (k) => 4.2 * smooth((k - FAR + 9) / 9);
  for (let i = -34; i < 28; i++) {
    const k = i * 1.72;
    if (k > FAR) break;
    for (const up of [1, -1]) {
      const y = up > 0 ? HIGH - pinch(k) : LOWER + pinch(k), ill = up < 0 && k > 27.5 && k < 36 ? sick : 0;
      box(C.tee, k, up > 0 ? y : y - 1.5, 1.5, 1.5, .4);
      if (ill) {
        x.globalAlpha = g * ill;
        box(C.mirza, k, y - 1.5, 1.5, 1.5, .4);
        x.globalAlpha = g;
      }
      x.strokeStyle = ill > .5 ? C.mirza : C.tee;
      x.lineWidth = Math.max(1, .1 * z);
      x.beginPath();
      for (let j = 0; j < 4; j++) {
        const a = k + .25 + j * .34;
        x.moveTo(...at(a, y));
        x.lineTo(...at(a + Math.sin(t * 5 + a * .8) * .22 + .1, y - up * .75));
      }
      x.stroke();
    }
  }
  // The road to the lymph node: a thin lymph vessel
  x.strokeStyle = C.stone;
  x.lineWidth = Math.max(1.6, z * .2);
  for (const side of [-1, 1]) {
    x.beginPath();
    for (let i = 0; i <= 60; i++) {
      const s = .3 + (i / 60) ** 1.6 * .7,
        [a, b] = way(s),
        [e, h] = way(Math.max(0, s - .005)),
        [c, d] = [2 * a - e, 2 * b - h], // a step further in the same direction
        l = Math.hypot(c - a, d - b) || 1,
        w = 1.5 * Math.sqrt(clamp((s - .3) / .1)) * side; // a round beginning
      const p = at(a - (d - b) / l * w, b + (c - a) / l * w);
      i ? x.lineTo(...p) : x.moveTo(...p);
    }
    x.stroke();
  }
  // The virus comes with the air and settles on the wall
  for (let i = 0; i < 8; i++) {
    const p = smooth((q - 5 - i * 1.1) / 23),
      k = mix(-20 - i * 3.1, 28 + (i * 3) % 8, p),
      y = mix(-7.4 - (i % 4) * 1.3, LOWER + 1.1, smooth((p - .72) / .28)) + Math.sin(t * 2 + i * 1.7) * .3;
    if (i === 3 && q > 40.5) continue;
    drawVirus(x, C, ...at(k, y), z * .62, t * .8 + i);
  }
  pill(V, 11, -9.7, "Airway", between(q, 9, 22));
  pill(V, 62, -22.5, "Lymph vessel", between(q, 50, 72));
  x.restore();
}

// One cell sees the virus, takes a piece, runs through the lymph vessel and sits down among the T cells. Drawn after the node, so it can go in
export function drawMessenger(V, q, g, node = 1) {
  if (g <= 0) return;
  const { x, C, T, z, still, at } = V, t = still ? 0 : T;
  x.save();
  x.globalAlpha = g;
  x.lineCap = "round";
  const p = smooth((q - 42.5) / 56),
    [ck, cy] = p < .6 ? way(p / .6) : way((p - .6) / .4, INSIDE),
    run = p > 0 && p < 1 && !still ? 1 : 0,
    size = mix(1, .68, smooth((p - .5) / .15)); // seats are narrow inside
  // The way into the node is open
  x.globalAlpha = g * node;
  x.strokeStyle = C.soft;
  x.lineWidth = z * .75;
  x.beginPath();
  x.moveTo(...at(DOOR[0] - .15, DOOR[1] + 1.15));
  x.lineTo(...at(DOOR[0] - .15, DOOR[1] - 1.15));
  x.stroke();
  x.globalAlpha = g;
  // When it sits down, the news spreads to the T cells around it
  const news = smooth((q - 95) / 3);
  if (news > 0) {
    x.strokeStyle = C.fdc;
    x.lineWidth = Math.max(1.4, z * .14);
    for (let i = 0; i < 3; i++) {
      const w = still ? (i + 1) / 4 : (t * .45 + i / 3) % 1;
      x.globalAlpha = g * news * (1 - w) * .8;
      x.beginPath();
      x.arc(...at(ck, cy), z * mix(1.2, 4.6, w), 0, TAU);
      x.stroke();
    }
    x.globalAlpha = g;
  }
  x.strokeStyle = x.fillStyle = C.fdc;
  x.lineWidth = Math.max(1.6, z * .26);
  x.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * TAU + Math.sin(t * (run ? 7 : 1.4) + i * 2) * .16,
      reach = i === 2 ? mix(2, 4.4, smooth((q - 33) / 5) * (1 - smooth((q - 41) / 2))) : 2,
      arm = reach * size;
    x.moveTo(...at(ck, cy));
    x.quadraticCurveTo(
      ...at(ck + Math.cos(a + .3) * arm * .55, cy + Math.sin(a + .3) * arm * .55),
      ...at(ck + Math.cos(a) * arm, cy + Math.sin(a) * arm),
    );
  }
  x.stroke();
  x.beginPath();
  x.arc(...at(ck, cy), z * .85 * size, 0, TAU);
  x.fill();
  {
    const e = smooth((q - 38.5) / 2.6);
    if (e > 0) {
      drawVirus(x, C, ...at(mix(35, ck + .1, e), mix(LOWER + 1.1, cy + .15, e)), z * mix(.62, .36 * size, e), 1);
    }
  }
  pill(V, ck, cy - 3.9, "Dendritic cell", between(q, 33, 52), C.fdc);
  x.restore();
}
