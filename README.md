# RAEA Games

Static site with two games. No build step, no server, no dependencies.

- `wordle/` – Wordle for rocketry, aerospace and engineering (5, 6, 7 and 8 letter modes; Daily and Unlimited).
- `jeopardy/` – Team Jeopardy board for meetings (two rounds, Daily Doubles, Final Jeopardy).
- `index.html` – landing page linking both.

## Put it on GitHub Pages
1. Create a new public repository on GitHub (for example `raea-games`).
2. Upload everything in this folder to the repository root (Add file → Upload files, drag the folder contents in, Commit).
3. Settings → Pages → Build and deployment → Source: **Deploy from a branch**, Branch: **main**, folder **/ (root)** → Save.
4. After a minute or two the site is live at `https://<your-username>.github.io/raea-games/`.
   Wordle: `.../raea-games/wordle/` · Jeopardy: `.../raea-games/jeopardy/`

You can also just double-click `index.html` to run everything offline from your computer.

## Edit Wordle
- **Answer words:** `wordle/words.js`. One line per word: `["WORD", "Category", "Short definition"]`.
  Length (5–8) decides which mode it appears in. Categories show up as the hint.
- **Game name:** `TITLE` at the top of `wordle/app.js`.
- **Allowed guesses:** `wordle/dict/dictN.js` (English word list from the MIT-licensed
  `word-list` package; license in `wordle/dict/WORD-LIST-LICENSE.txt`). Every answer word is always accepted
  as a guess, even names like GODDARD that are not in the dictionary.
- Daily puzzles are the same for everyone on the same date. Unlimited never repeats a word until the whole
  bank for that length has been played.

## Edit Jeopardy
- All clues live in `jeopardy/questions.js`. Each clue is `["clue text", "answer"]`, cheapest first.
- Add or remove categories or a whole round; the board resizes itself.
- Timer length: `TIMER_SECONDS` at the top of `jeopardy/game.js` (0 hides it).
- Controls: click a tile, **Space** reveals, mark teams + or −, **Done** uses up the tile, **Esc** backs out.
  One random Daily Double per round. Scores survive a page reload; **New game** (click twice) resets them.
