# arashabadi.github.io

The website of Arash Bagherabadi. Mirza, a small robot with a moustache, shows visitors around.

## Where things are

| To change | Open |
| --- | --- |
| Any sentence of the homepage | `js/home/story.js`, and the plain text in `index.qmd` |
| A page | `projects.qmd`, `publications.qmd`, `blog.qmd`, `connect.qmd` |
| A lab protocol | `lab/`, `comet/`; their order is in `site/lab.json` |
| The menu, the footer, the frame of every page | `site/header.html`, `site/footer.html`, `site/template.html`, `site/page.lua` |
| What Mirza carries | `site/mirza/` |
| Colours, type, spacing | `styles/site.css`; the homepage and the protocols add `home.css` and `lesson.css` |
| The homepage: movement `line.js`, beginning `opening.js`, other scenes `scenes.js`, games `games.js`, `court.js`, `dna.js` | `js/home/` |
| The pictures of the protocols | `js/lesson/pictures.js` |

`docs/` is made by Quarto and is what GitHub Pages serves. Do not edit it by hand.

## A page in short

```markdown
---
title: "Projects"
description: "One sentence. It stands under the title and in search results."
mirza: tools            # a file in site/mirza/
says: "He builds. I wear the hat."
---

## A part of the page {mirza="What he says when this part is on the screen."}
```

Blocks for the protocols:

- `::: {.scene}` with `:::: {.step fig="qc" v="0.4"}`: text beside a picture from `js/lesson/pictures.js`
- `::: {.plain}`: Mirza explains it with something from daily life
- `::: {.check}`: a question; the right answer is `[...]{.yes}`, each reason is `[...]{.why}`
- `[lung]{.art}`: a drawing from `js/figures.js`

## Rules

1. The story comes first. Scrolling never stops, and a game opens only with its own button.
2. Nothing covers the text or runs while somebody reads.
3. Short sentences. Mirza is warm and a little funny, never about the reader.
4. A source for every scientific statement. Invented data is called invented.
5. Look at every change on a phone and on a computer, dark and light.

## Build

```bash
quarto render
python3 -m http.server 4180 -d docs
```

The typeface is Host Grotesk under the SIL Open Font License (`styles/fonts/`).
