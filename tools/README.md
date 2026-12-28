# Building, looking and checking

You need [Quarto](https://quarto.org/docs/get-started/) 1.7.32 or newer and Python 3. Node is only for one check.

```bash
tools/preview.sh     # a live copy in your browser, it follows your changes
tools/build.sh       # the whole site, into .build/docs
tools/check.sh       # all checks, a few seconds
```

`assemble.py` puts `pages/` and `site/` together in `.build/`, with one `.qmd` for each address. Quarto reads that and
writes `.build/docs`. Then `build.sh` makes scripts and styles smaller. You never edit `.build/`.

| Tool                      | What it does                                                                  |
| ------------------------- | ----------------------------------------------------------------------------- |
| `build.sh`, `preview.sh`  | see above                                                                     |
| `check.sh`                | all the checks. `--quick` runs only those that need no built site             |
| `run-code.py`             | runs the code and the experiments of the protocols, and compares or saves (`--save`) what they print |
| `check-lessons.py`        | is every protocol complete: code that ran, words for it, cards, a game?        |
| `check-pages.py`          | does every page have its parts, and is nothing private in the repository?     |
| `check-links.py`          | does every link inside the built site lead somewhere?                         |
| `check-scripts.sh`        | can every script be read?                                                     |
| `version.py`              | shows, raises or checks the version                                           |
| `contact-sheet.js`        | many moments of the homepage in one picture                                   |
| `pages.py`, `assemble.py` | the machinery. `pages.py` is the one place that knows how a page folder looks |

Scripts are formatted with the Deno that comes with Quarto: `deno fmt --line-width 120 site pages --ext js`.

## Look at the homepage

In a hidden window a browser stops animations, so a picture can be wrong. The homepage can be moved by hand from the
console:

```js
line.leap(line.at("A", 62)); // go to a place
line.frame(1 / 60); // one step in time
line.openGame("ball"); // party, run, ball or dna; line.closeGame()
```

Paste `contact-sheet.js` into the console, then `sheet([["A", 20], ["A", 62], ["C", 20]])` draws these moments side by
side and returns what Mirza says in each.

## The code of the protocols

It needs a Python with `numpy scipy anndata tifffile scikit-image 'scanpy[leiden]'`. Name it with `--python`. PBMC 3k is downloaded each time, unless a folder with `pbmc3k_raw.h5ad` is given with `--data`.

```bash
python3 tools/run-code.py                      # all pages, about a minute: is it still what the pages say?
python3 tools/run-code.py regional --save      # one page, and write its results.json
```

GitHub does not run this code. It only checks that nobody changed it after the last run. The build also makes a notebook for each page and packs the COMET kit.

## What GitHub does

`render-website.yml` runs on every push and pull request: the quick checks, the build, the links. From `main` it then
publishes `.build/docs` into the branch `gh-pages`, which holds only the site of today.
