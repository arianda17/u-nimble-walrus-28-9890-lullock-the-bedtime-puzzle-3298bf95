// Keyboard and pointer input. Held keys give a turn direction; one-shot presses (start,
// resume) are queued as bit flags. A pointer drag turns the piece to follow the finger,
// but the piece eases at its own gentle pace — a fast flick never snaps it.

export const ACTION_START = 1;

const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);
const START = new Set(['Space', 'Enter']);

export function createInput(target) {
  let left = false;
  let right = false;
  let actions = 0;
  let dragging = false;
  let lastPointerAngle = null;
  let dragDelta = 0;

  function angleFromPointer(event) {
    const rect = target.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return Math.atan2(event.clientY - cy, event.clientX - cx);
  }

  window.addEventListener('keydown', (event) => {
    if (LEFT.has(event.code)) left = true;
    else if (RIGHT.has(event.code)) right = true;
    else if (START.has(event.code)) {
      if (!event.repeat) actions |= ACTION_START;
    } else return;
    event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    if (LEFT.has(event.code)) left = false;
    else if (RIGHT.has(event.code)) right = false;
  });
  window.addEventListener('blur', () => {
    left = false;
    right = false;
    dragging = false;
    lastPointerAngle = null;
  });

  target.addEventListener('pointerdown', (event) => {
    dragging = true;
    lastPointerAngle = angleFromPointer(event);
    actions |= ACTION_START;
    target.setPointerCapture(event.pointerId);
  });
  target.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    const a = angleFromPointer(event);
    if (lastPointerAngle !== null) {
      let d = a - lastPointerAngle;
      while (d <= -Math.PI) d += 2 * Math.PI;
      while (d > Math.PI) d -= 2 * Math.PI;
      dragDelta += d;
    }
    lastPointerAngle = a;
  });
  target.addEventListener('pointerup', () => {
    dragging = false;
    lastPointerAngle = null;
  });
  target.addEventListener('pointercancel', () => {
    dragging = false;
    lastPointerAngle = null;
  });

  return {
    /** -1, 0 or 1: the turn direction from held keys. */
    keyTurn() {
      return (right ? 1 : 0) - (left ? 1 : 0);
    },
    /** Radians the drag has turned since the last call (consumed once). */
    takeDrag() {
      const d = dragDelta;
      dragDelta = 0;
      return d;
    },
    takeActions() {
      const t = actions;
      actions = 0;
      return t;
    },
    isDragging() {
      return dragging;
    },
  };
}