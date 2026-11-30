// Every tuning number and colour in one place. The scene is a fixed 1280x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

// ---- the session's shape ----------------------------------------------------
// A session is one slow rotating puzzle. There is no score, no timer and no fail state:
// the only clock is `progress`, which eases from 0 (bright opening) to 1 (dim end) and
// never once appears on screen as a number. The light and the sound both follow it.

/** How long a whole session lasts, in seconds, from the first turn to the breathing cue. */
export const SESSION_SECONDS = 210;

/** How long the closing breathing cue lasts, in seconds (three slow breaths). */
export const BREATH_SECONDS = 24;

// ---- the piece and its turning ---------------------------------------------
// The piece turns at a gentle pace: a full turn takes many seconds, never a flick.

/** Radians the piece turns per second while a turn key or drag is held. */
export const TURN_SPEED = 0.55;

/** How strongly the piece is pulled toward the nearest socket once it is close (per second). */
export const SETTLE_PULL = 2.4;

/** How close (radians) the piece must be to a socket before it is drawn in and settles. */
export const SETTLE_RADIUS = 0.22;

/** How long the piece rests settled before the next one drifts in, in seconds. */
export const SETTLE_HOLD = 2.6;

// ---- the sockets -----------------------------------------------------------
// Each socket is a faint notch waiting at a fixed angle around the ring. The piece
// settles into whichever socket it is turned nearest to; there is no wrong answer.

/** How many sockets wait around the ring in one session. */
export const SOCKET_COUNT = 7;

// ---- light and sound follow progress ---------------------------------------
// Both are smooth, monotonic eases of `progress`: no jump in light, no jump in volume.

/** The palette at the bright opening (progress 0). */
export const OPENING = {
  sky: [46, 58, 84],
  glow: [120, 150, 190],
  piece: [236, 214, 160],
  socket: [150, 168, 198],
  text: [232, 236, 244],
  dim: [70, 84, 110],
};

/** The palette at the dim end (progress 1): the same hues, far lower in light. */
export const ENDING = {
  sky: [10, 14, 26],
  glow: [34, 44, 66],
  piece: [150, 140, 110],
  socket: [70, 82, 104],
  text: [150, 158, 176],
  dim: [18, 24, 40],
};

/** The master sound level at the opening and at the dim end (0..1). */
export const SOUND_OPENING = 0.5;
export const SOUND_ENDING = 0.04;

/** The breathing cue's own soft tone level (0..1), independent of the fading bed. */
export const BREATH_TONE = 0.16;

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';