// The screenshot scenes behind ?shot=start|play|end. Each one stages the real scene at a
// fixed moment of the session and sets window.__shotReady once it has painted twice, so a
// headless browser can capture it deterministically.

import { SCREEN_PLAY, SCREEN_BREATH } from './render.js';
import { createBreathing } from './breathing.js';

export function stageShot(name, dimmer, puzzle, breath) {
  if (name === 'start') {
    dimmer.setElapsed(0);
    puzzle.stage('start');
    return { screen: SCREEN_PLAY, time: 0 };
  }
  if (name === 'play') {
    dimmer.setElapsed(210 * 0.5);
    puzzle.stage('play');
    return { screen: SCREEN_PLAY, time: 12 };
  }
  if (name === 'end') {
    dimmer.setElapsed(210);
    puzzle.stage('end');
    breath.start();
    breath.stage('in');
    return { screen: SCREEN_BREATH, time: 0 };
  }
  dimmer.setElapsed(0);
  puzzle.stage('start');
  return { screen: SCREEN_PLAY, time: 0 };
}