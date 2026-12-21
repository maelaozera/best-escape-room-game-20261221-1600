# The Moonlens Observatory

[![make.fun bounty](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/maelaozera/best-escape-room-game-20261221-1600/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/maelaozera/best-escape-room-game-20261221-1600/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

You are the astronomer's apprentice, locked inside the Moonlens Observatory
at midnight. The door has **three locks** — a keypad, a set of constellation
dials, and an iron keyhole — and every answer is already in the room,
hiding in plain sight:

- a rug corner folded back over something that glints,
- gold numbers on four book spines,
- a clock stopped at 11:47, the night the comet came,
- a star chart of three watchers: the Belt, the Crown, the Twins,
- a painting that is not quite flush with the wall.

One room, one frame, a complete escape: examine, collect, combine, unlock,
and step into the dawn. Everything is hand-drawn with canvas paths and every
sound is synthesised with WebAudio — the game ships no image, font or audio
files and plays fully offline.

## Play

```sh
node serve.ts
# open http://localhost:8080
```

Or open `game/index.html` through any static file server.

- **Mouse:** click objects to examine and use them; click inventory items
  (the journal page can be re-read any time).
- **Keyboard:** Tab / arrow keys move between hotspots, Enter interacts,
  number keys work the keypads, H asks for a hint, M mutes, R restarts.
- A hint system, objective tracker, timer, move counter and star rating
  keep the escape honest.

## Layout

- `game/` — the static game (`index.html` + ES modules under `src/`:
  `room.js` paints the observatory, `main.js` runs the puzzles,
  `sound.js` synthesises every noise).
- `main.ts` — Node 22 hand-in program: copies `game/` and `screenshots/`
  to the output directory and writes `dossier.json` via
  `vendor/makefun-game.ts`.
- `screenshots/` — four real renders of the game.
- `shots.json` — the screenshot staging queries (`?shot=start|keypad|inventory|win`).

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed — see `LICENSE`. Built for the make.fun escape room bounty.
