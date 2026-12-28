// The moving parts of a protocol. Every picture stands beside its own text; nothing follows the scrolling.
// In a page:  ::: {.scene}  with  :::: {.step fig="qc" v="0.4"}.  The pictures live in pictures.js.
import { PICTURES } from "../figures/lesson-figures.js";

for (const step of document.querySelectorAll(".step[data-fig]")) {
  const fig = PICTURES[step.dataset.fig];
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

// A question with answers. The right one is marked with .yes; every answer explains itself
for (const box of document.querySelectorAll(".check")) {
  const list = box.querySelector("ul"), say = document.createElement("p");
  if (!list) continue;
  say.className = "check-says";
  say.setAttribute("role", "status");
  box.append(say);
  for (const item of [...list.children]) {
    const yes = !!item.querySelector(".yes"),
      why = item.querySelector(".why"),
      text = why?.textContent || "",
      b = document.createElement("button");
    why?.remove();
    b.type = "button";
    b.textContent = item.textContent.trim();
    item.replaceChildren(b);
    b.addEventListener("click", () => {
      list.querySelectorAll("button").forEach((o) => o.removeAttribute("data-answer"));
      b.dataset.answer = yes ? "yes" : "no";
      say.textContent = text;
    });
  }
}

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
