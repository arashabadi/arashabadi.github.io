// A small game in three steps: pair the letters, find the place of a read, and tell a variant from an error.
const PAIR = { A: "T", T: "A", G: "C", C: "G" }, GENOME = [..."GATTACAGCTTGAC"], READ = [..."CAGCT"], SPOT = 7; // SPOT: the column where every read has another letter
const READS = [[1, 9, [4, "C"]], [3, 9], [5, 9], [6, 8]]; // start, length, and one error of the machine
const make = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (tag === "button") e.type = "button";
  e.className = cls;
  e.textContent = text ?? "";
  return e;
};

export function makeDna({ still, say, won }) {
  const panel = make("section", "lab"), rows = make("div", "lab-rows"), hint = make("p", "lab-hint");
  panel.setAttribute("aria-label", "DNA game");
  hint.setAttribute("role", "status");
  panel.append(rows, hint);
  document.body.append(panel);
  let timer = 0;
  const later = (f, ms) => {
      clearTimeout(timer);
      timer = setTimeout(f, ms);
    },
    tell = (t) => {
      hint.textContent = t;
    };
  const row = (n) => {
      const r = make("div", "row");
      r.style.setProperty("--n", n);
      return r;
    },
    wrong = (e) => {
      if (!still) e.animate([{ translate: 0 }, { translate: "-6px" }, { translate: "6px" }, { translate: 0 }], 280);
    };
  const g = {
    a: 0,
    over: "",
    since: 0,
    panel,
    enter() {
      g.over = "";
      panel.classList.add("on");
      pairs();
    },
    again() {
      g.enter();
    },
    leave() {
      clearTimeout(timer);
      g.over = "";
      panel.classList.remove("on");
    },
    step(dt) {
      g.since += dt;
    },
    tap: () => true,
  };

  function pairs() {
    const top = [..."GATTAC"], a = row(6), b = row(6), keys = make("div", "keys");
    let n = 0;
    tell("1 of 3. Which letter fits under the white one?");
    top.forEach((l) => {
      a.append(make("span", "", l));
      b.append(make("span", "none"));
    });
    const mark = () =>
      [...a.children].forEach((e, i) => {
        e.className = i === n ? "now" : "";
      });
    for (const l of "ATCG") {
      const k = make("button", "", l);
      k.setAttribute("aria-label", "Letter " + l);
      k.addEventListener("click", () => {
        if (n > 5) return;
        if (PAIR[top[n]] !== l) {
          wrong(b);
          return tell("Not this one. A goes with T, and G goes with C.");
        }
        b.children[n].className = "good";
        b.children[n].textContent = l;
        n++;
        mark();
        tell(n < 6 ? "Yes." : "Two strands. One molecule.");
        if (n === 6) later(align, 1300);
      });
      keys.append(k);
    }
    mark();
    rows.replaceChildren(a, b, keys);
  }
  function align() {
    const a = row(GENOME.length),
      b = row(GENOME.length),
      keys = make("div", "keys"),
      last = GENOME.length - READ.length;
    let at = 0, done = false, grab = null;
    b.classList.add("read");
    const draw = () => {
      let ok = 0;
      a.replaceChildren(...GENOME.map((l) => make("span", "", l)));
      b.replaceChildren(...GENOME.map((l, i) => {
        const r = READ[i - at];
        if (r === l) ok++;
        return make("span", r ? (r === l ? "good" : "bad") : "none", r);
      }));
      tell(
        ok === READ.length
          ? "Every letter fits. This is called alignment."
          : `2 of 3. Slide the short piece to its place. ${ok} of ${READ.length} letters fit.`,
      );
      if (ok === READ.length) {
        done = true;
        later(variant, 1900);
      }
    };
    const move = (d) => {
      const to = Math.min(last, Math.max(0, at + d));
      if (!done && to !== at) {
        at = to;
        draw();
      }
    };
    for (const [t, d, name] of [["←", -1, "left"], ["→", 1, "right"]]) {
      const k = make("button", "", t);
      k.setAttribute("aria-label", "Move the piece " + name);
      k.addEventListener("click", () => move(d));
      keys.append(k);
    }
    b.addEventListener("pointerdown", (e) => {
      grab = [e.clientX, at];
      b.setPointerCapture(e.pointerId);
    });
    b.addEventListener("pointermove", (e) => {
      if (grab) move(grab[1] + Math.round((e.clientX - grab[0]) / (b.clientWidth / GENOME.length)) - at);
    });
    for (const n of ["pointerup", "pointercancel"]) {
      b.addEventListener(n, () => {
        grab = null;
      });
    }
    rows.replaceChildren(a, b, keys);
    draw();
  }
  function variant() {
    const top = row(GENOME.length), all = [top];
    let done = false;
    GENOME.forEach((l) => top.append(make("span", "", l)));
    tell("3 of 3. Many pieces, one place. Where do all of them disagree with the top row?");
    for (const [from, n, error] of READS) {
      const r = row(GENOME.length);
      GENOME.forEach((l, i) => {
        if (i < from || i >= from + n) return r.append(make("span", "none"));
        const t = i === SPOT ? "T" : error?.[0] === i ? error[1] : l, k = make("button", "", t);
        k.setAttribute("aria-label", `Letter ${t}, position ${i + 1}`);
        k.addEventListener("click", () => {
          if (done) return;
          if (i === SPOT) {
            done = true;
            all.slice(1).forEach((q) => {
              q.children[SPOT].className = "good";
            });
            top.children[SPOT].className = "now";
            tell("You found a variant! A difference, not yet a disease.");
            g.over = "won";
            g.since = 0;
            won("dna");
            say("He reads DNA!", 3);
          } else if (error?.[0] === i) {
            k.className = "bad";
            tell("Only one piece says so. Probably an error of the machine.");
          } else {
            wrong(k);
            tell("Here they agree with the top row.");
          }
        });
        r.append(k);
      });
      all.push(r);
    }
    rows.replaceChildren(...all);
  }
  return g;
}
