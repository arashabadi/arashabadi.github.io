// What every page shares: the theme switch, copy buttons, the drawings, and Mirza on his line.
import { clamp, still } from "./helpers.js";

document.querySelector("[data-theme-switch]").addEventListener("click", () => {
  const root = document.documentElement, next = root.dataset.theme === "light" ? "dark" : "light";
  root.dataset.theme = next;
  try {
    localStorage.setItem("theme", next);
  } catch { /* storage is off */ }
  dispatchEvent(new Event("themechange"));
});

if (!document.body.classList.contains("home-page")) {
  copyButtons();
  drawings();
  wakeMirza();
}

function copyButtons() {
  for (const code of document.querySelectorAll("div.sourceCode")) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "copy";
    b.textContent = "Copy";
    b.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(code.querySelector("code").innerText);
        b.textContent = "Copied";
      } catch {
        getSelection().selectAllChildren(code.querySelector("code"));
        b.textContent = "Selected";
      }
      setTimeout(() => {
        b.textContent = "Copy";
      }, 1600);
    });
    code.append(b);
  }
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
  }</nav><i class="done"></i><span class="where"></span><span class="left"></span><button type="button" aria-label="Mirza, a small robot"></button><p class="bubble" role="status"></p>`;
  const robot = strip.querySelector("button"),
    bubble = strip.querySelector(".bubble"),
    done = strip.querySelector(".done"),
    where = strip.querySelector(".where"),
    left = strip.querySelector(".left"),
    ticks = [...strip.querySelectorAll("nav a")];
  robot.append(top.querySelector(".mirza").cloneNode(true));
  document.body.append(strip);

  let length = 1, places = [], timer = 0, waiting = false, now = -2, at = 0, joke = 0;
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
    clearTimeout(timer);
    timer = setTimeout(() => arrive(p), 180);
  };
  const say = (text) => {
    if (bubble.textContent === text) return;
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
  robot.addEventListener("click", () => {
    say(JOKES[joke++ % JOKES.length]);
    if (!still) {
      robot.animate([{ translate: "0 0" }, { translate: "0 -26px" }, { translate: "0 0" }], {
        duration: 420,
        easing: "ease-out",
      });
    }
  });
  new IntersectionObserver(([e]) => strip.classList.toggle("on", !e.isIntersecting)).observe(top);
  addEventListener("scroll", () => {
    if (!waiting) {
      waiting = true;
      requestAnimationFrame(follow);
    }
  }, { passive: true });
  new ResizeObserver(measure).observe(document.body);
}
