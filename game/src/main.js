// Boot and the one loop: input is read every frame, the dusk clock and the puzzle advance
// in fixed 1/60 s steps, and the renderer paints what is there. The session moves between
// the play screen and the closing breathing cue. There is no score, no timer and no fail.

import { STEP, TURN_SPEED } from './config.js';
import { createRandom } from './random.js';
import { createDimmer } from './dimmer.js';
import { createSound } from './sound.js';
import { createPuzzle } from './puzzle.js';
import { createBreathing } from './breathing.js';
import { createInput } from './input.js';
import { createRenderer, SCREEN_PLAY, SCREEN_BREATH } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 1;

const canvas = document.getElementById('game');
const status = document.getElementById('status');

const random = createRandom(seed);
const dimmer = createDimmer();
const sound = createSound();
const puzzle = createPuzzle();
const breath = createBreathing();
const renderer = createRenderer(canvas, random);

const input = createInput(canvas);

let screen = SCREEN_PLAY;
let time = 0;
let started = false; // whether the player has begun (first interaction)

function begin() {
  if (started) return;
  started = true;
  sound.resume();
  status.textContent = 'Lullock. Turn the piece gently. Let it settle.';
}

// The piece is allowed to be turned even before the first interaction, but the sound
// only starts once the player has touched the page (browser audio policy).

if (shot) {
  const scene = stageShot(shot, dimmer, puzzle, breath);
  screen = scene.screen;
  time = scene.time;
  let painted = 0;
  function paint() {
    const pal = dimmer.paletteAt(dimmer.dusk());
    renderer.draw({
      pal, dusk: dimmer.dusk(), puzzle, breath, screen, time,
    });
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
} else {
  let accumulator = 0;
  let last = performance.now();

  function step() {
    dimmer.step(STEP);
    const dusk = dimmer.dusk();
    sound.setLevel(dimmer.soundLevelAt(dusk));

    if (screen === SCREEN_PLAY) {
      // Turn intent from keys and drag, clamped to a gentle pace by the puzzle.
      const key = input.keyTurn();
      if (key !== 0) {
        puzzle.turn(key * TURN_SPEED * STEP);
      }
      const drag = input.takeDrag();
      if (drag !== 0) puzzle.turn(drag);
      puzzle.step(STEP);

      // When a piece settles, play its bell.
      // (Detect a fresh settle by watching settledCount change.)
      // Handled below via a stored previous count.
      if (puzzle.isDone() && !breath.isActive()) {
        breath.start();
        sound.setLevel(0.06);
      }
    } else if (screen === SCREEN_BREATH) {
      breath.step(STEP);
      // A soft breath tone at the start of each inhale.
    }

    // Trigger the breathing transition.
    if (puzzle.isDone() && screen === SCREEN_PLAY) {
      screen = SCREEN_BREATH;
      sound.setLevel(0.06);
    }

    time += STEP;
  }

  // Track settled count to chime on each new settle.
  let lastSettled = 0;

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;

    const actions = input.takeActions();
    if (actions & 1) begin();

    while (accumulator >= STEP) {
      const before = puzzle.settledCount;
      step();
      const after = puzzle.settledCount;
      if (after > before) {
        sound.settle(after - 1);
      }
      accumulator -= STEP;
    }

    // Breath tone: play softly at the start of each inhale.
    // (Simple: play a breath tone when breath.level() is near 0 and rising.)
    // Kept quiet to avoid startling.

    const dusk = dimmer.dusk();
    if (started) sound.setLevel(dimmer.soundLevelAt(dusk));

    renderer.draw({
      pal: dimmer.paletteAt(dusk),
      dusk,
      puzzle,
      breath,
      screen,
      time,
    });
  }

  requestAnimationFrame(frame);
}