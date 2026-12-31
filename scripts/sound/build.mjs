/**
 * Builds the candidate sounds from the recordings listed in docs/research/sound-sources.md:
 * node scripts/sound/build.mjs <folder with wav/kenney, wav/second, wav/vcsl, wav/crowd and wav/quiz>, each recording
 * decoded to a 44.1 kHz 32-bit float WAV (afconvert -f WAVE -d LEF32@44100). Writes build/out/*.wav.
 */
import fs from 'node:fs';
import { SR, load, db, peak, loudest, lead, clip, bands } from './dsp.mjs';
import { REAL, DICE, BATTLE, HIT, ENDS, PLATE, PUNCH, AIR, VOICE, LOUD } from './recipes.mjs';
const S = process.argv[2],
  O = S + '/build/out';
fs.rmSync(O, { recursive: true, force: true });
fs.mkdirSync(O, { recursive: true });
const cache = {};
const src = (f) => (cache[f] ??= load(`${S}/wav/${f}.wav`));
const A = (d) => 10 ** (d / 20);
export function biquad(x, type, f) {
  const w = (2 * Math.PI * f) / SR,
    c = Math.cos(w),
    al = Math.sin(w) / 1.414,
    a0 = 1 + al,
    b0 = (type === 'hp' ? (1 + c) / 2 : (1 - c) / 2) / a0,
    b1 = (type === 'hp' ? -(1 + c) : 1 - c) / a0,
    a1 = (-2 * c) / a0,
    a2 = (1 - al) / a0;
  let x1 = 0,
    x2 = 0,
    y1 = 0,
    y2 = 0;
  const o = new Float32Array(x.length);
  for (let i = 0; i < x.length; i++) {
    const y = b0 * x[i] + b1 * x1 + b0 * x2 - a1 * y1 - a2 * y2;
    x2 = x1;
    x1 = x[i];
    y2 = y1;
    y1 = y;
    o[i] = y;
  }
  return o;
}
function fade(x, i, o) {
  const a = Math.round(i * SR),
    b = Math.round(o * SR);
  for (let k = 0; k < a && k < x.length; k++) x[k] *= (k / a) ** 2;
  for (let k = 0; k < b && k < x.length; k++) x[x.length - 1 - k] *= (k / b) ** 1.5;
  return x;
}
function layer([f, o]) {
  let x = src(f);
  let s = Math.round((o.from ?? 0) * SR);
  if (o.trim) s = Math.max(0, Math.round((lead(x, 0.08) - 0.004) * SR));
  const rate = o.rate ?? 1;
  x = x.slice(s, o.dur ? s + Math.round(o.dur * rate * SR) : undefined);
  if (o.rev) x = x.slice().reverse();
  // `to`: the speed (and so the pitch) glides there from `rate`.
  const to = o.to ?? rate;
  if (rate !== 1 || to !== 1) {
    const n = Math.floor((2 * x.length) / (rate + to)) - 2,
      y = new Float32Array(n);
    const top = Math.max(rate, to);
    const z = top > 1 ? biquad(x, 'lp', 20000 / top) : x;
    let at = 0;
    for (let i = 0; i < n; i++) {
      const k = at | 0,
        t = at - k;
      y[i] = (z[k] ?? 0) * (1 - t) + (z[k + 1] ?? 0) * t;
      at += rate + ((to - rate) * i) / n;
    }
    x = y;
  }
  if (o.hp) x = biquad(x, 'hp', o.hp);
  if (o.lp) x = biquad(x, 'lp', o.lp);
  x = x.slice();
  const p = peak(x);
  for (let i = 0; i < x.length; i++) x[i] *= A(o.g ?? 0) / p;
  return fade(x, o.in ?? 0.002, o.out ?? (o.dur ? 0.05 : 0.01));
}
let seed = 7;
const rnd = () => {
  seed = (seed * 1103515245 + 12345) & 0x7fffffff;
  return seed / 0x3fffffff - 1;
};
function conv(x, ir) {
  let N = 1;
  while (N < x.length + ir.length) N <<= 1;
  return N;
}
import { fft } from './dsp.mjs';
function room(x, [t, wet]) {
  seed = 7;
  const n = Math.round(t * SR),
    ir = new Float32Array(n);
  let lp = 0;
  for (let i = Math.round(0.008 * SR); i < n; i++) {
    const d = i / n,
      c = 0.55 - 0.4 * d;
    lp += c * (rnd() - lp);
    ir[i] = lp * Math.exp(-6.9 * d);
  }
  const N = conv(x, ir),
    a = new Float64Array(N),
    b = new Float64Array(N),
    c = new Float64Array(N),
    d = new Float64Array(N);
  a.set(x);
  c.set(ir);
  fft(a, b);
  fft(c, d);
  for (let i = 0; i < N; i++) {
    const r = a[i] * c[i] - b[i] * d[i],
      m = a[i] * d[i] + b[i] * c[i];
    a[i] = r;
    b[i] = -m;
  }
  fft(a, b);
  const w = new Float32Array(x.length + n);
  for (let i = 0; i < w.length; i++) w[i] = a[i] / N;
  const g = ((A(wet) * loudest(x)) / loudest(w)) * 2.5;
  for (let i = 0; i < w.length; i++) w[i] = w[i] * g + (x[i] || 0);
  return w;
}
const weigh = (x) => loudest(biquad(x, 'hp', 180)); // roughly what a phone or tablet speaker gives back
const CEIL = 0.93;
/** Where a sound is loudest, in seconds (over 15 ms). */
function loudAt(x) {
  const n = Math.round(0.015 * SR);
  let e = 0,
    m = 0,
    at = 0;
  for (let i = 0; i < x.length; i++) {
    e += x[i] * x[i] - (i >= n ? x[i - n] * x[i - n] : 0);
    if (e > m) {
      m = e;
      at = i - n / 2;
    }
  }
  return Math.max(0, at) / SR;
}
function make(cue, t) {
  const ls = t.L.map((l) => {
    let x = layer(l);
    let a = Math.round((l[1].at ?? 0) * SR);
    // `on`: the loudest moment of this layer falls at that time, so a swish leads right into a blow.
    if (l[1].on !== undefined) {
      a = Math.round((l[1].on - loudAt(x)) * SR);
      if (a < 0) {
        x = fade(x.slice(-a), Math.min(l[1].in ?? 0.002, l[1].on), 0);
        a = 0;
      }
    }
    return [a, x];
  });
  let n = Math.max(...ls.map(([a, x]) => a + x.length)),
    x = new Float32Array(n);
  for (const [a, y] of ls) for (let i = 0; i < y.length; i++) x[a + i] += y[i];
  if (t.drive) {
    const p = peak(x),
      k = t.drive / p,
      m = Math.tanh(t.drive);
    for (let i = 0; i < n; i++) x[i] = Math.tanh(x[i] * k) / m;
  }
  if (t.room) x = room(x, t.room);
  x = biquad(x, 'hp', 35);
  const s = t.whole ? 0 : Math.max(0, Math.round((lead(x, 0.03) - 0.003) * SR));
  x = x.slice(s, s + Math.round((t.len ?? 9) * SR));
  // level: half full-range, half small-speaker loudness; then a soft ceiling
  const want = LOUD[cue] ?? -14,
    dry = x;
  const at = (G) => {
    const o = new Float32Array(dry.length);
    for (let i = 0; i < o.length; i++) {
      let v = dry[i] * G;
      const a = Math.abs(v),
        h = 0.6;
      if (a > h) v = Math.sign(v) * (h + (CEIL - h) * Math.tanh((a - h) / (CEIL - h)));
      o[i] = v;
    }
    return o;
  };
  let g = 1;
  for (let k = 0; k < 12; k++) {
    x = at(g);
    const off = want - (db(loudest(x)) + db(weigh(x))) / 2;
    if (Math.abs(off) < 0.2) break;
    g *= A(Math.min(off, 12));
  }
  fade(x, 0.001, t.out ?? 0.05);
  let e = x.length;
  while (e && Math.abs(x[e - 1]) < A(-62)) e--;
  return x.slice(0, e);
}
function wav(f, x) {
  const b = Buffer.alloc(44 + x.length * 2);
  b.write('RIFF');
  b.writeUInt32LE(36 + x.length * 2, 4);
  b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20);
  b.writeUInt16LE(1, 22);
  b.writeUInt32LE(SR, 24);
  b.writeUInt32LE(SR * 2, 28);
  b.writeUInt16LE(2, 32);
  b.writeUInt16LE(16, 34);
  b.write('data', 36);
  b.writeUInt32LE(x.length * 2, 40);
  for (let i = 0; i < x.length; i++)
    b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, x[i])) * 32767), 44 + 2 * i);
  fs.writeFileSync(f, b);
}
/** Sets that hold several choices for one moment share its level. */
const LEVEL = { 'v-voice': 'v', 'h-hit': 'hit', 'p-hit': 'hit', 't-turn': 'turn' };
const rows = [];
const all = {
  ...Object.fromEntries(Object.entries(REAL).map(([k, v]) => ['c-' + k, v])),
  ...Object.fromEntries(Object.entries(DICE).map(([k, v]) => ['d-' + k, v])),
  ...Object.fromEntries(Object.entries(BATTLE).map(([k, v]) => ['b-' + k, v])),
  'h-hit': HIT,
  't-turn': PLATE,
  ...Object.fromEntries(Object.entries(ENDS).map(([k, v]) => ['e-' + k, v])),
  'p-hit': PUNCH,
  'b-air': { attack: AIR },
  'v-voice': Object.fromEntries(
    Object.entries(VOICE).map(([k, f]) => [k, [{ L: [[f, { trim: 1 }]], len: 1.6, out: 0.1 }]]),
  ),
};
for (const [set, cues] of Object.entries(all))
  for (const [cue, takes] of Object.entries(cues))
    takes.forEach((t, i) => {
      let x;
      try {
        x = make(LEVEL[set] ?? (set.startsWith('e-') ? set.slice(2) : cue), t);
      } catch (e) {
        console.log('BAD', set, cue, i, e.message);
        return;
      }
      const n = `${set}.${cue}.${i + 1}`;
      wav(`${O}/${n}.wav`, x);
      const b = bands(x);
      rows.push(
        [
          n,
          (x.length / SR).toFixed(2),
          lead(x).toFixed(3),
          db(peak(x)).toFixed(1),
          db(loudest(x)).toFixed(1),
          db(weigh(x)).toFixed(1),
          clip(x),
          b.cen,
          b.lo,
          b.mid,
          b.hi,
        ].join('\t'),
      );
    });
fs.writeFileSync(
  S + '/build/sets.tsv',
  'name\tlen\tlead\tpk\tloud\tsmall\tclip\tcen\tlo\tmid\thi\n' + rows.join('\n') + '\n',
);
console.log(rows.length, 'made');
