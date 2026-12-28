/**
 * The sounds themselves (docs/design/sound.md), made here from sines and noise: there are no sound
 * files, and nothing is taken from a recording or another game. Pure numbers with no browser in it, so
 * the tests measure exactly what is played.
 *
 * They belong to a card table: paper, wood, a chip put down. What has a pitch stays in D major
 * pentatonic, so two that overlap still agree. A phone's speaker has nothing under about 200 Hz: a low
 * thump always carries something higher.
 */
export type Cue =
  | 'draw'
  | 'play'
  | 'don'
  | 'rest'
  | 'attack'
  | 'block'
  | 'counter'
  | 'hitThem'
  | 'hitMe'
  | 'ko'
  | 'trigger'
  | 'myTurn'
  | 'theirTurn'
  | 'win'
  | 'loss'
  | 'step'
  | 'notYet';

export const RATE = 44100;

/** `at`, `a` (attack), `d` (decay) in seconds; `f` glides to `to` in about `glide` seconds. */
interface Tone {
  f: number;
  to?: number;
  glide?: number;
  at?: number;
  a?: number;
  d: number;
  g?: number;
}
/** Noise through a band-pass whose centre moves along `f`; `up` is where in `dur` it is loudest. */
interface Noise {
  f: number[];
  q?: number;
  at?: number;
  dur: number;
  up?: number;
  g?: number;
}
interface Recipe {
  /** Length in seconds. */
  s: number;
  /** The loudest sample. Three at once stay under full scale (sound.test.ts). */
  peak: number;
  tones?: Tone[];
  noise?: Noise[];
}

/** A struck bar of wood: the note, and two overtones that are gone at once. */
const bar = (f: number, at: number, d: number, g = 1): Tone[] => [
  { f, at, d, g, a: 0.003 },
  { f: f * 3.93, at, d: d * 0.22, g: g * 0.22, a: 0.002 },
  { f: f * 9.2, at, d: d * 0.07, g: g * 0.07, a: 0.001 },
];
/** A small bell: the note and its octave ring. */
const bell = (f: number, at: number, d: number, g = 1): Tone[] => [
  { f, at, d, g, a: 0.003 },
  { f: f * 2.005, at, d: d * 0.6, g: g * 0.35, a: 0.002 },
  { f: f * 3.01, at, d: d * 0.3, g: g * 0.12, a: 0.002 },
];

const D4 = 293.66;
const Fs4 = 369.99;
const A4 = 440;
const B4 = 493.88;
const D5 = 587.33;
const E5 = 659.26;
const Fs5 = 739.99;
const A5 = 880;
const D6 = 1174.66;
const Fs6 = 1479.98;
const A6 = 1760;

