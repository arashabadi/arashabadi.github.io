// The game of a protocol, at the end of its page. Its words are in lesson.json, under "game":
//   { name, start, end, rounds: [{ kind, at, ask, why, ... }] }     at: the part of the page that the round trains
//     pick    { show?, options }        the first option is the right one. show: a line of code or output
//     order   { steps }                 press them in the right order
//     sort    { baskets, items }        items: [["what", number of its basket], ...], one at a time
//     guess   { from, to, answer, near, unit }   pull to your guess, then see the answer
// A wrong answer costs nothing: it says where the answer lives, and the round comes back at the end.
const mix = (list) => list.map((q) => [Math.random(), q]).sort((a, b) => a[0] - b[0]).map((q) => q[1]);

export function play(box, game, { make, button, mirza }) {
  if (!game) return;
  const title = (id) => document.getElementById(id)?.textContent || id;
  const link = (id, text = title(id)) => {
    const a = make("a", text);
    a.href = "#" + id;
    return a;
  };
  let todo, missed, row, done;

  const door = () => {
    box.replaceChildren(make("p", game.start), button(`Play: ${game.name}`, begin, "button"));
  };
  const begin = () => {
    todo = game.rounds.map((r) => ({ ...r }));
    missed = new Set();
    row = done = 0;
    next();
  };
  const next = () => {
    const round = todo.shift();
    if (!round) return finish();
    const total = done + todo.length + 1,
      way = make("p", `${done + 1} of ${total}`, "way"),
      desk = make("div", "", "desk");
    const say = make("p", "", "game-says");
    say.setAttribute("role", "status");
    box.replaceChildren(way, make("h3", round.ask), desk, say);
    if (round.show) desk.append(make("pre", round.show));
    KINDS[round.kind || "pick"](round, desk, (ok, hint) => settle(round, desk, say, ok, hint));
    const first = desk.querySelector("button, input");
    first?.focus({ preventScroll: true });
  };
  const settle = (round, desk, say, ok, hint) => {
    desk.querySelectorAll("button, input").forEach((b) => b.disabled = true);
    done++;
    if (ok) {
      row++;
      mirza.act(row % 3 ? "hop" : "spin");
      say.append(make("b", row > 2 ? `Yes. ${row} in a row. ` : "Yes. "), round.why);
    } else {
      row = 0;
      mirza.act("no");
      if (!round.again) todo.push({ ...round, again: true });
      missed.add(round.at);
      say.append(make("b", "Not yet. "), hint || round.why, " It stands in “", link(round.at), "”.");
    }
    const on = button(todo.length ? "Next" : "See the map", next, "button");
    say.after(on);
    on.focus({ preventScroll: true });
  };
  const finish = () => {
    const map = make("ul", "", "map");
    for (const id of new Set(game.rounds.map((r) => r.at))) {
      const li = make("li", "", missed.has(id) ? "now" : "knew");
      li.append(link(id), make("small", missed.has(id) ? "you know it now" : "you knew it at once"));
      map.append(li);
    }
    mirza.act("spin");
    box.replaceChildren(make("p", game.end), map, button("Play again", begin, "button"));
  };

  const KINDS = {
    pick(round, desk, settle) {
      const right = round.options[0];
      for (const text of mix(round.options)) {
        const b = button(text, () => {
          b.dataset.answer = text === right ? "yes" : "no";
          settle(text === right);
        }, round.code ? "option code" : "option");
        desk.append(b);
      }
    },
    order(round, desk, settle) {
      let at = 0, clean = true;
      for (const text of mix(round.steps)) {
        const b = button(text, () => {
          if (text !== round.steps[at]) {
            clean = false;
            b.dataset.answer = "no";
            mirza.act("no");
            return;
          }
          b.dataset.answer = "yes";
          b.disabled = true;
          b.prepend(make("b", `${++at}. `));
          if (at === round.steps.length) settle(clean);
        }, "option");
        desk.append(b);
      }
    },
    sort(round, desk, settle) {
      const items = mix(round.items), wrong = [];
      let at = 0;
      const thing = make("p", items[0][0], "thing"), baskets = make("div", "", "baskets");
      round.baskets.forEach((name, i) =>
        baskets.append(button(name, () => {
          const [text, home] = items[at++];
          if (home !== i) wrong.push(`${text}: ${round.baskets[home]}.`);
          if (at < items.length) return void (thing.textContent = items[at][0]);
          thing.textContent = "";
          settle(!wrong.length, wrong.join(" ") + " " + round.why);
        }, "option"))
      );
      desk.append(thing, baskets);
    },
    guess(round, desk, settle) {
      const label = make("label"), out = make("output"), input = make("input");
      Object.assign(input, { type: "range", min: round.from, max: round.to, step: round.step || 1 });
      input.value = (round.from + round.to) / 2;
      const show = () => out.textContent = `${input.value}${round.unit}`;
      input.addEventListener("input", show);
      show();
      label.append(out, input);
      desk.append(
        label,
        button("That is my guess", () => {
          out.textContent = `You: ${input.value}${round.unit}. It is ${round.answer}${round.unit}.`;
          settle(Math.abs(input.value - round.answer) <= round.near);
        }, "option"),
      );
    },
  };
  door();
}
