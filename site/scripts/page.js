// What every page shares: the theme switch, the drawings, and Mirza on his line.
import { clamp, still } from "./helpers.js";

document.querySelector("[data-theme-switch]").addEventListener("click", () => {
  const root = document.documentElement, next = root.dataset.theme === "light" ? "dark" : "light";
  root.dataset.theme = next;
  try {
    localStorage.setItem("theme", next);
  } catch { /* storage is off */ }
  dispatchEvent(new Event("themechange"));
});

// What a lesson may ask of Mirza. He has one place, the line at the bottom, and one bubble. Nobody else draws him.
//   talk(nodes, near)  he says it until it is closed. near: the element he speaks about, which must stay in sight
//   hush()             he is quiet again        act("hop" | "spin" | "no")   one short move
//   jest()             a joke of his own
//   offer(f)           “Ask Mirza” appears. When somebody presses him, f gets the id of the part on the screen and returns true if it has an answer
export const mirza = { talk() {}, hush() {}, act() {}, jest() {}, offer() {}, ask: null };

if (!document.body.classList.contains("home-page")) {
  drawings();
  wakeMirza();
}

// The cards of the homepage, drawn once. They move only under the pointer
async function drawings() {
  const all = [...document.querySelectorAll("canvas[data-art]")];
  if (!all.length) return;
  const { ART, palette } = await import("../figures/figures.js");
  const draw = (cv, t) => {
    const x = cv.getContext("2d"),
      css = getComputedStyle(document.documentElement),
      light = document.documentElement.dataset.theme === "light",
      C = { cast: palette(light), fdc: css.getPropertyValue("--gold").trim() };
    for (const k of ["ground", "mass", "stone", "tee", "text", "mirza"]) C[k] = css.getPropertyValue("--" + k).trim();
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.clearRect(0, 0, cv.width, cv.height);
    x.scale(cv.width / 11, cv.width / 11);
    x.lineCap = "round";
    ART[cv.dataset.art](x, C, t, still);
  };
  for (const cv of all) {
    let frame = 0;
    draw(cv, 2);
    addEventListener("themechange", () => draw(cv, 2));
    if (still) continue;
    cv.closest(".card").addEventListener("pointerenter", () => {
      const from = performance.now(),
        go = (now) => {
          draw(cv, 2 + (now - from) / 1000);
          frame = requestAnimationFrame(go);
        };
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(go);
    });
    cv.closest(".card").addEventListener("pointerleave", () => cancelAnimationFrame(frame));
  }
}