export const RECIPES: Record<Cue, Recipe> = {
  // A card slid off the deck.
  draw: { s: 0.17, peak: 0.16, noise: [{ f: [1700, 3400, 4300], q: 1.1, dur: 0.16, up: 0.35 }] },
  // A card put down on the mat.
  play: {
    s: 0.24,
    peak: 0.26,
    noise: [
      { f: [2600, 1500], q: 0.8, dur: 0.03, up: 0.05, g: 0.8 },
      { f: [3000, 2200], q: 0.9, dur: 0.09, up: 0.2, g: 0.18 },
    ],
    tones: [
      { f: 235, to: 175, glide: 0.03, d: 0.045, g: 1 },
      { f: 512, d: 0.03, g: 0.7 },
    ],
  },
  // Two chips touching.
  don: {
    s: 0.2,
    peak: 0.15,
    tones: [
      { f: 1180, d: 0.03, g: 0.8, a: 0.001 },
      { f: 2210, d: 0.022, g: 0.5, a: 0.001 },
      { f: 1320, at: 0.055, d: 0.038, g: 1, a: 0.001 },
      { f: 2480, at: 0.055, d: 0.026, g: 0.5, a: 0.001 },
    ],
  },
  // A card turned sideways on cloth.
  rest: { s: 0.15, peak: 0.15, noise: [{ f: [1500, 950, 700], q: 0.9, dur: 0.14, up: 0.3 }] },
  // A swing that is cut short.
  attack: {
    s: 0.36,
    peak: 0.24,
    noise: [{ f: [500, 1100, 2900, 1500], q: 1.3, dur: 0.33, up: 0.68 }],
    tones: [{ f: 190, to: 330, glide: 0.2, a: 0.16, d: 0.07, g: 0.22 }],
  },
  // A shield: a knock with a short ring.
  block: {
    s: 0.34,
    peak: 0.28,
    noise: [{ f: [1800, 900], q: 0.7, dur: 0.035, up: 0.04, g: 0.7 }],
    tones: [
      { f: 262, to: 220, glide: 0.04, d: 0.06, g: 1 },
      { f: 571, d: 0.08, g: 0.42 },
      { f: 938, d: 0.065, g: 0.28 },
      { f: 1507, d: 0.045, g: 0.16 },
    ],
  },
  // A flick upward.
  counter: {
    s: 0.34,
    peak: 0.21,
    noise: [{ f: [1500, 3600], q: 1.4, dur: 0.1, up: 0.5, g: 0.3 }],
    tones: [...bar(A4, 0.02, 0.06, 0.7), ...bar(E5, 0.09, 0.11)],
  },
  // Their Leader is hit: a clean, bright knock.
  hitThem: {
    s: 0.42,
    peak: 0.3,
    noise: [
      { f: [2400, 900], q: 0.6, dur: 0.06, up: 0.04, g: 0.9 },
      { f: [800, 400], q: 0.7, dur: 0.2, up: 0.05, g: 0.3 },
    ],
    tones: [
      { f: 330, to: 140, glide: 0.05, d: 0.09, g: 1 },
      { f: D5, at: 0.012, d: 0.1, g: 0.32 },
    ],
  },
  // Yours is: lower and duller, never sharp.
  hitMe: {
    s: 0.46,
    peak: 0.3,
    noise: [{ f: [900, 350], q: 0.6, dur: 0.16, up: 0.05, g: 0.6 }],
    tones: [
      { f: 290, to: 110, glide: 0.07, d: 0.12, g: 1 },
      { f: 392, to: 262, glide: 0.12, d: 0.11, g: 0.6 },
    ],
  },
  // A Character falls: a crack, then down.
  ko: {
    s: 0.56,
    peak: 0.29,
    noise: [
      { f: [3000, 1200], q: 0.7, dur: 0.05, up: 0.05, g: 0.8 },
      { f: [1500, 700], q: 0.9, at: 0.07, dur: 0.06, up: 0.1, g: 0.45 },
      { f: [1000, 380], q: 0.8, at: 0.14, dur: 0.24, up: 0.12, g: 0.4 },
    ],
    tones: [{ f: 440, to: 147, glide: 0.13, a: 0.004, d: 0.15, g: 0.75 }],
  },
  // Something was in the Life cards.
  trigger: {
    s: 0.72,
    peak: 0.2,
    tones: [...bell(D6, 0, 0.12, 0.8), ...bell(Fs6, 0.07, 0.13, 0.8), ...bell(A6, 0.14, 0.17, 0.9)],
  },
  myTurn: { s: 0.62, peak: 0.24, tones: [...bar(A4, 0, 0.11, 0.8), ...bar(D5, 0.13, 0.16)] },
  theirTurn: { s: 0.42, peak: 0.2, tones: bar(D4, 0, 0.12) },
  win: {
    s: 1.7,
    peak: 0.3,
    tones: [
      ...bar(D5, 0, 0.16, 0.8),
      ...bar(Fs5, 0.12, 0.16, 0.8),
      ...bar(A5, 0.24, 0.18, 0.85),
      ...bell(D6, 0.38, 0.38, 0.9),
      { f: D5, at: 0.38, a: 0.02, d: 0.36, g: 0.4 },
      { f: Fs5, at: 0.38, a: 0.02, d: 0.34, g: 0.35 },
      { f: A5, at: 0.38, a: 0.02, d: 0.32, g: 0.3 },
    ],
  },
  loss: {
    s: 1.35,
    peak: 0.24,
    tones: [
      ...bar(B4, 0, 0.18, 0.8),
      ...bar(Fs4, 0.22, 0.2, 0.85),
      ...bar(D4, 0.46, 0.3, 1),
      { f: D4, at: 0.46, a: 0.03, d: 0.26, g: 0.3 },
    ],
  },
  step: { s: 0.5, peak: 0.22, tones: [...bar(E5, 0, 0.08, 0.8), ...bell(A5, 0.09, 0.13)] },
  notYet: { s: 0.4, peak: 0.19, tones: [...bar(Fs4, 0, 0.07, 0.9), ...bar(E5 / 2, 0.12, 0.1)] },
};

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** The value of the path `f` at `k` (0 to 1), its points evenly spaced. */
function along(f: number[], k: number): number {
  const x = k * (f.length - 1);
  const i = Math.min(Math.floor(x), f.length - 2);
  return i < 0 ? f[0]! : lerp(f[i]!, f[i + 1]!, x - i);
}

function addTone(out: Float32Array, t: Tone) {
  const { f, to = f, glide = 0.05, at = 0, a = 0.002, d, g = 1 } = t;
  let phase = 0;
  for (let i = Math.round(at * RATE), n = 0; i < out.length; i++, n++) {
    const s = n / RATE;
    phase += (2 * Math.PI * (to + (f - to) * Math.exp(-s / glide))) / RATE;
    out[i]! += g * Math.sin(phase) * (s < a ? s / a : Math.exp(-(s - a) / d));
  }
}

function addNoise(out: Float32Array, x: Noise, seed: number) {
  const { f, q = 1, at = 0, dur, up = 0.3, g = 1 } = x;
  const from = Math.round(at * RATE);
  const len = Math.min(Math.round(dur * RATE), out.length - from);
  let r = seed;
  let low = 0;
  let band = 0;
  for (let n = 0; n < len; n++) {
    // The same noise every time (mulberry32), so a sound is the same on every device.
    r = (r + 0x6d2b79f5) | 0;
    let z = Math.imul(r ^ (r >>> 15), 1 | r);
    z = (z + Math.imul(z ^ (z >>> 7), 61 | z)) ^ z;
    const white = ((z ^ (z >>> 14)) >>> 0) / 2147483648 - 1;
    const k = n / len;
    // A state-variable filter: its band output.
    const w = 2 * Math.sin((Math.PI * along(f, k)) / RATE);
    low += w * band;
    band += w * (white - low - band / q);
    const e = k < up ? k / up : 1 - (k - up) / (1 - up);
    out[from + n]! += g * band * e * e;
  }
}

/** The samples of a cue: mono, at `RATE`. */
export function render(cue: Cue): Float32Array<ArrayBuffer> {
  const { s, peak, tones = [], noise = [] } = RECIPES[cue];
  const out = new Float32Array(Math.round(s * RATE));
  for (const t of tones) addTone(out, t);
  noise.forEach((x, i) => addNoise(out, x, 7 + i * 101));
  // It ends in silence, not in a click.
  const fade = Math.min(Math.round(0.03 * RATE), out.length);
  for (let i = 0; i < fade; i++) out[out.length - 1 - i]! *= i / fade;
  let most = 0;
  for (const v of out) most = Math.max(most, Math.abs(v));
  if (most > 0) for (let i = 0; i < out.length; i++) out[i]! *= peak / most;
  return out;
}
