// All sound is synthesized here with WebAudio: no files, no network. A soft bed of two
// low tones holds the room, a warm bell marks each settled piece, and a slow breathing tone
// swells and falls with the closing cue. The whole bed's level follows the dusk clock, so
// the sound quiets as the light dims — gradually, with no jump.

import { BREATH_TONE } from './config.js';

export function createSound() {
  let ctx = null;
  let master = null; // the bed's level, set from the dusk clock
  let bedGain = null;
  let started = false;

  function ensure() {
    if (ctx) return ctx;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    ctx = new Ctx();
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    bedGain = ctx.createGain();
    bedGain.gain.value = 0.5;
    bedGain.connect(master);
    // A low, warm drone: two detuned sines an octave apart, barely moving.
    for (const [freq, detune] of [[110, -4], [220, 3]]) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      osc.detune.value = detune;
      const g = ctx.createGain();
      g.gain.value = 0.06;
      osc.connect(g).connect(bedGain);
      osc.start();
    }
    return ctx;
  }

  return {
    /** Call from a user gesture so the browser lets the audio start. */
    resume() {
      const c = ensure();
      if (c && c.state === 'suspended') c.resume();
      started = true;
    },
    /** Set the bed's master level (0..1) from the dusk clock. Smooth, no jump. */
    setLevel(level) {
      if (!ctx || !master) return;
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setTargetAtTime(Math.max(0, level), now, 0.6);
    },
    /** A warm bell for a settled piece: a soft sine with a long, gentle decay. */
    settle(index) {
      const c = ensure();
      if (!c || !started) return;
      const scale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33];
      const freq = scale[index % scale.length];
      const osc = c.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const g = c.createGain();
      const now = c.currentTime;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.22, now + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
      osc.connect(g).connect(master);
      osc.start(now);
      osc.stop(now + 2.6);
    },
    /** A single soft breath tone, swelling and falling over `seconds`. */
    breath(seconds) {
      const c = ensure();
      if (!c || !started) return;
      const osc = c.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = 196;
      const g = c.createGain();
      const now = c.currentTime;
      const peak = BREATH_TONE;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(peak, now + seconds * 0.45);
      g.gain.linearRampToValueAtTime(0.0001, now + seconds * 0.95);
      osc.connect(g).connect(master);
      osc.start(now);
      osc.stop(now + seconds + 0.1);
    },
    /** True once the audio context exists and is running. */
    ready() {
      return started && ctx && ctx.state === 'running';
    },
  };
}