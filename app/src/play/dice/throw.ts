/**
 * How a die is thrown: a small rigid-body simulation of one rounded cube on a cloth mat, and the
 * search for a throw that ends on a given number.
 *
 * The game rolls the number first (engine `roll`). From where the die lies, or leaves the hand, throws
 * with slightly different spins are played to their end until one lands on it inside the area. That
 * whole throw is then shown, so the die really rolls to its number: nothing is turned, swapped or
 * snapped on the way.
 *
 * One unit is the die's edge. x is to the right, y away from the player, z up from the mat.
 */
export type Vec = [number, number, number];
/** x, y, z, w. */
export type Quat = [number, number, number, number];

export interface Pose {
  p: Vec;
  q: Quat;
}

/** Where the middle of the die may go; `x1 > x0`, `y1 > y0`. */
export interface Area {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

export interface Throw {
  /** Seven numbers a frame (p, q), `FPS` a second. The first is where the throw began. */
  frames: Float32Array;
  /** Seconds. */
  length: number;
  /** When it leaves the hand. */
  release: number;
  /** Each time it hits the mat: seconds from the start, and how hard (0 to 1). */
  hits: { t: number; force: number }[];
}

export const FPS = 120;
/** Rounding of the edges, as the model has it (scripts/make-die.py). */
const EDGE = 0.115;
const CORE = 0.5 - EDGE;
/** A 16 mm die falls at 613 edges a second a second: too fast to follow on a screen. */
const G = 175;
const STEP = 1 / 600;
const EVERY = 600 / FPS;
/** Cloth: it gives a little back and grips. */
const BOUNCE = 0.42;
const GRIP = 0.42;
const INERTIA = 1 / 6;
/** A throw longer than this is not shown. */
export const LONGEST = 2.2;

/** The local direction of each number, 1 to 6 (scripts/make-die.py). */
const FACES: Vec[] = [
  [0, 0, 1],
  [0, -1, 0],
  [1, 0, 0],
  [-1, 0, 0],
  [0, 1, 0],
  [0, 0, -1],
];
const CORNERS: Vec[] = [-CORE, CORE].flatMap((x) =>
  [-CORE, CORE].flatMap((y) => [-CORE, CORE].map((z): Vec => [x, y, z])),
);

export const turn = ([x, y, z, w]: Quat, [a, b, c]: Vec): Vec => {
  const tx = 2 * (y * c - z * b);
  const ty = 2 * (z * a - x * c);
  const tz = 2 * (x * b - y * a);
  return [a + w * tx + y * tz - z * ty, b + w * ty + z * tx - x * tz, c + w * tz + x * ty - y * tx];
};
const times = ([ax, ay, az, aw]: Quat, [bx, by, bz, bw]: Quat): Quat => [
  aw * bx + ax * bw + ay * bz - az * by,
  aw * by - ax * bz + ay * bw + az * bx,
  aw * bz + ax * by - ay * bx + az * bw,
  aw * bw - ax * bx - ay * by - az * bz,
];
const unit = (q: Quat): Quat => {
  const l = Math.hypot(...q);
  return [q[0] / l, q[1] / l, q[2] / l, q[3] / l];
};
/** The turn by `w` (radians a second about its axis) for `t` seconds. */
export const spin = (w: Vec, t: number): Quat => {
  const l = Math.hypot(...w);
  if (l * t === 0) return [0, 0, 0, 1];
  const s = Math.sin((l * t) / 2) / l;
  return [w[0] * s, w[1] * s, w[2] * s, Math.cos((l * t) / 2)];
};

/** The number that is up, and how level it lies (1: exactly). */
export function top(q: Quat): { value: number; level: number } {
  let value = 0;
  let level = -2;
  FACES.forEach((f, i) => {
    const up = turn(q, f)[2];
    if (up > level) [value, level] = [i + 1, up];
  });
  return { value, level };
}

/** The same way round, lying exactly flat: the smallest turn that levels it. */
export function flat(q: Quat): Quat {
  const n = turn(q, FACES[top(q).value - 1]!);
  return unit(times(unit([n[1], -n[0], 0, 1 + n[2]]), q));
}

/** A die lying flat with `value` up, turned `yaw` on the mat. */
export function lying(value: number, yaw: number): Quat {
  const f = FACES[value - 1]!;
  const up: Quat = f[2] < -0.5 ? [1, 0, 0, 0] : unit([f[1], -f[0], 0, 1 + f[2]]);
  return times([0, 0, Math.sin(yaw / 2), Math.cos(yaw / 2)], up);
}

/** One step of turning. The step is so short that the first order is enough. */
function move(q: Quat, w: Vec): void {
  const h = STEP / 2;
  const [x, y, z, s] = q;
  const a = x + h * (w[0] * s + w[1] * z - w[2] * y);
  const b = y + h * (w[1] * s + w[2] * x - w[0] * z);
  const c = z + h * (w[2] * s + w[0] * y - w[1] * x);
  const d = s - h * (w[0] * x + w[1] * y + w[2] * z);
  const l = Math.sqrt(a * a + b * b + c * c + d * d);
  q[0] = a / l;
  q[1] = b / l;
  q[2] = c / l;
  q[3] = d / l;
}

/** How often another number comes up on the way. */
function tumbles(out: number[]): number {
  let n = 0;
  let up = 0;
  for (let i = 0; i < out.length; i += 28) {
    const { value } = top([out[i + 3]!, out[i + 4]!, out[i + 5]!, out[i + 6]!]);
    if (value !== up) n++;
    up = value;
  }
  return n - 1;
}

/** Plays a throw from the hand to its end. Null: it left the area, or would not lie down in time. */
function play(at: Pose, v0: Vec, w0: Vec, area: Area, out: number[], hits: Throw['hits']): boolean {
  const p: Vec = [...at.p];
  const v: Vec = [...v0];
  const w: Vec = [...w0];
  const q: Quat = [...at.q];
  let quiet = 0;
  let touching = false;
  const arms = CORNERS.map((): Vec => [0, 0, 0]);
  for (let n = 1; n <= LONGEST / STEP; n++) {
    v[2] -= G * STEP;
    let deep = 0;
    let hit = 0;
    let contacts = 0;
    // (Higher than a corner reaches, it only flies.)
    if (p[2] < 0.79) {
      const [x, y, z, s] = q;
      const xx = 1 - 2 * (y * y + z * z);
      const xy = 2 * (x * y - z * s);
      const xz = 2 * (x * z + y * s);
      const yx = 2 * (x * y + z * s);
      const yy = 1 - 2 * (x * x + z * z);
      const yz = 2 * (y * z - x * s);
      const zx = 2 * (x * z - y * s);
      const zy = 2 * (y * z + x * s);
      const zz = 1 - 2 * (x * x + y * y);
      for (let i = 0; i < 8; i++) {
        const c = CORNERS[i]!;
        const arm = arms[i]!;
        arm[2] = zx * c[0] + zy * c[1] + zz * c[2] - EDGE;
        const low = p[2] + arm[2];
        if (low < 0) {
          arm[0] = xx * c[0] + xy * c[1] + xz * c[2];
          arm[1] = yx * c[0] + yy * c[1] + yz * c[2];
          contacts++;
          deep = Math.max(deep, -low);
        } else arm[2] = NaN;
      }
    }
    if (contacts > 0) {
      // Sequential impulses: a few rounds share the push between the corners that touch.
      const goal = arms.map((a) => {
        if (Number.isNaN(a[2])) return 0;
        const down = v[2] + w[0] * a[1] - w[1] * a[0];
        hit = Math.max(hit, -down);
        return down < -4 ? -BOUNCE * down : 0;
      });
      const pushed = new Float64Array(8);
      for (let round = 0; round < 6; round++)
        for (let i = 0; i < 8; i++) {
          const a = arms[i]!;
          if (Number.isNaN(a[2])) continue;
          const [x, y, z] = a;
          const down = v[2] + w[0] * y - w[1] * x;
          let j = (goal[i]! - down) / (1 + (x * x + y * y) / INERTIA);
          const before = pushed[i]!;
          pushed[i] = Math.max(0, before + j);
          j = pushed[i]! - before;
          v[2] += j;
          w[0] += (y * j) / INERTIA;
          w[1] -= (x * j) / INERTIA;
          // The cloth grips the corner that slides over it.
          const sx = v[0] + w[1] * z - w[2] * y;
          const sy = v[1] + w[2] * x - w[0] * z;
          const slide = Math.sqrt(sx * sx + sy * sy);
          if (slide < 1e-6) continue;
          const [dx, dy] = [sx / slide, sy / slide];
          const lever = [-z * dy, z * dx, x * dy - y * dx] as const;
          const weight = 1 + (lever[0] ** 2 + lever[1] ** 2 + lever[2] ** 2) / INERTIA;
          const f = Math.min(slide / weight, (GRIP * pushed[i]!) / 3);
          v[0] -= f * dx;
          v[1] -= f * dy;
          w[0] -= (lever[0] * f) / INERTIA;
          w[1] -= (lever[1] * f) / INERTIA;
          w[2] -= (lever[2] * f) / INERTIA;
        }
      // It sinks into the cloth a hair, never through it.
      p[2] += deep * 0.2;
      for (let k = 0; k < 3; k++) w[k]! *= 1 - 1.6 * STEP;
      if (!touching && hit > 5) hits.push({ t: n * STEP, force: Math.min(1, hit / 40) });
    }
    touching = contacts > 0;
    for (let k = 0; k < 3; k++) p[k]! += v[k]! * STEP;
    move(q, w);
    if (p[0] < area.x0 || p[0] > area.x1 || p[1] < area.y0 || p[1] > area.y1) return false;
    if (n % EVERY === 0) out.push(...p, ...q);
    const slow =
      contacts >= 3 &&
      v[0] * v[0] + v[1] * v[1] + v[2] * v[2] < 0.25 &&
      w[0] * w[0] + w[1] * w[1] + w[2] * w[2] < 0.81;
    quiet = slow ? quiet + 1 : 0;
    if (quiet > 24) return top(q).level > 0.9995;
  }
  return false;
}

export interface Hand {
  /** Where the die is now: lying on the mat, or held above it. */
  from: Pose;
  /** Edges a second, of a die that was flung. Absent: it is picked up and tossed to `aim`. */
  fling?: [number, number];
}

const LIFT = 0.17;
const HEIGHT = 1.7;
/** A die that is flung goes no faster than the area has room for. */
const FASTEST = 34;

/**
 * A throw from `hand` that ends with `value` up inside `rest`, never leaving `area`. `random` gives
 * numbers from 0 to 1, and the same ones give the same throw.
 */
export function throwDie(
  hand: Hand,
  value: number,
  area: Area,
  rest: Area,
  random: () => number,
): Throw {
  const { from, fling } = hand;
  const around = (r: number) => (random() * 2 - 1) * r;
  for (let tries = 0; ; tries++) {
    // The longer nothing fits, the gentler the throw; at the end it is dropped where it is.
    const calm = Math.max(0, 1 - tries / 260);
    let vx: number;
    let vy: number;
    if (fling) {
      const speed = Math.hypot(...fling);
      // No faster than the room there is on the way it goes: a die flung at the edge falls short of it.
      const [ux, uy] = [fling[0] / speed || 0, fling[1] / speed || 0];
      const room = Math.min(
        ux > 0 ? (rest.x1 - from.p[0]) / ux : ux < 0 ? (rest.x0 - from.p[0]) / ux : Infinity,
        uy > 0 ? (rest.y1 - from.p[1]) / uy : uy < 0 ? (rest.y0 - from.p[1]) / uy : Infinity,
      );
      const s =
        Math.max(7, Math.min(FASTEST, speed, Math.max(0, room) * 2.6)) / Math.max(speed, 1e-6);
      const a = around(0.12 + 0.5 * (1 - calm));
      vx = (fling[0] * Math.cos(a) - fling[1] * Math.sin(a)) * s * calm;
      vy = (fling[0] * Math.sin(a) + fling[1] * Math.cos(a)) * s * calm;
    } else {
      // Tossed to somewhere on the other side of the area from where it lies.
      const right = from.p[0] > (rest.x0 + rest.x1) / 2 ? 0 : 1;
      const wide = rest.x1 - rest.x0;
      const tx = rest.x0 + wide * (0.12 + 0.38 * random() + 0.38 * right);
      const ty = rest.y0 + (rest.y1 - rest.y0) * random();
      vx = (tx - from.p[0]) * 1.7 * calm;
      vy = (ty - from.p[1]) * 1.7 * calm;
      const s = Math.min(1, FASTEST / Math.max(1e-6, Math.hypot(vx, vy)));
      vx *= s;
      vy *= s;
    }
    // It leaves the hand rolling the way it goes, and faster than it goes when it goes slowly.
    const pace = Math.hypot(vx, vy);
    const roll = (0.8 + random() * 0.7) * Math.max(1, (13 * calm) / Math.max(pace, 1));
    const w: Vec = [-vy * roll + around(9), vx * roll + around(9), around(12)];
    const v: Vec = [vx, vy, fling ? 5 + random() * 7 : 7 + random() * 7];

    const out: number[] = [...from.p, ...from.q];
    const hits: Throw['hits'] = [];
    let at = from;
    let release = 0;
    if (!fling) {
      // Picked up: from rest to the speed it is thrown with, so nothing starts with a jerk.
      const to: Vec = [from.p[0] + vx * LIFT * 0.4, from.p[1] + vy * LIFT * 0.4, HEIGHT];
      const frames = Math.round(LIFT * FPS);
      release = frames / FPS;
      for (let i = 1; i <= frames; i++) {
        const t = i / frames;
        const b = t * t * (3 - 2 * t);
        const c = (t * t * t - t * t) * release;
        const p = from.p.map((x, k) => x + (to[k]! - x) * b + v[k]! * c) as Vec;
        at = { p, q: unit(times(spin(w, (t * t * release) / 2), from.q)) };
        out.push(...at.p, ...at.q);
      }
    }
    if (!play(at, v, w, area, out, hits)) {
      if (tries > 6000) throw new Error('No throw ends on this number.');
      continue;
    }
    const end = out.slice(-7);
    const [x, y] = end as [number, number];
    if (top(end.slice(3) as Quat).value !== value) continue;
    // (Dropped where it is, it may stay where it is.)
    if (tries < 260 && (x < rest.x0 || x > rest.x1 || y < rest.y0 || y > rest.y1)) continue;
    // A good one tumbles. Where the room is small, any will do.
    if (tries < 90 && (hits.length < 2 || tumbles(out) < 3)) continue;
    level(out);
    return {
      frames: Float32Array.from(out),
      length: (out.length / 7 - 1) / FPS,
      release,
      hits: hits.map((h) => ({ ...h, t: h.t + release })),
    };
  }
}

/** The last hair's breadth, in the last tenth of a second: exactly level, exactly on the mat. */
function level(out: number[]): void {
  const n = out.length / 7;
  const last = flat(out.slice(-4) as Quat);
  const steps = 14;
  for (let i = 0; i <= steps; i++) {
    const at = (n - 1 - steps + i) * 7;
    const t = i / steps;
    const b = t * t * (3 - 2 * t);
    out[at + 2]! += (0.5 - out[at + 2]!) * b;
    const q = out.slice(at + 3, at + 7);
    const same = q.reduce((s, x, k) => s + x * last[k]!, 0) < 0 ? -1 : 1;
    const mixed = unit(q.map((x, k) => x + (last[k]! * same - x) * b) as Quat);
    mixed.forEach((x, k) => (out[at + 3 + k] = x));
  }
}

/** Where the die is `t` seconds into the throw. */
export function poseAt({ frames }: Throw, t: number): Pose {
  const n = frames.length / 7;
  const x = Math.min(Math.max(t, 0) * FPS, n - 1);
  const i = Math.min(Math.floor(x), n - 2);
  const k = x - i;
  const f = (j: number) => frames[i * 7 + j]! * (1 - k) + frames[i * 7 + 7 + j]! * k;
  // (Two frames are less than a sixth of a turn apart, and never flip sign.)
  return { p: [f(0), f(1), f(2)], q: unit([f(3), f(4), f(5), f(6)]) };
}
