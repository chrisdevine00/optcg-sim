/**
 * The physics of a dragged card (board.md §4.3; owner, 2026-12-07: "a better drag and drop
 * feel"). Pure numbers, no DOM: `drag.tsx` runs them once per animation frame.
 *
 * - A spring (mass 1) moves a value toward a target: underdamped it overshoots a little (the
 *   pick-up, the spring home), critically damped it arrives without one (the snap, the landing).
 * - The ghost follows the pointer exactly; only a jump of its target (into a snap, out of one) is
 *   smoothed, by an error that springs back to zero (`Follow`). So free movement has no lag.
 * - The tilt leans into the motion from a smoothed velocity and settles to 0 when the pointer stops.
 */

export interface Spring {
  x: number;
  v: number;
}

/** Stiffness and damping, per unit mass. */
export interface SpringParams {
  k: number;
  c: number;
}

/** A spring that arrives as fast as it can without overshooting. */
export const critical = (k: number): SpringParams => ({ k, c: 2 * Math.sqrt(k) });
/** A spring with a little overshoot: `zeta` < 1 (0.6 overshoots about 10%). */
export const bouncy = (k: number, zeta = 0.6): SpringParams => ({ k, c: 2 * zeta * Math.sqrt(k) });

/** The largest physics step: a long frame is split so a stiff spring stays stable. */
const MAX_STEP = 1 / 240;

/** Advance `s` toward `target` by `dt` seconds (semi-implicit Euler, in sub-steps). */
export function step(s: Spring, target: number, dt: number, p: SpringParams): Spring {
  let { x, v } = s;
  let left = Math.max(0, Math.min(dt, 0.1));
  while (left > 0) {
    const h = Math.min(left, MAX_STEP);
    v += (-p.k * (x - target) - p.c * v) * h;
    x += v * h;
    left -= h;
  }
  return { x, v };
}

/** True when the spring is at its target and nearly still. */
export const settled = (s: Spring, target: number, eps = 0.5): boolean =>
  Math.abs(s.x - target) < eps && Math.abs(s.v) < eps * 10;

/**
 * Exponential smoothing of a rate: `tau` seconds to forget about 63% of the old value. With no new
 * movement (`delta` 0) the rate decays to 0 on its own.
 */
export function smoothRate(prev: number, delta: number, dt: number, tau = 0.05): number {
  if (dt <= 0) return prev;
  const a = 1 - Math.exp(-dt / tau);
  return prev + (delta / dt - prev) * a;
}

export const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));

/** Degrees of lean for a horizontal speed in px/s: 1500 px/s, a brisk drag, leans the full 6°. */
export const tiltFor = (vx: number, max = 6): number => clamp(vx * 0.004, -max, max);

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Distance from a point to a box's nearest edge; 0 inside it. */
export function distToBox(p: { x: number; y: number }, b: Box): number {
  const dx = Math.max(b.x - p.x, 0, p.x - (b.x + b.w));
  const dy = Math.max(b.y - p.y, 0, p.y - (b.y + b.h));
  return Math.hypot(dx, dy);
}

/**
 * The pull of a nearby target: within `radius` of the box (but outside it) the point is drawn
 * toward the box's centre, more strongly the closer it is (up to `strength` of the way). Outside
 * the radius, or inside the box, there is no pull. Continuous, so it never jumps.
 */
export function magnet(
  p: { x: number; y: number },
  b: Box,
  radius: number,
  strength = 0.3,
): { x: number; y: number } {
  const d = distToBox(p, b);
  if (d <= 0 || d >= radius) return { x: 0, y: 0 };
  const cx = b.x + b.w / 2 - p.x;
  const cy = b.y + b.h / 2 - p.y;
  const len = Math.hypot(cx, cy);
  if (len === 0) return { x: 0, y: 0 };
  // Never more than most of the way to the edge, so the pull alone does not cross into the box.
  const pull = Math.min(strength * radius * (1 - d / radius), 0.6 * d);
  return { x: (cx / len) * pull, y: (cy / len) * pull };
}

/**
 * The shake of a refused drop: a horizontal wobble that dies out over `ms`. `t` is the time since
 * the refusal in ms; returns the x offset in px.
 */
export function shake(t: number, ms = 320, amp = 7): number {
  if (t < 0 || t >= ms) return 0;
  const k = 1 - t / ms;
  return amp * k * k * Math.sin((t / ms) * Math.PI * 6);
}

/**
 * A 2D position that follows its target exactly, except that a jump of the target is smoothed:
 * the jump becomes an error that springs back to 0. Continuous motion of the target (the pointer)
 * is followed with no lag at all.
 */
export class Follow {
  private ex: Spring = { x: 0, v: 0 };
  private ey: Spring = { x: 0, v: 0 };
  tx = 0;
  ty = 0;
  constructor(x = 0, y = 0) {
    this.tx = x;
    this.ty = y;
  }
  /** Move the target; with `jump`, keep the drawn position where it was and smooth toward it. */
  aim(x: number, y: number, jump: boolean): void {
    if (jump) {
      this.ex = { x: this.ex.x + this.tx - x, v: this.ex.v };
      this.ey = { x: this.ey.x + this.ty - y, v: this.ey.v };
    }
    this.tx = x;
    this.ty = y;
  }
  /** Add an offset that springs away (for example the lift above a fingertip at pick-up). */
  nudge(dx: number, dy: number): void {
    this.ex = { x: this.ex.x + dx, v: this.ex.v };
    this.ey = { x: this.ey.x + dy, v: this.ey.v };
  }
  tick(dt: number, p: SpringParams): void {
    this.ex = step(this.ex, 0, dt, p);
    this.ey = step(this.ey, 0, dt, p);
  }
  get x(): number {
    return this.tx + this.ex.x;
  }
  get y(): number {
    return this.ty + this.ey.x;
  }
  get still(): boolean {
    return settled(this.ex, 0) && settled(this.ey, 0);
  }
  /** Drop any smoothing in progress: the drawn position is the target. */
  snap(): void {
    this.ex = { x: 0, v: 0 };
    this.ey = { x: 0, v: 0 };
  }
}

/**
 * The card's 3D lean while it is carried (owner's slice 13: "a sense of a z-axis"). Held still it
 * is pitched back a little, as a card is in a hand; moving, its leading edge dips into the motion.
 * Degrees: `rx` about the horizontal axis, `ry` about the vertical one.
 */
// Follow-up slice C (owner, 2026-12-14): stronger. Pitched back 14 degrees (was 9); the lean into
// the motion reaches 16 degrees forward and back and 22 sideways (was 10 and 14), sooner.
export const PITCH = 14;
export const leanFor = (vx: number, vy: number): { rx: number; ry: number } => ({
  rx: PITCH - clamp(vy * 0.012, -16, 16),
  ry: clamp(vx * 0.016, -22, 22),
});
