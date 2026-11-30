[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/arianda17/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/arianda17/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

# Lullock

Lullock is the bedtime puzzle that dims you to sleep — one slow rotating puzzle you play
to switch off. You turn a single luminous piece with the arrow keys, A/D, or by dragging,
and settle it into one of seven soft sockets waiting around a ring. There is no wrong
socket, no score, no timer and no fail state: the piece turns at a gentle pace, and as the
session goes on the whole scene gradually dims and the sound gradually quiets. When all the
sockets are filled, the session closes on a short breathing cue — a circle that grows as
you breathe in and shrinks as you breathe out, with the words shown on screen.

## How to open it

Serve `game/` with any static HTTP server and open `game/index.html` in desktop Chrome. No
install, no build step, no network: every script and every pixel is a local file.

With Node 22:

    node serve.ts
    # open http://localhost:8080

Then play at your own pace. The game ends itself with a breathing cue; close the tab when
you're ready.

## Contents

- `game/` — the app: `index.html` plus plain ES modules under `game/src/` (one clear job
  each: config, dimmer, sound, puzzle, breathing, render, input, shots, main), no library,
  no network.
- `vendor/makefun-game.ts` — the make.fun dossier library (unchanged, vendored).
- `main.ts` — the hand-in program (copies `game/` and `screenshots/` to `/output` and writes
  `dossier.json`).
- `screenshots/` — real browser renders of the three session states: bright start, dimmed
  middle, breathing cue end.
- `serve.ts` — a tiny local static server for development.
- `LICENSE` — MIT.

## Screenshots

1-start.jpg — bright opening, the first piece waiting near its socket.
2-play.jpg — mid-session, part of the ring filled, scene dimmed and sound quieted.
3-end.jpg — the closing breathing cue.