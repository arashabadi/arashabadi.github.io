// The moving parts of a protocol: pictures, code that explains itself, Mirza's card, and the game at the end.
// Every picture stands beside its own text; nothing follows the scrolling.
// In a page:  ::: {.scene}  with  :::: {.step fig="qc" v="0.4"}.  The pictures live in site/figures/.
// The words of Mirza come from lesson.json of the page. tools/assemble.py puts them into the page as #lesson-words.
import { PICTURES } from "../figures/lesson-figures.js";
import { COMET } from "../figures/comet-figures.js";
import { play } from "./game.js";
import { mirza } from "./page.js";

const WORDS = JSON.parse(document.getElementById("lesson-words")?.textContent || "{}");
const make = (tag, text, name) => {
  const e = document.createElement(tag);
  if (text) e.textContent = text;
  if (name) e.className = name;
  return e;
};
const button = (text, run, name) => {
  const b = make("button", text, name);
  b.type = "button";
  b.addEventListener("click", run);
  return b;
};

for (const step of document.querySelectorAll(".step[data-fig]")) {
  const fig = PICTURES[step.dataset.fig] || COMET[step.dataset.fig];
  if (!fig) continue;
  const state = { v: +(step.dataset.v ?? .5), ...structuredClone(fig.start || {}) };
  const words = document.createElement("div"), picture = document.createElement("figure");
  words.className = "words";
  words.append(...step.childNodes);
  picture.innerHTML = '<svg viewBox="0 0 600 430" role="group"></svg><figcaption role="status"></figcaption>';
  step.append(words, picture);
  const svg = picture.firstChild, says = picture.lastChild;
  let held = false;

  const draw = () => {
    const focus = document.activeElement?.closest?.("[data-act]")?.dataset.act;
    svg.innerHTML = fig.draw(state);
    const text = fig.says(state);
    if (says.textContent !== text) says.textContent = text;
    if (focus !== undefined) svg.querySelector(`[data-act="${focus}"]`)?.focus({ preventScroll: true });
  };
  const act = (e) => {
    const id = e.target.closest?.("[data-act]")?.dataset.act;
    if (id === undefined) return false;
    fig.act(state, id);
    draw();
    return true;
  };
  const drag = (e) => {
    const r = svg.getBoundingClientRect();
    fig.drag(state, (e.clientX - r.left) / r.width * 600, (e.clientY - r.top) / r.height * 430);
    draw();
  };

  svg.setAttribute("aria-label", fig.name);
  svg.addEventListener("click", act);
  svg.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && act(e)) return e.preventDefault();
    const d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (d && fig.nudge) {
      e.preventDefault();
      fig.nudge(state, ...d);
      draw();
    }
  });
  if (fig.drag) {
    picture.classList.add("drags");
    svg.setAttribute("tabindex", "0");
    svg.addEventListener("pointerdown", (e) => {
      if (e.button || e.target.closest("[data-act]")) return;
      held = true;
      svg.setPointerCapture(e.pointerId);
      drag(e);
    });
    svg.addEventListener("pointermove", (e) => {
      if (held) drag(e);
    });
    for (const n of ["pointerup", "pointercancel"]) {
      svg.addEventListener(n, () => {
        held = false;
      });
    }
  }
  draw();
}

