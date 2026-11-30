// The slow rotating puzzle: one piece at a time drifts into view; the player turns it
// gently (keys or drag) until it finds a waiting socket and settles in. There is no
// wrong socket and no fail state — the piece simply nests into the nearest one and
// the next piece appears. The whole session is this one puzzle, complete when all
// sockets are filled, then the breathing cue begins.

import { SETTLE_RADIUS, SETTLE_PULL, SETTLE_HOLD, SOCKET_COUNT, TURN_SPEED } from './config.js';

function wrapAngle(a) {
  while (a <= -Math.PI) a += 2 * Math.PI;
  while (a > Math.PI) a -= 2 * Math.PI;
  return a;
}

function angleDiff(a, b) {
  let d = a - b;
  while (d <= -Math.PI) d += 2 * Math.PI;
  while (d > Math.PI) d -= 2 * Math.PI;
  return d;
}

/** The socket positions around the ring — evenly spaced, offset by a golden angle
  * so the puzzle feels organic, not mechanical. The player never sees these numbers. */
function makeSockets() {
  const out = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < SOCKET_COUNT; i++) out.push(wrapAngle(i * golden));
  return out;
}

export function createPuzzle() {
  const sockets = makeSockets();
  let settled = 0;
  let phase = 'turning'; // 'turning' | 'settling' | 'held' | 'done'
  let currentAngle = 0;
  let desiredAngle = 0; // where the player is asking the piece to go
  let settleFrom = 0; // angle at the moment settling began
  let settleTo = 0; // the socket angle it settles into
  let settleProgress = 0; // 0..1 during the visual settle animation
  let idleTime = 0; // seconds since the last turn input
  let holdTimer = 0; // seconds spent resting at a settled socket
  const settledAngles = [];

  function placeNext() {
    // The next piece appears a gentle turn away from its socket.
    currentAngle = wrapAngle(sockets[settled] + 1.2);
    desiredAngle = currentAngle;
    idleTime = 0;
  }

  placeNext();

  return {
    sockets,
    settledAngles,
    get settledCount() {
      return settled;
    },
    get phase() {
      return phase;
    },
    get currentAngle() {
      return currentAngle;
    },
    get settleProgress() {
      return settleProgress;
    },

    /** The angle the piece is drawn at (includes the settle easing). */
    visualAngle() {
      if (phase === 'settling') {
        return wrapAngle(settleFrom + angleDiff(settleTo, settleFrom) * settleProgress);
      }
      return currentAngle;
    },

    /** The socket the piece is settling into (for drawing the glow). */
    settlingSocket() {
      return phase === 'settling' || phase === 'held' ? settleTo : null;
    },

    /** Feed the player's turn intent in radians (from keys or a drag). */
    turn(delta) {
      if (phase !== 'turning' || delta === 0) return;
      desiredAngle = wrapAngle(desiredAngle + delta);
      idleTime = 0;
    },

    /** Called once per fixed step. */
    step(dt) {
      if (phase === 'turning') {
        // Ease currentAngle toward desiredAngle at a calm maximum speed.
        const diff = angleDiff(desiredAngle, currentAngle);
        const maxTurn = TURN_SPEED * dt;
        currentAngle = wrapAngle(currentAngle + Math.max(-maxTurn, Math.min(maxTurn, diff)));
        idleTime += dt;

        // Find the nearest socket.
        let nearest = sockets[0];
        let nearestDist = Math.abs(angleDiff(currentAngle, nearest));
        for (let i = 1; i < sockets.length; i++) {
          const d = Math.abs(angleDiff(currentAngle, sockets[i]));
          if (d < nearestDist) {
            nearestDist = d;
            nearest = sockets[i];
          }
        }

        // Magnetic pull once close, so the piece is drawn in rather than snapped.
        if (nearestDist < SETTLE_RADIUS * 1.6) {
          const pull = Math.min(1, SETTLE_PULL * dt);
          currentAngle = wrapAngle(currentAngle + angleDiff(nearest, currentAngle) * pull);
          desiredAngle = currentAngle; // the pull takes over the intent
        }

        // Settle only when close AND the player has been still for a breath.
        if (nearestDist < SETTLE_RADIUS && idleTime > 0.7) {
          phase = 'settling';
          settleFrom = currentAngle;
          settleTo = nearest;
          settleProgress = 0;
        }
      } else if (phase === 'settling') {
        settleProgress = Math.min(1, settleProgress + dt / 1.3);
        if (settleProgress >= 1) {
          currentAngle = settleTo;
          settledAngles.push(settleTo);
          settled++;
          if (settled >= SOCKET_COUNT) {
            phase = 'done';
          } else {
            phase = 'held';
            holdTimer = 0;
          }
        }
      } else if (phase === 'held') {
        holdTimer += dt;
        if (holdTimer >= SETTLE_HOLD) {
          phase = 'turning';
          placeNext();
        }
      }
    },

    /** Stage a specific state for a screenshot. */
    stage(name) {
      settled = 0;
      settledAngles.length = 0;
      phase = 'turning';
      settleProgress = 0;
      idleTime = 0;
      holdTimer = 0;
      if (name === 'start') {
        placeNext();
      } else if (name === 'play') {
        settledAngles.push(sockets[0], sockets[1], sockets[2]);
        settled = 3;
        currentAngle = wrapAngle(sockets[3] + 0.5);
        desiredAngle = currentAngle;
      } else if (name === 'end') {
        for (let i = 0; i < sockets.length; i++) settledAngles.push(sockets[i]);
        settled = SOCKET_COUNT;
        phase = 'done';
      }
    },

    isDone() {
      return phase === 'done';
    },
  };
}