# arashabadi.github.io

**Version 1.2.0**, 27 December 2026 · [what is new](CHANGELOG.md) · [the live site](https://arashabadi.github.io/)

The website of Arash Bagherabadi. Mirza, a small robot with a moustache, shows visitors around.

## What is here

| | |
| --- | --- |
| [`pages/`](pages/) | **What a visitor reads, in order.** One folder for each page: its text, its pictures and files |
| [`site/`](site/) | How the site looks and moves |
| [`tools/`](tools/) | What builds and checks it |
| [`extras/`](extras/) | Older things we keep. Nothing here is published |

It is arranged like the book [PATOQ](https://github.com/arashabadi/patoq): words in one place, looks in another, tools in a third.

| You want to change | Open |
| --- | --- |
| a sentence that Mirza says on the homepage | [`pages/0-home/1-index/files/story.js`](pages/0-home/1-index/files/story.js) |
| a page, a project, a paper | `text.qmd` in its folder, for example [`pages/1-main/2-projects/`](pages/1-main/2-projects/) |
| a drawing of a project | [`site/figures/figures.js`](site/figures/figures.js) |
| colours, type, spacing | [`site/styles/site.css`](site/styles/site.css) |
| anything, with an AI agent | [AGENTS.md](AGENTS.md) |

## Build it

You need [Quarto](https://quarto.org/docs/get-started/) 1.7.32 or newer and Python 3.

```bash
tools/preview.sh     # a live copy in your browser, it follows your changes
tools/build.sh       # the whole site, into .build/docs
tools/check.sh       # must end with “All good”
```

After a push to `main`, GitHub does the same and publishes the result into the branch `gh-pages`. Nobody edits that branch.

## Licence

- **Text and drawings**: [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/) (CC BY 4.0). Use them, change them, and say who made them: Arash Bagherabadi, arashabadi.github.io.
- **Code**: [MIT](LICENSE).
- **Not included**: photographs of Arash, the figures from papers (each keeps the licence of its paper), logos and names of others, and the typeface Host Grotesk, which has the [SIL Open Font License](site/fonts/hostgrotesk-OFL.txt).
