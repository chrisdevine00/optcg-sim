/** The physics of a dragged card (`app/src/play/game/motion.ts`; owner, 2026-12-07). */
import { describe, expect, it } from 'vitest';
import {
  bouncy,
  critical,
  distToBox,
  Follow,
  magnet,
  settled,
  shake,
  smoothRate,
  step,
  tiltFor,
  leanFor,
  PITCH,
  type Spring,
} from '../src/play/game/motion.ts';

/** Run a spring for `ms` at 60 frames a second; returns every position. */
const run = (s: Spring, target: number, ms: number, p = critical(600)) => {
  const xs: number[] = [];
  for (let t = 0; t < ms; t += 16.7) {
    s = step(s, target, 1 / 60, p);
    xs.push(s.x);
  }
  return { s, xs };
};

describe('springs', () => {
  it('a critically damped spring arrives without passing its target', () => {
    const { s, xs } = run({ x: 0, v: 0 }, 100, 400);
    expect(Math.max(...xs)).toBeLessThanOrEqual(100.0001);
    expect(settled(s, 100)).toBe(true);
  });

  it('a bouncy spring overshoots a little, then settles', () => {
    const { s, xs } = run({ x: 0, v: 0 }, 100, 800, bouncy(500, 0.55));
    const peak = Math.max(...xs);
    expect(peak).toBeGreaterThan(102);
    expect(peak).toBeLessThan(120);
    expect(settled(s, 100)).toBe(true);
  });

  it('a long frame is split into small steps, so a stiff spring stays stable', () => {
    const s = step({ x: 0, v: 0 }, 100, 0.1, critical(2000));
    expect(Number.isFinite(s.x)).toBe(true);
    expect(s.x).toBeGreaterThan(50);
    expect(s.x).toBeLessThanOrEqual(100.0001);
  });

  it('a negative or zero time changes nothing', () => {
    expect(step({ x: 3, v: 2 }, 100, 0, critical(600))).toEqual({ x: 3, v: 2 });
    expect(step({ x: 3, v: 2 }, 100, -1, critical(600))).toEqual({ x: 3, v: 2 });
  });
});

describe('the lean', () => {
  it('follows the speed, up to 6 degrees either way', () => {
    expect(tiltFor(0)).toBe(0);
    expect(tiltFor(500)).toBeCloseTo(2);
    expect(tiltFor(10_000)).toBe(6);
    expect(tiltFor(-10_000)).toBe(-6);
  });

  it('the smoothed speed decays to 0 when the pointer stops', () => {
    let v = 0;
    for (let i = 0; i < 6; i++) v = smoothRate(v, 20, 1 / 60); // 1200 px/s
    expect(v).toBeGreaterThan(600);
    for (let i = 0; i < 30; i++) v = smoothRate(v, 0, 1 / 60);
    expect(Math.abs(v)).toBeLessThan(5);
  });
});

describe('the pull of a near target', () => {
  const box = { x: 100, y: 100, w: 80, h: 112 };

  it('distance to a box is 0 inside it and grows outside', () => {
    expect(distToBox({ x: 120, y: 120 }, box)).toBe(0);
    expect(distToBox({ x: 90, y: 150 }, box)).toBe(10);
    expect(distToBox({ x: 90, y: 90 }, box)).toBeCloseTo(Math.SQRT2 * 10);
  });

  it('pulls toward the centre within the radius, never across the edge, and not inside', () => {
    const p = { x: 80, y: 156 }; // 20 px left of the box, level with its centre
    const m = magnet(p, box, 36);
    expect(m.x).toBeGreaterThan(0);
    expect(Math.abs(m.y)).toBeLessThan(1e-9);
    expect(m.x).toBeLessThan(20);
    expect(magnet({ x: 40, y: 156 }, box, 36)).toEqual({ x: 0, y: 0 });
    expect(magnet({ x: 120, y: 156 }, box, 36)).toEqual({ x: 0, y: 0 });
  });

  it('is continuous: a small step of the pointer is a small step of the pull', () => {
    let last = magnet({ x: 60, y: 156 }, box, 36).x;
    for (let x = 60.5; x < 100; x += 0.5) {
      const now = magnet({ x, y: 156 }, box, 36).x;
      expect(Math.abs(now - last)).toBeLessThan(1);
      last = now;
    }
  });
});

describe('the shake of a refused drop', () => {
  it('wobbles, then is still', () => {
    const xs = Array.from({ length: 20 }, (_, i) => shake(i * 16));
    expect(Math.max(...xs.map(Math.abs))).toBeGreaterThan(2);
    expect(shake(0)).toBe(0);
    expect(shake(320)).toBe(0);
    expect(shake(1000)).toBe(0);
  });
});

describe('Follow: exact following, smoothed jumps', () => {
  it('follows a moving target with no lag', () => {
    const f = new Follow();
    for (let x = 0; x <= 100; x += 10) {
      f.aim(x, x / 2, false);
      f.tick(1 / 60, critical(900));
      expect(f.x).toBe(x);
      expect(f.y).toBe(x / 2);
    }
  });

  it('a jump starts where the card was and arrives at the new target', () => {
    const f = new Follow(10, 10);
    f.aim(200, 50, true);
    expect(f.x).toBe(10);
    expect(f.y).toBe(10);
    for (let i = 0; i < 30; i++) f.tick(1 / 60, critical(900));
    expect(f.x).toBeCloseTo(200, 0);
    expect(f.y).toBeCloseTo(50, 0);
    expect(f.still).toBe(true);
  });

  it('a nudge springs away (the lift above a fingertip)', () => {
    const f = new Follow(0, 0);
    f.nudge(0, 48);
    expect(f.y).toBe(48);
    for (let i = 0; i < 30; i++) f.tick(1 / 60, critical(900));
    expect(Math.abs(f.y)).toBeLessThan(0.5);
  });

  it('snap drops the smoothing at once', () => {
    const f = new Follow(0, 0);
    f.aim(100, 0, true);
    f.snap();
    expect(f.x).toBe(100);
  });
});

describe('the 3D lean of a carried card (slice 13)', () => {
  it('held still, the card is pitched back and not turned', () => {
    expect(leanFor(0, 0)).toEqual({ rx: PITCH, ry: 0 });
  });
  it('leans into the motion, within limits', () => {
    // Follow-up slice C: stronger (16 and 22 degrees at most, was 10 and 14).
    expect(leanFor(500, 0).ry).toBeCloseTo(8);
    expect(leanFor(-50_000, 0).ry).toBe(-22);
    expect(leanFor(0, 50_000).rx).toBe(PITCH - 16);
    expect(leanFor(0, -50_000).rx).toBe(PITCH + 16);
  });
});
