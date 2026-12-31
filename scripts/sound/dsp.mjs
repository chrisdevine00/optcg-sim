/** Small audio math for build.mjs: read a 32-bit float WAV, measure it, transform it. */
import fs from 'node:fs';
export const SR = 44100;
export function load(f) {
  const b = fs.readFileSync(f);
  let p = 12,
    ch = 1;
  for (;;) {
    const id = b.toString('latin1', p, p + 4),
      n = b.readUInt32LE(p + 4);
    if (id === 'fmt ') {
      ch = b.readUInt16LE(p + 10);
      if (b.readUInt32LE(p + 12) !== SR) throw Error('rate ' + f);
    }
    if (id === 'data') {
      const N = Math.floor(Math.min(n, b.length - p - 8) / 4 / ch);
      const o = new Float32Array(N);
      for (let i = 0; i < N; i++) {
        let s = 0;
        for (let c = 0; c < ch; c++) s += b.readFloatLE(p + 8 + 4 * (i * ch + c));
        o[i] = s / ch;
      }
      return o;
    }
    p += 8 + n + (n & 1);
  }
}
export const db = (x) => 20 * Math.log10(Math.max(x, 1e-9));
export const peak = (x) => {
  let m = 0;
  for (const v of x) {
    const a = Math.abs(v);
    if (a > m) m = a;
  }
  return m;
};
export function loudest(x, w = 0.05) {
  const n = Math.min(x.length, Math.round(w * SR));
  let s = 0,
    m = 0;
  for (let i = 0; i < x.length; i++) {
    s += x[i] * x[i];
    if (i >= n) s -= x[i - n] * x[i - n];
    if (s > m) m = s;
  }
  return Math.sqrt(m / n);
}
export function lead(x, r = 0.03) {
  const t = peak(x) * r;
  let i = 0;
  while (i < x.length && Math.abs(x[i]) < t) i++;
  return i / SR;
}
export function tail(x, r = 0.01) {
  const t = peak(x) * r;
  let i = x.length;
  while (i && Math.abs(x[i - 1]) < t) i--;
  return i / SR;
}
export function clip(x) {
  const p = peak(x);
  if (p < 0.98) return 0;
  let n = 0,
    run = 0;
  for (const v of x) {
    if (Math.abs(v) >= p * 0.9995) {
      run++;
      if (run === 3) n++;
    } else run = 0;
  }
  return n;
}
export function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let b = n >> 1;
    for (; j & b; b >>= 1) j ^= b;
    j ^= b;
    if (i < j) {
      [re[i], re[j]] = [re[j], re[i]];
      [im[i], im[j]] = [im[j], im[i]];
    }
  }
  for (let l = 2; l <= n; l <<= 1) {
    const a = (-2 * Math.PI) / l;
    for (let i = 0; i < n; i += l)
      for (let k = 0; k < l / 2; k++) {
        const c = Math.cos(a * k),
          s = Math.sin(a * k),
          q = i + k + l / 2,
          r = re[q] * c - im[q] * s,
          m = re[q] * s + im[q] * c;
        re[q] = re[i + k] - r;
        im[q] = im[i + k] - m;
        re[i + k] += r;
        im[i + k] += m;
      }
  }
}
export function bands(x) {
  const N = 2048,
    P = new Float64Array(N / 2);
  for (let o = 0; o + N <= Math.max(N, x.length); o += N / 2) {
    const r = new Float64Array(N),
      m = new Float64Array(N);
    for (let i = 0; i < N; i++)
      r[i] = (x[o + i] || 0) * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N));
    fft(r, m);
    for (let i = 0; i < N / 2; i++) P[i] += r[i] ** 2 + m[i] ** 2;
  }
  let t = 0,
    c = 0,
    lo = 0,
    mid = 0,
    hi = 0,
    mx = 0;
  for (let i = 1; i < N / 2; i++) {
    const f = (i * SR) / N;
    t += P[i];
    c += P[i] * f;
    if (f < 200) lo += P[i];
    else if (f < 3000) mid += P[i];
    else hi += P[i];
    if (P[i] > mx) mx = P[i];
  }
  return {
    cen: Math.round(c / t),
    lo: Math.round((100 * lo) / t),
    mid: Math.round((100 * mid) / t),
    hi: Math.round((100 * hi) / t),
  };
}
