# The site

How the site looks and moves. The words are in [`pages/`](../pages/). `tools/assemble.py` puts both together.

|                                                           |                                                                                                                                                       |
| --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `_quarto.yml`                                             | the settings of Quarto, and **the version of the site**                                                                                               |
| `template.html`, `page.lua`, `header.html`, `footer.html` | the frame of every page. `page.lua` fills it: menu, head with Mirza, way through the protocols                                                        |
| `scripts/`                                                | `page.js` for every page, `lesson.js` and `game.js` for the protocols, `helpers.js` shared by all, `home/` for the homepage                                         |
| `figures/`                                                | `figures.js`: people, the mouse, and `ART`, the drawings of papers and projects. `lesson-figures.js`, `comet-figures.js`: the pictures of the protocols that can be tried |
| `styles/`                                                 | `site.css` for every page. The homepage adds `home.css`, the protocols add `lesson.css`                                                               |
| `pictures/`, `fonts/`                                     | files as they are. `pictures/mirza/` is Mirza and what he can carry                                                                                   |
| `llms.txt`, `robots.txt`                                  | for machines that read the site                                                                                                                       |

No library, no Bootstrap, nothing from another server.

## The homepage

The page is one long line, and Mirza walks on it as you scroll. Everything is measured in **blocks**, one block is about
as wide as he is. `s` is how far he has come.

The line is made of parts. Every place in the code is a part and the blocks into it: `at("F", 70)`. Some scenes have a
name of their own, in `SCENES` of `world.js`, and are counted from their own beginning: `at("code", 20)`. When such a scene
moves, its view, its words and its sign move with it.

| Part          | What happens there                                                                   |
| ------------- | ------------------------------------------------------------------------------------ |
| `A`           | the opening: 3D printer, Persepolis, the flight, Birmingham, Arash between his computer and his tubes (`code`), the lab bench (`bench`), Arash at the microscope (`scope`) |
| `p`           | through the eyepiece, into the lung                                                  |
| `L`           | the airway, the virus, the dendritic cell on its way                                 |
| `C`           | the lymph node (wedding), the way back, the lung again (party)                       |
| `e`, `W`, `f` | around the edge and down                                                             |
| `D`           | the papers. Here the line runs upside down                                           |
| `q`           | a slide down                                                                         |
| `G`           | the projects                                                                         |
| `F`           | after work: run, pickleball, the tiny room he builds (`mini`), the notebook (`blog`), the flag |

| File in `scripts/home/`               | What it does                                                                           |
| ------------------------------------- | -------------------------------------------------------------------------------------- |
| `world.js`                            | the parts and the place of every scene. **Begin here when something must move**        |
| `camera.js`                           | where Mirza stands on the screen and how close we look, for a wide and a narrow screen |
| `line.js`                             | everything together: scrolling, Mirza, his moves, input, the picture of each moment    |
| `opening.js`, `places.js`             | the scenes of `A` and `L`; Persepolis and Birmingham                                   |
| `lung.js`                             | the tissue of the iBALT, placed after a published figure                               |
| `scenes.js`                           | wedding, party, vessel and other scenes                                                |
| `compute.js`, `bench.js`, `mini.js`   | the scenes `code`, `bench` and `mini`                                                  |
| `kit.js`                              | pens, arms and hands for these three, and the outline of a lung                        |
| `games.js`, `court.js`, `dna.js`      | the games: party and run, pickleball, DNA                                              |
| `pages/0-home/1-index/files/story.js` | what he says, from which block to which, the signs, and what the menu underlines       |

If a scene moves, four things move with it: its place (`world.js`), the view (`camera.js`, both lists), what he says
there (`story.js`), and the sign or the menu line (`story.js`).

`front` in `line.js` is how far the world is already drawn, about 19 blocks before him. `rise(k)` lets something appear
once `front` has passed `k`. Leave empty line between two scenes, so that the next one appears only after the last one
has left the middle.

## Rules that are easy to break

- Scrolling is never blocked. A game opens from its button, and leaving it returns to the same place.
- With `prefers-reduced-motion` nothing moves by itself, and there are no games.
- The end stays: after Blog comes the flag, then “Now you know Arash. Say hello?”.
- One frame of the homepage takes about a millisecond at most. Measure sizes once, not in every frame. `loop()` in `line.js` draws less often when nobody does anything, and fewer points on a slow device.
- A canvas colour that does not exist throws an error. The names are `ground mass stone tee text mirza fdc cast`, on the
  homepage also `soft`.
- Records of the games stay in the visitor’s browser (`localStorage`, key `mirza`). No cookies, no tracking.