// Code. Press a line, or go line by line: the line lights up, and Mirza says at the foot of the page what it does
const NAMES = { bash: "Terminal", python: "Python", json: "Settings" };
for (const box of document.querySelectorAll("div.sourceCode")) {
  const code = box.querySelector("code"), bar = make("div", "", "bar"), here = box.closest(".code-here");
  const kind = Object.keys(NAMES).find((k) => box.querySelector("pre").classList.contains(k));
  bar.append(make("span", here?.dataset.file || NAMES[kind] || ""));
  // Quarto gives every line a span. The line break goes into it, so that the text stays the text of the file.
  // A line without words of its own belongs to the line above that it continues
  const spans = [...code.children];
  spans.forEach((line) => line.append("\n"));
  code.replaceChildren(...spans);
  const lines = spans.map((line) => {
    const text = line.textContent;
    return { line, text, in: text.search(/\S/), says: WORDS.lines?.[text.trim()] };
  });
  lines.forEach((l, i) => {
    if (l.says || l.in < 0) return;
    l.of = lines.slice(0, i).findLast((q) => q.says && q.in <= l.in);
  });
  const told = lines.filter((l) => l.says);
  let lit = -1;
  const light = (n) => {
    lit = n;
    lines.forEach((l) => l.line.classList.toggle("lit", n >= 0 && (l === told[n] || l.of === told[n])));
  };
  const tell = (n) => {
    mirza.hush();
    light(n);
    const row = make("div", "", "row"),
      back = button("Back", () => tell(n - 1)),
      next = button("Next", () => tell(n + 1));
    back.disabled = !n;
    next.disabled = n === told.length - 1;
    row.append(back, next, make("small", `${n + 1} of ${told.length}`), button("Close", mirza.hush));
    mirza.talk([make("p", told[n].says), row], lines.findLast((l) => l === told[n] || l.of === told[n]).line);
    (next.disabled ? back : next).focus({ preventScroll: true });
  };
  if (told.length) {
    box.classList.add("told");
    bar.append(button("Line by line", () => tell(0), "walk"));
    code.addEventListener("click", (e) => {
      const l = lines.find((q) => q.line.contains(e.target)), n = told.indexOf(l?.says ? l : l?.of);
      if (n < 0 || String(getSelection())) return;
      n === lit ? mirza.hush() : tell(n);
    });
    addEventListener("mirza:hush", () => light(-1));
  }
  const copy = button("Copy", async () => {
    try {
      await navigator.clipboard.writeText(code.textContent);
      copy.textContent = "Copied";
    } catch {
      getSelection().selectAllChildren(code);
      copy.textContent = "Selected";
    }
    setTimeout(() => {
      copy.textContent = "Copy";
    }, 1600);
  });
  bar.append(copy);
  box.prepend(bar);
}

// Press Mirza: one card about the part on the screen. An example from daily life, what it is for, what to do, and how you know that it is right
if (WORDS.cards) {
  mirza.offer((id) => {
    const card = WORDS.cards[id] || WORDS.cards[Object.keys(WORDS.cards)[0]],
      list = make("dl"),
      row = make("div", "", "row");
    [["What for", card.what], ["Try", card.try], ["Right when", card.know]].forEach(([k, v]) =>
      list.append(make("dt", k), make("dd", v))
    );
    row.append(button("A joke", mirza.jest), button("Close", mirza.hush));
    mirza.talk([make("p", card.life), list, row]);
    return true;
  });
}

// The game of the lesson. It opens only from its own button
for (const box of document.querySelectorAll("[data-game]")) play(box, WORDS.game, { make, button, mirza });

// The run record: fill the lines, copy the text. Nothing leaves the page
for (const form of document.querySelectorAll("[data-run-record]")) {
  const out = form.querySelector("pre"),
    says = form.querySelector('[role="status"]'),
    button = form.querySelector("button"),
    fields = [...form.querySelectorAll("input")];
  const line = (f) => {
    const v = f.value.trim();
    return `${f.name}: ${/[:#\[\]{}"']/.test(v) ? JSON.stringify(v) : v}`.trimEnd();
  };
  const write = () => {
    const empty = fields.filter((f) => !f.value.trim()).length;
    out.textContent = fields.map(line).join("\n");
    says.textContent = empty
      ? `${empty} ${empty === 1 ? "line is" : "lines are"} still empty.`
      : "Complete. The next person can start from here.";
  };
  form.addEventListener("input", write);
  write();
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(out.textContent);
      button.textContent = "Copied";
    } catch {
      getSelection().selectAllChildren(out);
      button.textContent = "Selected. Copy it now";
    }
    setTimeout(() => {
      button.textContent = "Copy the record";
    }, 1800);
  });
}
