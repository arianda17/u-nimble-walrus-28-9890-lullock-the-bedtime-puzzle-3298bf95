// The dusk clock: the scene's progress from the bright opening to the dim end. It is the
// only clock that matters to the light and the sound, and it never shows as a number.
// It eases smoothly, never steps, and never runs backwards.

import { ENDING, OPENING, SESSION_SECONDS, SOUND_ENDING, SOUND_OPENING } from './config.js';

function smoothstep(t) {
  t = Math.max(0, Math.min(1, t));
  return t * t * (3 - 2 * t);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerpColor(a, b, t) {
  return [
    Math.round(lerp(a[0], b[0], t)),
    Math.round(lerp(a[1], b[1], t)),
    Math.round(lerp(a[2], b[2], t)),
  ];
}

export function createDimmer() {
  let elapsed = 0;
  return {
    /** Advance the dusk clock by dt seconds (capped at the end of the session). */
    step(dt) {
      elapsed = Math.min(elapsed + dt, SESSION_SECONDS);
    },
    /** 0..1, the eased progress the light and sound follow. */
    dusk() {
      return smoothstep(elapsed / SESSION_SECONDS);
    },
    /** Set the clock directly (used to stage screenshot scenes). */
    setElapsed(seconds) {
      elapsed = Math.max(0, Math.min(seconds, SESSION_SECONDS));
    },
    /** The palette at a given eased dusk value (0..1). */
    paletteAt(dusk) {
      return {
        sky: lerpColor(OPENING.sky, ENDING.sky, dusk),
        glow: lerpColor(OPENING.glow, ENDING.glow, dusk),
        piece: lerpColor(OPENING.piece, ENDING.piece, dusk),
        socket: lerpColor(OPENING.socket, ENDING.socket, dusk),
        text: lerpColor(OPENING.text, ENDING.text, dusk),
        dim: lerpColor(OPENING.dim, ENDING.dim, dusk),
      };
    },
    /** The master sound level at a given eased dusk value (0..1). */
    soundLevelAt(dusk) {
      return lerp(SOUND_OPENING, SOUND_ENDING, dusk);
    },
  };
}