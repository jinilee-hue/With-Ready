# With-Ready games

These are With-Ready's own copies of four G-Learning games (2026-12-29). They are changed here for the Poly Phonics
pre-school curriculum. The original game repos are left alone, and a change here does not reach them (or the other way round).

| Folder | Copied from | Commit |
|---|---|---|
| `puzzle/` | jinilee-hue/Phonics-Puzzle | b022342 |
| `croco/` | jinilee-hue/Croco-Phonics | 620e905 |
| `toy-catch/` | jinilee-hue/Toy-Catch | 61bd2bb |
| `eye-catch/` | jinilee-hue/Eye-Catch | 023f7ba |

- The copies contain each repo's tracked files only. The local `design/` folders and the `실행.command` launchers were not copied.
- Weeks: `tools/build_data.mjs` (`PLAY`) places the games following slide 11 of the curriculum deck.
- Links: the app opens `games/<folder>/?week=N`. Puzzle, Croco and Eye Catch also get `&lesson=N`.
- Game days (2026-12-30): one page and one table. `days.js` lists every curriculum day that has its game and words
  (now W1 D3–5, W2 D1–5). The app opens those days as `play.html?week=W&day=D`, and `play.html` opens the row's game
  with the same week and day. Each game's `js/ready.js` takes its words from the same row.
  - To add a day: add a row to `days.js`. If a word has no picture or voice in that game yet, run the game's
    `tools/build_ready.py`; it reads the table.
  - Then run `node tools/build_data.mjs`. That day's app card now opens `play.html`.
  - Days without a row (W3–7) open the game's own URL, as before.
- Live: https://jinilee-hue.github.io/With-Ready/games/puzzle/ (and so on). Locally: http://127.0.0.1:5471/games/puzzle/
- Font (2026-12-30): Puzzle, Croco and Toy Catch draw their text in Poly Teachers, the font the FPR font guide
  (Poly_Phonics_Font_Pack v1.1) asks for. `fonts/build.py` writes each game's `css/font.css` and Toy Catch's 3D
  letters (`toy-catch/js/font3d.js`) from `fonts/poly-teachers/` (SIL OFL 1.1, full text in `OFL.txt`). After a font
  change, re-bake Croco's title letters and result banners (`croco/tools/make_orbit_letters.py`, `make_banner_text.py`).
  Report (the guide's commercial font) is not in this repo and must not be added.
- The games' build tools still read the shared `phonics-kit` from `~/Documents/Jini/2026/Phonics/phonics-kit`.