// Mirza stands at the top of the page. When the top is gone he waits on a thin line at the bottom, which is also a map of the page.
// He walks only after the scrolling has stopped, and nothing runs while somebody reads.
function wakeMirza() {
  const top = document.querySelector(".page-head"), heads = [...document.querySelectorAll("main h2[id]")];
  if (!top || document.documentElement.scrollHeight < innerHeight * 1.6) return;
  const JOKES = [
    "Yes? I am working. Mostly.",
    "Careful, the moustache is real.",
    "I run on coffee. Other people’s coffee.",
    "I have no arms. I manage.",
    "Press again. I have time.",
    "That tickles.",
  ];
  const strip = document.createElement("div");
  strip.className = "strip";
  strip.innerHTML = `<nav aria-label="Parts of this page">${
    heads.map((h) => `<a href="#${h.id}" aria-label="${h.textContent.replace(/"/g, "&quot;")}"></a>`).join("")
  }</nav><i class="done"></i><span class="where"></span><button type="button" class="ask" hidden>Ask Mirza</button><span class="left"></span><button type="button" class="robot" aria-label="Mirza, a small robot"></button><div class="bubble" role="status" hidden></div>`;
  const robot = strip.querySelector(".robot"),
    askHim = strip.querySelector(".ask"),
    bubble = strip.querySelector(".bubble"),
    done = strip.querySelector(".done"),
    where = strip.querySelector(".where"),
    left = strip.querySelector(".left"),
    ticks = [...strip.querySelectorAll("nav a")];
  robot.append(top.querySelector(".mirza").cloneNode(true));
  document.body.append(strip);

  let length = 1, places = [], timer = 0, waiting = false, now = -2, at = 0, joke = 0, head = true, talk = null;
  const show = () => strip.classList.toggle("on", !head || !!talk);
  const measure = () => {
    length = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    places = heads.map((h) => clamp((h.getBoundingClientRect().top + scrollY - 140) / length));
    ticks.forEach((t, i) => {
      t.style.left = places[i] * 100 + "%";
    });
    follow();
  };
  const follow = () => {
    waiting = false;
    const p = clamp(scrollY / length), i = places.findLastIndex((v) => v <= p + .004);
    done.style.transform = `scaleX(${p})`;
    left.textContent = Math.round((1 - p) * 100) + "% left";
    if (i !== now) {
      now = i;
      where.textContent = i < 0 ? "" : heads[i].textContent;
      ticks.forEach((t, k) => t.toggleAttribute("aria-current", k === i));
    }
    if (talk && Math.abs(scrollY - talk.from) > innerHeight * .7 + talk.way) mirza.hush(); // the reader went on
    clearTimeout(timer);
    timer = setTimeout(() => arrive(p), 180);
  };
  const say = (text) => {
    if (talk || bubble.textContent === text) return;
    bubble.textContent = text;
    bubble.hidden = !text;
  };
  const arrive = (p) => {
    const x = clamp(p, innerWidth < 700 ? .07 : .035, .965) * innerWidth,
      far = Math.abs(x - at),
      right = x > innerWidth * .5;
    robot.style.setProperty("--x", x + "px");
    robot.style.setProperty("--face", x < at ? -1 : 1);
    at = x;
    if (!still && far > 8) {
      robot.classList.add("walks");
      setTimeout(() => robot.classList.remove("walks"), 620);
    }
    say(heads[now]?.dataset.mirza || "");
    bubble.classList.toggle("right", right);
    bubble.style.setProperty("--x", (right ? innerWidth - x : x) + "px");
  };
  const MOVES = {
    hop: [{ translate: "0 0" }, { translate: "0 -26px" }, { translate: "0 0" }],
    spin: [{ translate: "0 0", rotate: "0deg" }, { translate: "0 -34px", rotate: "360deg" }, {
      translate: "0 0",
      rotate: "360deg",
    }],
    no: [{ translate: "0 0" }, { translate: "-7px 0" }, { translate: "7px 0" }, { translate: "0 0" }],
  };
  mirza.act = (move) => {
    if (!still) robot.animate(MOVES[move], { duration: move === "spin" ? 700 : 420, easing: "ease-out" });
  };
  mirza.talk = (nodes, near) => {
    talk = { from: scrollY, way: 0 };
    bubble.replaceChildren(...[nodes].flat());
    bubble.hidden = false;
    strip.classList.add("talks");
    show();
    if (!near) return;
    // The line he explains must stand between the menu and his words
    const line = near.getBoundingClientRect(),
      low = innerHeight - strip.offsetHeight + bubble.offsetTop - 12,
      high = 90;
    const go = line.bottom > low ? line.bottom - low : line.top < high ? line.top - high : 0;
    if (go) {
      talk.from += go;
      talk.way = Math.abs(go);
      scrollBy({ top: go, behavior: still ? "auto" : "smooth" });
    }
  };
  mirza.hush = () => {
    if (!talk) return;
    talk = null;
    strip.classList.remove("talks");
    say(heads[now]?.dataset.mirza || "");
    show();
    dispatchEvent(new Event("mirza:hush"));
  };
  const jest = () => {
    mirza.hush();
    say(JOKES[joke++ % JOKES.length]);
    mirza.act("hop");
  };
  mirza.jest = jest;
  mirza.offer = (ask) => {
    mirza.ask = ask;
    askHim.hidden = false;
  };
  const pressed = () => talk ? mirza.hush() : mirza.ask?.(heads[now]?.id) || jest();
  robot.addEventListener("click", pressed);
  askHim.addEventListener("click", pressed);
  addEventListener("keydown", (e) => {
    if (e.key === "Escape") mirza.hush();
  });
  new IntersectionObserver(([e]) => {
    head = e.isIntersecting;
    show();
  }).observe(top);
  addEventListener("scroll", () => {
    if (!waiting) {
      waiting = true;
      requestAnimationFrame(follow);
    }
  }, { passive: true });
  new ResizeObserver(measure).observe(document.body);
}
