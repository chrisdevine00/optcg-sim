/** What the dice reflect (src/play/dice/lamps.ts): made without the graphics card. */
import { describe, expect, it } from 'vitest';
import { DataUtils, type DataTexture } from 'three';
import { lamplight, lightFrom, reflected } from '../src/play/dice/lamps.ts';
import type { Vec } from '../src/play/dice/throw.ts';

const toward = (x: number, y: number, z: number): Vec => {
  const l = Math.hypot(x, y, z);
  return [x / l, y / l, z / l];
};
const WALL: Vec = [0.13, 0.12, 0.115];
const BIG = toward(-1.2, 4.6, 5.4);

describe('the room the dice reflect', () => {
  it('has its lamps where they hang, and dark walls elsewhere', () => {
    expect(lightFrom(BIG)).toEqual([6, 5.6, 4.9]);
    expect(lightFrom(toward(-6.4, -1.5, 1.4))).toEqual([2.6, 3, 3.8]);
    expect(lightFrom([0, 0, -1])).toEqual(WALL);
    // A lamp lights what it faces, not the other side of the room.
    expect(lightFrom([-BIG[0], -BIG[1], -BIG[2]])).toEqual(WALL);
  });

  it('is sharp in a smooth surface and spread out in a rough one', () => {
    const [smooth, rough] = [reflected(BIG, 0.18, 128), reflected(BIG, 1, 384)];
    // (Even a smooth one takes a little from all round.)
    expect(smooth[0]).toBeGreaterThan(5.5);
    // (By hand: the lamp fills 0.39 sr, so 6 · 0.39 / π, and the walls' 0.13 for the rest: about 0.9.)
    expect(rough[0]).toBeGreaterThan(0.75);
    expect(rough[0]).toBeLessThan(1.05);
    reflected([0, 0, -1], 0.18, 128).forEach((v, k) => expect(v).toBeCloseTo(WALL[k]!, 6));
  });

  it('comes as a cube with a level for each roughness, the lamp on the side it hangs', () => {
    const t = lamplight();
    expect(t.isPMREMTexture).toBe(true);
    const levels = [
      t.image as unknown as DataTexture[],
      ...(t.mipmaps as unknown as { image: DataTexture[] }[]).map((m) => m.image),
    ];
    expect(levels.map((l) => l.length)).toEqual([6, 6, 6, 6, 6]);
    expect(levels.map((l) => l[0]!.image.width)).toEqual([64, 32, 16, 8, 4]);
    const red = (side: DataTexture) => {
      const d = side.image.data as Uint16Array;
      let sum = 0;
      for (let i = 0; i < d.length; i += 4) sum += DataUtils.fromHalfFloat(d[i]!);
      return sum / (d.length / 4);
    };
    // Sides: right, left, up, down, toward the eye, away.
    for (const level of levels.slice(1, 4)) {
      const [right, left, , , near, away] = level.map(red);
      expect(near).toBeGreaterThan(away! * 3);
      // (Left and right change places in a cube texture, so the warm lamp on the right is second.)
      expect(left).toBeGreaterThan(right!);
    }
  });
});
