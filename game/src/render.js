// Drawing only: a calm night sky, a ring at the centre, faint sockets waiting around it,
// the luminous piece the player turns, and the soft marks of pieces already settled.
// Everything is low-contrast and muted; as the dusk clock advances the whole palette eases
// toward deep night, but the piece and the ring stay just readable. A scatter of dim stars
// gives the sky depth. Text is used sparingly and only where it helps.

import { FIELD, FONT } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_BREATH = 'breath';

const CX = FIELD.width / 2;
const CY = FIELD.height / 2;
const RING = 190; // radius of the socket ring
const PIECE_LEN = 74; // how far the piece reaches from the ring
const PIECE_W = 30;

function rgba(c, a) {
  return `rgba(${c[0]},${c[1]},${c[2]},${a})`;
}

/** A faint scatter of stars, fixed in the sky, that brighten a touch as the room darkens. */
function makeStars(random) {
  const stars = [];
  for (let i = 0; i < 90; i++) {
    stars.push({
      x: random() * FIELD.width,
      y: random() * FIELD.height * 0.85,
      r: 0.6 + random() * 1.1,
      a: 0.15 + random() * 0.35,
    });
  }
  return stars;
}

export function createRenderer(canvas, random) {
  const ctx = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  const stars = makeStars(random);

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const w = Math.round(window.innerWidth * ratio);
    const h = Math.round(window.innerHeight * ratio);
    canvas.width = w;
    canvas.height = h;
    view.scale = Math.min(w / FIELD.width, h / FIELD.height);
    view.x = (w - FIELD.width * view.scale) / 2;
    view.y = (h - FIELD.height * view.scale) / 2;
  }

  function drawSky(pal, dusk) {
    // A vertical gradient from a slightly lighter horizon to deep sky.
    const g = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    g.addColorStop(0, rgba(pal.sky, 1));
    g.addColorStop(1, rgba(pal.dim, 1));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);

    // A soft glow low in the sky, like the last of the light.
    const glow = ctx.createRadialGradient(CX, FIELD.height * 0.78, 20, CX, FIELD.height * 0.78, 520);
    glow.addColorStop(0, rgba(pal.glow, 0.18 * (1 - dusk * 0.6)));
    glow.addColorStop(1, rgba(pal.glow, 0));
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);

    // Stars: faint, a little brighter as the room darkens.
    const starAlpha = 0.5 + dusk * 0.5;
    for (const s of stars) {
      ctx.fillStyle = rgba([235, 238, 246], s.a * starAlpha);
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawRing(pal) {
    // The ring the sockets sit on: a thin, low-contrast circle.
    ctx.strokeStyle = rgba(pal.socket, 0.22);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(CX, CY, RING, 0, Math.PI * 2);
    ctx.stroke();
  }

  function drawSocket(angle, pal, filled) {
    const x = CX + Math.cos(angle) * RING;
    const y = CY + Math.sin(angle) * RING;
    if (filled) {
      // A settled piece: a soft luminous petal pointing outward.
      drawPetal(x, y, angle, pal.piece, 0.85, 1);
    } else {
      // An empty socket: a faint notch, a small hollow.
      ctx.fillStyle = rgba(pal.socket, 0.16);
      ctx.beginPath();
      ctx.arc(x, y, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = rgba(pal.socket, 0.3);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x, y, 7, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  /** A petal shape pointing along `angle`, centred at (x,y). */
  function drawPetal(x, y, angle, color, alpha, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    ctx.fillStyle = rgba(color, alpha);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(PIECE_W, -PIECE_LEN * 0.5, 0, -PIECE_LEN);
    ctx.quadraticCurveTo(-PIECE_W, -PIECE_LEN * 0.5, 0, 0);
    ctx.fill();
    // A soft highlight along the spine.
    ctx.strokeStyle = rgba([255, 250, 235], alpha * 0.35);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.lineTo(0, -PIECE_LEN + 8);
    ctx.stroke();
    ctx.restore();
  }

  function drawPiece(pal, puzzle, time) {
    if (puzzle.phase === 'done') return;
    const angle = puzzle.visualAngle();
    const x = CX + Math.cos(angle) * RING;
    const y = CY + Math.sin(angle) * RING;
    // A gentle breathing glow behind the piece so it reads as alive.
    const pulse = 0.75 + 0.25 * Math.sin(time * 1.4);
    const glow = ctx.createRadialGradient(x, y, 4, x, y, PIECE_LEN);
    glow.addColorStop(0, rgba(pal.piece, 0.28 * pulse));
    glow.addColorStop(1, rgba(pal.piece, 0));
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, PIECE_LEN, 0, Math.PI * 2);
    ctx.fill();
    drawPetal(x, y, angle, pal.piece, 1, 1);
  }

  /** A faint ring of light that marks where the piece will settle (nearest socket). */
  function drawHint(pal, puzzle) {
    if (puzzle.phase !== 'turning') return;
    const a = puzzle.currentAngle;
    let nearest = puzzle.sockets[0];
    let best = Infinity;
    for (const s of puzzle.sockets) {
      let d = Math.abs(((a - s + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
      if (d < best) {
        best = d;
        nearest = s;
      }
    }
    if (best < 0.6) {
      const x = CX + Math.cos(nearest) * RING;
      const y = CY + Math.sin(nearest) * RING;
      ctx.strokeStyle = rgba(pal.piece, 0.35 * (1 - best / 0.6));
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, 12, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  function drawBreath(pal, breath, time) {
    // Dim the sky further for the cue.
    ctx.fillStyle = 'rgba(4,6,12,0.35)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    const level = breath.level();
    const baseR = 70;
    const r = baseR + level * 120;
    // A soft filled circle that grows and shrinks.
    const g = ctx.createRadialGradient(CX, CY, 0, CX, CY, r);
    g.addColorStop(0, rgba(pal.piece, 0.5));
    g.addColorStop(0.7, rgba(pal.glow, 0.25));
    g.addColorStop(1, rgba(pal.glow, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(CX, CY, r, 0, Math.PI * 2);
    ctx.fill();
    // A crisp ring at the circle's edge.
    ctx.strokeStyle = rgba(pal.piece, 0.5);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(CX, CY, r, 0, Math.PI * 2);
    ctx.stroke();

    // The word, centred.
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `300 30px ${FONT}`;
    ctx.fillStyle = rgba(pal.text, 0.9);
    ctx.fillText(breath.word(), CX, CY + 4);
  }

  function drawTitle(pal) {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `300 30px ${FONT}`;
    ctx.fillStyle = rgba(pal.text, 0.85);
    ctx.fillText('Lullock', CX, CY - 120);
    ctx.font = `300 18px ${FONT}`;
    ctx.fillStyle = rgba(pal.text, 0.5);
    ctx.fillText('turn the piece gently · let it settle', CX, CY - 84);
  }

  const fonts = new Map();
  function text(value, x, y, size, color, align, weight) {
    const key = `${size}|${weight || 300}`;
    if (!fonts.has(key)) fonts.set(key, `${weight || 300} ${size}px ${FONT}`);
    ctx.font = fonts.get(key);
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(value, x, y);
  }

  /** Paint one frame. `state` carries the palette, puzzle, breath and screen. */
  function draw(state) {
    const { pal, dusk, puzzle, breath, screen, time } = state;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#05070c';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);

    drawSky(pal, dusk);
    drawRing(pal);

    // Sockets and settled petals.
    const filled = new Set();
    for (const a of puzzle.settledAngles) filled.add(a);
    for (const s of puzzle.sockets) drawSocket(s, pal, filled.has(s));

    drawHint(pal, puzzle);
    drawPiece(pal, puzzle, time);

    if (screen === SCREEN_TITLE) drawTitle(pal);
    else if (screen === SCREEN_BREATH) drawBreath(pal, breath, time);

    // A whisper of a progress cue: a thin arc that fills as sockets settle. No numbers.
    if (screen === SCREEN_PLAY) {
      const frac = puzzle.settledCount / puzzle.sockets.length;
      ctx.strokeStyle = rgba(pal.piece, 0.25);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(CX, CY, RING + 26, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2);
      ctx.stroke();
    }
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw };
}