// The closing breathing cue: a soft circle that grows on "breathe in" and shrinks on
// "breathe out", with the words shown. Three slow breaths, then the room settles.
// No score, no prompt to continue, no game over — just the breath, then stillness.

import { BREATH_SECONDS } from './config.js';

/** One breath cycle: a slow inhale, a brief still, a slow exhale. */
const INHALE = 4.2;
const HOLD = 0.6;
const EXHALE = 5.6;
const CYCLE = INHALE + HOLD + EXHALE;

export function createBreathing() {
  let elapsed = 0;
  let active = false;
  return {
    start() {
      active = true;
      elapsed = 0;
    },
    isActive() {
      return active;
    },
    /** True once the cue has run its full length. */
    isFinished() {
      return elapsed >= BREATH_SECONDS;
    },
    step(dt) {
      if (!active) return;
      elapsed = Math.min(elapsed + dt, BREATH_SECONDS);
    },
    /** 0..1 how full the breath is right now (grows on inhale, falls on exhale). */
    level() {
      if (!active) return 0;
      const t = elapsed % CYCLE;
      if (t < INHALE) return t / INHALE;
      if (t < INHALE + HOLD) return 1;
      return 1 - (t - INHALE - HOLD) / EXHALE;
    },
    /** The word to show: 'breathe in', 'breathe out', or a still moment. */
    word() {
      if (!active) return '';
      const t = elapsed % CYCLE;
      if (t < INHALE + 0.2) return 'breathe in';
      if (t > INHALE + HOLD - 0.2 && t < INHALE + HOLD + EXHALE) return 'breathe out';
      if (t >= INHALE && t <= INHALE + HOLD) return 'hold';
      return 'breathe out';
    },
    /** Stage a specific phase for a screenshot. */
    stage(phase) {
      active = true;
      if (phase === 'in') elapsed = INHALE * 0.7;
      else if (phase === 'out') elapsed = INHALE + HOLD + EXHALE * 0.3;
      else elapsed = 0;
    },
    elapsed() {
      return elapsed;
    },
  };
}