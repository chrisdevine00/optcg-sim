/** The die's throw: it always ends flat on the number the game rolled, inside its area, in time. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  flat,
  FPS,
  LONGEST,
  lying,
  poseAt,
  throwDie,
  top,
  turn,
  type Area,
  type Hand,
  type Quat,
} from '../src/play/dice/throw.ts';

const DIE = join(import.meta.dirname, '../src/play/dice/die.bin');

function randomFrom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), s | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** One player's side in die edges: a phone, a tablet each way up, a desktop, the side panel board. */
const SIDES: Record<string, { area: Area; rest: Area }> = {
  phone: { area: { x0: 0.8, x1: 7, y0: 0.8, y1: 6 }, rest: { x0: 1.1, x1: 6.7, y0: 3.6, y1: 5 } },
  tablet: { area: { x0: 0.8, x1: 14, y0: 0.8, y1: 5.2 }, rest: { x0: 3, x1: 12, y0: 3, y1: 4.4 } },
  upright: { area: { x0: 0.8, x1: 10, y0: 0.8, y1: 7.5 }, rest: { x0: 2, x1: 9, y0: 4, y1: 6.5 } },
};

const quatOf = (f: Float32Array, i: number) => [...f.slice(i * 7 + 3, i * 7 + 7)] as Quat;

describe('a throw', () => {
  it('lying() and top() agree for every number', () => {
    for (let v = 1; v <= 6; v++)
      for (const yaw of [0, 1, 4]) {
        const q = lying(v, yaw);
        expect(top(q).value).toBe(v);
        expect(top(q).level).toBeCloseTo(1, 9);
        expect(top(flat(q)).value).toBe(v);
      }
  });

  it.each(Object.keys(SIDES))('ends flat on its number, inside its side, in time: %s', (name) => {
    const { area, rest } = SIDES[name]!;
    const lengths: number[] = [];
    const took = performance.now();
    const N = 240;
    for (let n = 0; n < N; n++) {
      const random = randomFrom(n * 97 + 5);
      const value = 1 + (n % 6);
      const x = rest.x0 + (rest.x1 - rest.x0) * random();
      const y = rest.y0 + (rest.y1 - rest.y0) * random();
      const hand: Hand =
        n % 3 === 0
          ? // Flung from the hand, sometimes far too hard, sometimes straight at the edge.
            {
              from: { p: [x, y, 1.6], q: lying(1 + Math.floor(random() * 6), random() * 6) },
              fling: [(random() - 0.5) * 160, (random() - 0.5) * 160],
            }
          : { from: { p: [x, y, 0.5], q: lying(1 + Math.floor(random() * 6), random() * 6) } };
      const t = throwDie(hand, value, area, rest, random);
      const frames = t.frames.length / 7;
      lengths.push(t.length);
      expect(t.length).toBeLessThanOrEqual(LONGEST + 0.2);
      expect(t.hits.length).toBeGreaterThan(0);

      const end = poseAt(t, 99);
      expect(top(end.q).value).toBe(value);
      expect(top(end.q).level).toBeGreaterThan(0.999999);
      expect(end.p[2]).toBeCloseTo(0.5, 4);

      // It starts where the die is, and never jumps, leaves its side or sinks into the mat.
      hand.from.p.forEach((c, k) => expect(t.frames[k]).toBeCloseTo(c, 5));
      for (let i = 1; i < frames; i++) {
        const at = i * 7;
        const step = Math.hypot(...[0, 1, 2].map((k) => t.frames[at + k]! - t.frames[at - 7 + k]!));
        expect(step).toBeLessThan(60 / FPS);
        const [a, b] = [quatOf(t.frames, i - 1), quatOf(t.frames, i)];
        const dot = a.reduce((s, c, k) => s + c * b[k]!, 0);
        expect(dot).toBeGreaterThan(Math.cos(Math.PI / 6));
        expect(t.frames[at]).toBeGreaterThanOrEqual(area.x0 - 1e-6);
        expect(t.frames[at]).toBeLessThanOrEqual(area.x1 + 1e-6);
        expect(t.frames[at + 1]).toBeGreaterThanOrEqual(area.y0 - 1e-6);
        expect(t.frames[at + 1]).toBeLessThanOrEqual(area.y1 + 1e-6);
        const lowest = Math.min(
          ...[-1, 1].flatMap((x1) =>
            [-1, 1].flatMap((y1) =>
              [-1, 1].map(
                (z1) =>
                  t.frames[at + 2]! + turn(b, [0.385 * x1, 0.385 * y1, 0.385 * z1])[2] - 0.115,
              ),
            ),
          ),
        );
        expect(lowest).toBeGreaterThan(-0.09);
      }
      // The levelling at the end cannot be seen: less than two degrees, in a tenth of a second.
      const near = quatOf(t.frames, frames - 16);
      expect(top(near).value).toBe(value);
    }
    lengths.sort((a, b) => a - b);
    console.info(
      name,
      'seconds: middle',
      lengths[N / 2]!.toFixed(2),
      'longest',
      lengths.at(-1)!.toFixed(2),
      '· ms a throw to find:',
      ((performance.now() - took) / N).toFixed(1),
    );
  });

  it('is varied, and the same from the same random numbers', () => {
    const { area, rest } = SIDES.tablet!;
    const hand: Hand = { from: { p: [11, 3.5, 0.5], q: lying(1, 0) } };
    const a = throwDie(hand, 4, area, rest, randomFrom(1));
    expect(throwDie(hand, 4, area, rest, randomFrom(1)).frames).toEqual(a.frames);
    const ends = new Set<string>();
    for (let i = 0; i < 30; i++) {
      const { p } = poseAt(throwDie(hand, 4, area, rest, randomFrom(i)), 99);
      ends.add(`${p[0].toFixed(1)} ${p[1].toFixed(1)}`);
    }
    expect(ends.size).toBeGreaterThan(20);
  });
});

describe('the model (scripts/make-die.py)', () => {
  it('has as many pips on each side as the simulation says it shows', () => {
    const d = new DataView(new Uint8Array(readFileSync(DIE)).buffer);
    const n = d.getUint16(0, true);
    /** The bottom of a pip: the lowest point of its bowl, on the middle line of nothing else. */
    const bottoms = new Map<string, number>();
    for (let i = 0; i < n; i++) {
      const at = 4 + i * 12;
      if (d.getUint8(at + 9) === 0) continue;
      const p = [0, 2, 4].map((k) => (d.getInt16(at + k, true) / 32767) * 0.6);
      const axis = p.findIndex((c) => Math.abs(Math.abs(c) - 0.45) < 0.0005);
      if (axis < 0 || p.some((c, k) => k !== axis && Math.abs(c) > 0.35)) continue;
      const side = [0, 0, 0];
      side[axis] = Math.sign(p[axis]!);
      bottoms.set(side.join(), (bottoms.get(side.join()) ?? 0) + 1);
    }
    for (let value = 1; value <= 6; value++) {
      const q = lying(value, 0);
      // The side of the model that points up.
      const up = [...bottoms.keys()].find(
        (s) => turn(q, s.split(',').map(Number) as [number, number, number])[2] > 0.99,
      )!;
      expect(bottoms.get(up), `the side with ${value}`).toBe(value);
    }
  });
});
