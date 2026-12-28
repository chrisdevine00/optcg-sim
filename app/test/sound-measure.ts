/**
 * How loud a sound is to an ear, as far as numbers can say: the K-weighting of ITU-R BS.1770 (made for
 * 48 kHz; at 44.1 its corners move by under a tenth), then the loudest 100 ms. A sound shorter than
 * that is quieter than its peak looks, as it is to a listener.
 */
type Biquad = [b0: number, b1: number, b2: number, a1: number, a2: number];
const SHELF: Biquad = [
  1.53512485958697, -2.69169618940638, 1.19839281085285, -1.69065929318241, 0.73248077421585,
];
const HIGH: Biquad = [1, -2, 1, -1.99004745483398, 0.99007225036621];

function filter(x: Float32Array, [b0, b1, b2, a1, a2]: Biquad): Float32Array {
  const y = new Float32Array(x.length);
  let [x1, x2, y1, y2] = [0, 0, 0, 0];
  for (let i = 0; i < x.length; i++) {
    const v = b0 * x[i]! + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    [x2, x1, y2, y1] = [x1, x[i]!, y1, v];
    y[i] = v;
  }
  return y;
}

export interface Measure {
  ms: number;
  peak: number;
  /** K-weighted level of the loudest 100 ms, in dB relative to full scale. */
  loud: number;
  /** The part of the energy above 200 Hz: what a phone's speaker can play. */
  high: number;
  dc: number;
  /** How long until it is within 20 dB of its loudest. */
  onset: number;
}

export function measure(x: Float32Array, rate: number): Measure {
  let peak = 0;
  let dc = 0;
  let all = 0;
  for (const v of x) {
    peak = Math.max(peak, Math.abs(v));
    dc += v;
    all += v * v;
  }
  const k = filter(filter(x, SHELF), HIGH);
  const win = Math.round(rate / 10);
  let sum = 0;
  let most = 0;
  for (let i = 0; i < k.length; i++) {
    sum += k[i]! ** 2 - (i >= win ? k[i - win]! ** 2 : 0);
    most = Math.max(most, sum / win);
  }
  // One-pole high-pass, twice: enough to tell a thump that a phone drops.
  const c = Math.exp((-2 * Math.PI * 200) / rate);
  let y: Float32Array = x;
  for (let n = 0; n < 2; n++) {
    const z = new Float32Array(y.length);
    let py = 0;
    let px = 0;
    for (let i = 0; i < y.length; i++) {
      z[i] = py = c * (py + y[i]! - px);
      px = y[i]!;
    }
    y = z;
  }
  return {
    ms: (x.length / rate) * 1000,
    peak,
    loud: 10 * Math.log10(most) - 0.691,
    high: y.reduce((s, v) => s + v * v, 0) / all,
    dc: dc / x.length,
    onset: (x.findIndex((v) => Math.abs(v) > peak / 10) / rate) * 1000,
  };
}
