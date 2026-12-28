# Design demos

Homepage designs I tried for [arashabadi.github.io](https://arashabadi.github.io/). They live only on this branch, and the live site does not use them. The public copy is in [arashabadi/design-demos](https://github.com/arashabadi/design-demos).

**[Open the demos](https://arashabadi.github.io/design-demos/)**

| Demo | Idea | Built with |
|---|---|---|
| Original | The live homepage, December 2026 | Quarto |
| Pink plate | A 384-well plate | Quarto |
| 1. One cell | One cell that changes as you scroll | Canvas |
| 2. Focal depth | Focusing through layers | Canvas |
| 3. The machine | A lab robot, drawn in lines | three.js |
| 4. Pure type | Typography only | HTML and CSS |
| 5. Strider | A six-legged robot scanning a tissue diorama | three.js |
| 6. Assembler | Robot arms building each subject out of cells | three.js |
| 7. The stack | A cutaway tower with one subject per floor | three.js |
| 8. Seven blocks | The stack as a playable voxel story | three.js |
| 9. Four verbs | Eight lamps, one hidden rule: watch, poke, zoom, rewind | HTML and canvas, quick demo |
| 10. No past | A drawn scene that no earlier frame could have made | HTML and canvas, quick demo |
| 11. What is running? | A shape that crosses the field while no square moves | HTML and canvas, quick demo |
| 12. The map | Shape the ground, let it rain, then find a tissue | HTML and canvas, quick demo |
| 13. The missing panel | Two different stories fit the same comic | HTML and canvas, quick demo |
| 14. Shadow | One object, three hidden shadows to find, and other objects that cast the same one | WebGL, no libraries |
| 15. Made by hand | A day of light in a miniature room, waiting for photos of a real one | Photos and canvas |
| 16. Night shift | A game in a miniature room: MEMO the robot, seven places, one flu virus | three.js |
| 17. One world | An earlier homepage: a field of cells that becomes every scene, with MEMO on the ground line | HTML and canvas, no libraries |
| 18. Mirza | An earlier homepage: give Mirza a word and a world grows from it, with a blue cell hidden in every scene | HTML and canvas, no libraries |
| 19. One line | An earlier homepage: a small robot walks one line in every direction, and a jump changes the world | HTML and canvas, no libraries |
| 20. Closed line | An earlier homepage: Mirza finds out who Arash is, and the line ends where it began | HTML and canvas, no libraries |
| 21. The wedding and the party | The live homepage: a lymph node as a wedding, an iBALT as a party, and three short games beside the story | HTML and canvas, no libraries |
| 22. Next ideas | Sketches, not on the site: four ways to begin the story, pickleball with movement and force, and a small DNA game | HTML and canvas, no libraries |

## Use one as a template

Each `.html` file in this folder is a finished page in a single file. To change a design, work from the source in `src/`:

```bash
git clone --depth 1 -b dev https://github.com/arashabadi/arashabadi.github.io.git
cd arashabadi.github.io
python3 -m http.server 8000
```

Then open <http://localhost:8000/design-demos/src/8-seven-blocks.html>. There is no build step.

What to edit:

- **Your text and links:** `src/shared.js` for designs 1 to 4, `stations` in `src/kit.js` for designs 5 to 8.
- **The story in Seven blocks:** `tale` in `src/8-seven-blocks.html`.
- **The floors, roof and island:** `src/stack-world.js`. Each floor is one function.
- **The voxel engine:** `src/voxel.js`. It works on its own with three.js.
- **The row of numbers that switches designs:** the end of `src/shared.js`. Delete it for a real site.

To pack a page back into one file you need esbuild. On a Mac with [Quarto](https://quarto.org/) installed it is found for you. Anywhere else, set `ESBUILD` to the path of your copy.

```bash
python3 design-demos/export.py . design-demos/src/8-seven-blocks.html my-page.html
```

Designs 9 to 13 are quick demos in `small/`, about 8 KB each with no libraries. Edit a file in `small/parts/`, then run `python3 design-demos/small/build.py`.

Design 14 is in `shadow/`, about 24 KB with no libraries. Edit `shadow/page.html`, then run `python3 design-demos/shadow/build.py`. To cast other shapes, change `parts` in `shadow/find_object.py`; it looks for outlines that one solid can cast, needs numpy, and takes about half a minute.

Design 15 is in `made-by-hand/`. The room in it is a computer-drawn stand-in. To use photos of your own miniature, put them in a folder and run `python3 design-demos/made-by-hand/prepare.py my-photos`. The top of that file says which photos it needs, and `made-by-hand/PHOTO-GUIDE.fa.md` explains how to take them, in Persian.

Design 16 is in `night-shift/`. The words and places are in `story.js`, the game is in `game.js` and the room is in `world.js`. After a change run `python3 design-demos/night-shift/build.py`; it needs esbuild, which Quarto includes. Photos of a real room can replace the wallpaper, floor, rug, pictures and last scene: see `night-shift/photos/photos.js`, or `night-shift/PHOTOS.fa.md` in Persian.

Design 17 is in `one-world/`, about 40 KB with no libraries. The text is in `page.html`, the scenes and MEMO are in `home.js`. After a change run `python3 design-demos/one-world/build.py`.

Design 18 is in `mirza/`, about 70 KB with no libraries, dark by default. The text is in `page.html`, the scenes are in `home.js`, the cells are in `world.js` and the character is in `mirza.js`. After a change run `python3 design-demos/mirza/build.py`; it needs esbuild, which Quarto includes.

Design 19 is in `one-line/`, about 65 KB with no libraries. The path, the spoken lines and the robot are in `line.js`, the plain text is in `page.html`. After a change run `python3 design-demos/one-line/build.py`; it needs esbuild, which Quarto includes.

Design 20 is in `closed-line/`, about 80 KB with no libraries. The path, the spoken lines and the robot are in `line.js`; the person, the mouse and the pictures on the cards are in `figures.js`. After a change run `python3 design-demos/closed-line/build.py`; it needs esbuild, which Quarto includes.

Design 21 is in `wedding-and-party/`, about 160 KB with no libraries. The path, the spoken lines and the robot are in `line.js`, the pictures are in `scenes.js` and `figures.js`, and the three games are in `games.js`. After a change run `python3 design-demos/wedding-and-party/build.py`; it needs esbuild, which Quarto includes.

Design 22 is in `next-ideas/`, about 85 KB with no libraries: the openings in `opening.js`, pickleball in `court.js`, the DNA game in `dna.js`. After a change run `python3 design-demos/next-ideas/build.py`; it needs esbuild, which Quarto includes.

## License

The code is under the [MIT License](../LICENSE). Please replace my name, photo, text and links with your own. three.js has its own [MIT license](../assets/vendor/three.LICENSE.txt).
