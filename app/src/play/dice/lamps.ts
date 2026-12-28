/**
 * What the dice reflect: a dark room with soft lamps, warm over the table and cool behind.
 *
 * three.js can make this from a scene (`PMREMGenerator`), but it does so with large shaders that are
 * built for this one picture. Without a graphics card that stops the page for a second or more, right
 * as the game opens. The room is five flat lamps, so it is worked out here instead, in a few
 * milliseconds and the same on every machine.
 */
import {
  CubeTexture,
  DataTexture,
  DataUtils,
  HalfFloatType,
  LinearFilter,
  LinearMipmapLinearFilter,
} from 'three';
import type { Vec } from './throw.ts';

const WALL: Vec = [0.13, 0.12, 0.115];

interface Lamp {
  /** Its middle, seen from the dice, and the directions of its width and its height. */
  at: Vec;
  x: Vec;
  y: Vec;
  /** The way it faces, and how far off its plane is. */
  z: Vec;
  off: number;
  w: number;
  h: number;
  light: Vec;
}

const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec, b: Vec): Vec => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const unit = (a: Vec): Vec => {
  const l = Math.hypot(...a);
  return [a[0] / l, a[1] / l, a[2] / l];
};

/** A lamp of w × h that faces the dice, its height as near upright as that allows. */
function lamp(w: number, h: number, at: Vec, light: Vec): Lamp {
  const z = unit([-at[0], -at[1], -at[2]]);
  const x = unit(cross([0, 1, 0], z));
  return { at, x, y: cross(z, x), z, off: dot(at, z), w: w / 2, h: h / 2, light };
}

const LAMPS = [
  // The big one hangs over the far side: the top of a die shows its glow, which tells the faces apart.
  lamp(6.4, 3.2, [-1.2, 4.6, 5.4], [6, 5.6, 4.9]),
  lamp(3, 3, [1.5, -2.5, 6.5], [2.6, 2.4, 2.1]),
  lamp(1.4, 6, [6.4, -1, 1.8], [6, 5.1, 3.9]),
  lamp(8, 1.6, [0, -6.4, 1.6], [3.4, 3, 2.5]),
  lamp(1.2, 5, [-6.4, -1.5, 1.4], [2.6, 3, 3.8]),
];

/** The light that comes from direction `d`: of the nearest lamp there, or of the walls. */
export function lightFrom(d: Vec): Vec {
  let near = Infinity;
  let light = WALL;
  for (const l of LAMPS) {
    const t = l.off / dot(d, l.z);
    if (!(t > 0 && t < near)) continue;
    const p: Vec = [d[0] * t - l.at[0], d[1] * t - l.at[1], d[2] * t - l.at[2]];
    if (Math.abs(dot(p, l.x)) > l.w || Math.abs(dot(p, l.y)) > l.h) continue;
    near = t;
    light = l.light;
  }
  return light;
}

/** 0, 1/2, 1/4, 3/4, 1/8 …: evenly spread, however many are taken. */
function halves(i: number): number {
  let r = 0;
  for (let f = 0.5; i; i >>= 1, f /= 2) if (i & 1) r += f;
  return r;
}

/** What a surface this rough shows in direction `n` (the GGX lobe, as the renderer has it). */
export function reflected(n: Vec, roughness: number, samples: number): Vec {
  const a2 = roughness ** 4;
  const x = unit(cross(Math.abs(n[2]) < 0.999 ? [0, 0, 1] : [1, 0, 0], n));
  const y = cross(n, x);
  const sum: Vec = [0, 0, 0];
  let weight = 0;
  for (let i = 0; i < samples; i++) {
    const u = (i + 0.5) / samples;
    const q = 1 / (1 - u + a2 * u);
    const up = (1 - u - a2 * u) * q;
    if (up <= 0) continue;
    const out = 2 * Math.sqrt(a2 * u * (1 - u)) * q;
    const phi = 2 * Math.PI * halves(i);
    const [c, s] = [Math.cos(phi) * out, Math.sin(phi) * out];
    const light = lightFrom([
      n[0] * up + x[0] * c + y[0] * s,
      n[1] * up + x[1] * c + y[1] * s,
      n[2] * up + x[2] * c + y[2] * s,
    ]);
    for (let k = 0; k < 3; k++) sum[k]! += light[k]! * up;
    weight += up;
  }
  return [sum[0] / weight, sum[1] / weight, sum[2] / weight];
}

/** The six sides of a cube texture: the direction of the point (u, v) of each. */
const SIDES: ((u: number, v: number) => Vec)[] = [
  (u, v) => [1, -v, -u],
  (u, v) => [-1, -v, u],
  (u, v) => [u, 1, v],
  (u, v) => [u, -1, -v],
  (u, v) => [u, -v, 1],
  (u, v) => [-u, -v, -1],
];

/**
 * The levels of the texture. The renderer reads roughness r at level MAX·r·(2 − r). It takes the last
 * level but one for the roughest (MAX), and no part of a die is smooth enough for the first: those two
 * are never read, and stay black.
 */
const SIZES = [64, 32, 16, 8, 4];
const SAMPLES = [0, 48, 128, 384, 0];
const MAX = SIZES.length - 2;

function level(l: number): DataTexture[] {
  const size = SIZES[l]!;
  const samples = SAMPLES[l]!;
  const roughness = 1 - Math.sqrt(1 - Math.min(1, l / MAX));
  return SIDES.map((side) => {
    const data = new Uint16Array(size * size * 4);
    for (let i = 0; samples && i < size * size; i++) {
      const u = ((i % size) + 0.5) * (2 / size) - 1;
      const v = (Math.floor(i / size) + 0.5) * (2 / size) - 1;
      const [x, y, z] = unit(side(u, v));
      // (A cube texture is seen from outside: left and right change places.)
      const light = reflected([-x, y, z], roughness, samples);
      for (let k = 0; k < 3; k++) data[i * 4 + k] = DataUtils.toHalfFloat(light[k]!);
      data[i * 4 + 3] = DataUtils.toHalfFloat(1);
    }
    const t = new DataTexture(data, size, size);
    t.type = HalfFloatType;
    return t;
  });
}

/** The room, ready for `Scene.environment`. */
export function lamplight(): CubeTexture {
  const [first, ...rest] = SIZES.map((_, l) => level(l));
  const t = new CubeTexture(first as unknown as HTMLImageElement[]);
  // (For a cube, three.js has the first level in `image` and the others, each a cube, here.)
  t.mipmaps = rest.map((image) => ({ image })) as unknown as typeof t.mipmaps;
  t.type = HalfFloatType;
  t.minFilter = LinearMipmapLinearFilter;
  t.magFilter = LinearFilter;
  t.generateMipmaps = false;
  t.isPMREMTexture = true;
  t.needsUpdate = true;
  return t;
}
