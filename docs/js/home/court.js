// Pickleball, in feet. The net is at 0, Mirza plays on the left (below 0), Arash on the right.
// Move with the mouse, a finger or the arrow keys. Hold to load the shot, let go to hit.
import { drawPerson } from "../figures.js";
const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), FONT = "'Host Grotesk', sans-serif";
const KITCHEN = 7, BASE = 22, EDGE = 28.5, NET_TOP = 2.9, G = 32, WIN = 3, SPEED = 21, REACH = 3.6, FULL = 1.1; // FULL: seconds to load a full shot

export function makeCourt({ still, say, won, shake }) {
  const g = {
    a: 0,
    on: false,
    me: 0,
    he: 0,
    x: -16,
    want: -16,
    hold: 0,
    power: 0,
    swing: 0,
    sw: 0,
    ax: 16,
    aw: 16,
    ball: null,
    wait: 0,
    fall: 0,
    over: "",
    rally: 0,
    walk: 0,
    awalk: 0,
    t: 0,
    since: 0,
    learn: true,
    cue: "",
  };
  let W = 1, z = 1, finger = null;
  // A shot from (x, y) that lands at spot after t seconds
  const shot = (x, y, spot, t, by) => ({ x, y, vx: (spot - x) / t, vy: G * t / 2 - y / t, by, spot, bounces: 0 });
  const aim = (power, x = g.x) => ({ spot: x + 9 + 35 * power, t: .62 + .6 * power });
  const overNet = (x, y, { spot, t }) => {
    const s = -x / ((spot - x) / t);
    return s < 0 || s > t ? -1 : y + (G * t / 2 - y / t) * s - G / 2 * s * s;
  };
  const verdict = (power, x = g.x) => {
    const a = aim(power, x);
    return a.spot <= 0 || overNet(x + 1.5, 2.6, a) < NET_TOP ? "net" : a.spot > BASE ? "out" : "in";
  };
  const loaded = () => clamp(g.hold / FULL);
  const fresh = () => {
    Object.assign(g, {
      on: true,
      me: 0,
      he: 0,
      x: -16,
      want: -16,
      ax: 16,
      aw: 16,
      ball: null,
      wait: .8,
      over: "",
      fall: 0,
      hold: 0,
      swing: 0,
      cue: "",
    });
    finger = null;
  };
  const serve = () => {
    g.rally = 0;
    g.ball = shot(g.ax - 2, 3.6, -13 - Math.random() * 5, 1.35, "he");
    g.wait = 0;
  };
  const point = (mine, text) => {
    if (!g.on) return;
    mine ? g.me++ : g.he++;
    g.ball = null;
    g.wait = 1.7;
    g.hold = 0;
    g.cue = "";
    if (g.me < WIN && g.he < WIN) return say(text, 2);
    g.on = false;
    g.since = 0;
    g.over = mine ? "won" : "lost";
    say(mine ? `We won, ${g.me} to ${g.he}!` : `${text} Arash won.`, 6);
    if (mine) won("ball");
  };
  const release = () => {
    if (!g.on || !g.hold) return;
    g.power = loaded();
    g.hold = 0;
    g.swing = .26;
    g.sw = 1;
  };

  return Object.assign(g, {
    verdict,
    release,
    enter: fresh,
    again: fresh,
    leave() {
      g.on = false;
      g.over = "";
      g.ball = null;
      g.hold = 0;
      g.cue = "";
    },
    // The browser tells what the hand does. px is in pixels from the left
    input(type, px, touch) {
      const f = (px - W / 2) / z - .5;
      if (type === "move") {
        if (!touch) g.want = clamp(f, -30, -1.6);
        else if (finger) g.want = clamp(finger.x + (f - finger.f) * 1.3, -30, -1.6);
      }
      if (type === "down" && g.on) {
        finger = { x: g.x, f };
        g.hold = .001;
      }
      if (type === "up") {
        finger = null;
        release();
      }
      if (type === "cancel") {
        finger = null;
        g.hold = 0;
      }
    },
    key(name, down) {
      if (name === " ") {
        if (down && g.on && !g.hold) g.hold = .001;
        else if (!down) release();
      } else g.want = down ? clamp(g.x + (name === "ArrowLeft" ? -3.5 : 3.5), -30, -1.6) : g.x;
    },
    step(real) {
      if (still) return;
      const dt = real * .85;
      g.t += dt;
      g.since += dt;
      g.sw = Math.max(0, g.sw - dt * 4);
      if (g.fall && (g.fall += dt) > 1.5) {
        g.fall = 0;
        g.x = g.want = -16;
      }
      if (!g.on) return;
      if (g.hold) g.hold += dt;
      const b = g.ball;
      if (!g.fall) {
        if (g.learn && b?.by === "he" && !finger) g.want = b.spot - 4.2; // the first ball: he walks to the right place alone
        const d = clamp(g.want - g.x, -SPEED * dt, SPEED * dt) * (g.hold ? .6 : 1);
        g.x += d;
        g.walk = Math.abs(d) > .01 ? g.walk + Math.abs(d) * 1.6 : 0;
        if (g.x < -EDGE) {
          g.fall = .01;
          shake(6);
          return point(false, "Too far back. I fell off!");
        }
        g.x = Math.min(g.x, -1.6);
      }
      // Arash runs to where the ball will be after its bounce, and gets tired in a long rally
      if (!b) g.aw = 16;
      else if (b.by === "me" && !b.bounces) g.aw = clamp(b.spot + b.vx * .2 + .5, 2.5, 31);
      const legs = Math.max(3, 16 - g.rally * 3.4), e = clamp(g.aw - g.ax, -legs * dt, legs * dt);
      g.ax += e;
      g.awalk = Math.abs(e) > .01 ? g.awalk + Math.abs(e) * 1.4 : 0;
      if (!b) {
        if ((g.wait -= dt) < 0 && !g.fall) serve();
        return;
      }
      const near = b.by === "he" && Math.abs(b.x - g.x - 1) < REACH && b.y < 7;
      // The first ball waits in the air until the shot is loaded and let go
      g.cue = "";
      if (g.learn && near && b.bounces === 1 && b.y > 2 && g.swing <= 0) {
        g.cue = !g.hold ? "hold" : verdict(loaded()) === "net" ? "more" : verdict(loaded()) === "in" ? "go" : "less";
        return;
      }
      const was = b.x;
      b.x += b.vx * dt;
      b.vy -= G * dt;
      b.y += b.vy * dt;
      if (was * b.x <= 0 && was !== b.x && b.y < NET_TOP && b.by === "me") {
        return point(false, "Into the net. More force!");
      }
      if (g.swing > 0) {
        g.swing -= dt;
        if (near) {
          if (!b.bounces && g.x > -KITCHEN) return point(false, "In the kitchen, let it bounce first.");
          const a = aim(g.power);
          if (g.learn && verdict(g.power) === "in") {
            g.learn = false;
            say("Just like that!", 1.6);
          }
          g.ball = shot(g.x + 1.5, clamp(b.y, 2, 3.4), a.spot, a.t, "me");
          g.swing = 0;
          return;
        }
      }
      if (b.y <= 0 && b.vy < 0) {
        b.y = 0;
        b.bounces++;
        if (b.bounces > 1) {
          return b.by === "he"
            ? point(false, "Too late. My legs are short.")
            : point(true, ["He could not reach it!", "Clean!", "He is still running."][g.me % 3]);
        }
        if (b.by === "me" && b.x > BASE) return point(false, "Out! Too long.");
        b.vy *= -.7;
        b.vx *= .72;
      }
      if (
        b.by === "me" && b.bounces === 1 && b.vy < 2 && Math.abs(b.x - g.ax) < (g.rally > 5 ? 0 : 3 - g.rally * .35)
      ) {
        g.rally++;
        g.ball = shot(
          g.ax - 1.5,
          Math.max(1.6, b.y),
          -[4.5, 9, 13, 17, 20][Math.floor(Math.random() * 5)],
          1.12 + Math.random() * .25,
          "he",
        );
      }
    },
    // Fills the whole screen. mirza(px, py, height, state) draws the robot
    draw({ x, C, W: wide, H, top }, mirza) {
      W = wide;
      const slim = W < 700;
      z = Math.min(W / (slim ? 58 : 63), 25);
      const X = (f) => W / 2 + (f + .5) * z,
        floor = Math.min(H * (slim ? .6 : .68), H - 150),
        Y = (f) => floor - f * z,
        small = Math.max(12.5, z * .85),
        deep = Math.max(z * 1.3, 14);
      x.save();
      x.textAlign = "center";
      x.lineCap = "round";
      x.font = `600 ${small}px ${FONT}`;
      const bar = (a, b, col) => {
          x.fillStyle = col;
          x.fillRect(X(a), floor, (b - a) * z, deep);
        },
        words = floor + deep + 8 + small;
      bar(-EDGE, 200, C.mass);
      bar(-BASE, BASE, C.tee);
      {
        const a = x.globalAlpha;
        x.globalAlpha = a * .45;
        bar(-KITCHEN, KITCHEN, C.ground);
        x.globalAlpha = a;
      }
      x.fillStyle = C.text;
      for (const f of [-BASE, -KITCHEN, KITCHEN, BASE]) x.fillRect(X(f) - 1, floor, 2, deep + 6);
      x.fillText(slim ? "22" : "22 ft", X(-BASE), words);
      x.fillText(slim ? "7" : "kitchen, 7 ft", X(-KITCHEN) + (slim ? 0 : small * 2), words);
      x.fillText("out", X(BASE + 4), words);
      x.fillStyle = C.mirza;
      x.fillText("edge", X(-EDGE) + small, words + (slim ? small * 1.3 : 0));
      x.strokeStyle = C.text;
      x.lineWidth = Math.max(2, z * .25);
      x.beginPath();
      x.moveTo(X(0), floor);
      x.lineTo(X(0), Y(NET_TOP));
      x.stroke();
      x.fillStyle = C.text;
      x.fillRect(X(-.5), Y(NET_TOP), z, z * .3);
      if (g.hold) { // where it would land
        const p = loaded(),
          a = aim(p),
          v = verdict(p),
          col = v === "in" ? C.text : C.mirza,
          vy = G * a.t / 2 - 2.6 / a.t;
        x.fillStyle = col;
        for (let i = 1; i < 16; i++) {
          const s = a.t * i / 16;
          x.beginPath();
          x.arc(
            X(g.x + 1.5 + (a.spot - g.x - 1.5) * i / 16),
            Y(2.6 + vy * s - G / 2 * s * s),
            Math.max(1.6, z * .16),
            0,
            TAU,
          );
          x.fill();
        }
        x.beginPath();
        x.ellipse(X(a.spot), floor + deep / 2, Math.max(9, z * 1.5), deep * .32, 0, 0, TAU);
        x.fill();
        x.fillStyle = C.text;
        x.fillText({ in: "in", out: "too long", net: "net" }[v], X(clamp(a.spot, -26, 27)), floor - 14);
        const w = Math.max(64, z * 5), l = clamp(X(g.x) - w / 2, 8, W), t = floor - Math.max(z * 8.2, 74);
        x.fillStyle = C.mass;
        x.fillRect(l, t, w, 10);
        x.fillStyle = col;
        x.fillRect(l, t, w * p, 10);
      }
      const man = Math.max(z * .062, .42);
      drawPerson(x, C, X(g.ax), floor, man, {
        T: g.t,
        still,
        face: -1,
        look: 1.3,
        walk: g.awalk ? .9 : 0,
        ph: g.awalk,
        R: [.95, 1.7],
        L: [.2, .2],
        paddle: .6,
        happy: g.over === "lost",
      });
      const f = g.fall;
      mirza(X(g.x) - f * z * 2, floor + f * f * 300, Math.max(z * 4.4, 36), {
        walk: g.walk ? 1 : 0,
        ph: g.walk,
        turn: -f * 3,
        swing: g.sw - loaded() * .5,
      });
      if (g.ball) {
        const b = g.ball, a = x.globalAlpha;
        x.globalAlpha = a * .4;
        x.fillStyle = C.ground;
        x.beginPath();
        x.ellipse(X(b.x), floor + deep * .4, Math.max(5, z * .7), deep * .15, 0, 0, TAU);
        x.fill();
        x.globalAlpha = a;
        x.fillStyle = C.fdc;
        x.beginPath();
        x.arc(X(b.x), Y(b.y + .4), Math.max(4.5, z * .5), 0, TAU);
        x.fill();
      }
      const s2 = Math.max(16, small * 1.25), y = top + s2 * 1.6;
      x.font = `600 ${s2}px ${FONT}`;
      for (const [s, n, name, col] of [[-1, g.me, "Mirza", C.mirza], [1, g.he, "Arash", C.tee]]) {
        x.textAlign = s < 0 ? "right" : "left";
        x.fillStyle = C.text;
        x.fillText(name, W / 2 + s * s2 * 4.6, y);
        for (let i = 0; i < WIN; i++) {
          x.fillStyle = i < n ? col : C.mass;
          x.beginPath();
          x.arc(W / 2 + s * s2 * (1 + i * 1.1), y - s2 * .33, s2 * .38, 0, TAU);
          x.fill();
        }
      }
      x.restore();
    },
  });
}
