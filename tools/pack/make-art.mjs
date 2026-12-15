/**
 * The flat front of the sealed pack, cut out of the official product photo and enlarged, for the
 * live 3D pack (app/src/sealed/pack-stage.ts). Run from the repository root:
 *   node tools/pack/make-art.mjs <product-photo> app/public/pack/op18-art.webp
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const [src, out] = process.argv.slice(2);
const b = await chromium.launch();
const p = await b.newPage();
const data = await p.evaluate(
  async (url) => {
    const img = new Image();
    img.src = url;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = img.width;
    c.height = img.height;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    const bg = [d[8], d[9], d[10]];
    const cols = new Array(c.width).fill(0);
    const rows = new Array(c.height).fill(0);
    for (let y = 0; y < c.height; y++)
      for (let x = 0; x < c.width; x++) {
        const i = (y * c.width + x) * 4;
        if (Math.abs(d[i] - bg[0]) + Math.abs(d[i + 1] - bg[1]) + Math.abs(d[i + 2] - bg[2]) > 15) {
          cols[x]++;
          rows[y]++;
        }
      }
    const span = (a) => [a.findIndex((n) => n > 3), a.findLastIndex((n) => n > 3)];
    const [x0, x1] = span(cols);
    const [y0, y1] = span(rows);
    // Enlarged in steps, then sharpened: the photo's pack is small.
    const W = 768;
    const H = Math.round((W * (y1 - y0 + 1)) / (x1 - x0 + 1));
    let cur = c;
    let [sx, sy, sw, sh] = [x0, y0, x1 - x0 + 1, y1 - y0 + 1];
    for (const k of [0.55, 1]) {
      const n = document.createElement('canvas');
      n.width = Math.round(W * k);
      n.height = Math.round(H * k);
      const q = n.getContext('2d', { willReadFrequently: true });
      q.imageSmoothingQuality = 'high';
      q.drawImage(cur, sx, sy, sw, sh, 0, 0, n.width, n.height);
      cur = n;
      [sx, sy, sw, sh] = [0, 0, n.width, n.height];
    }
    const g2 = cur.getContext('2d');
    const blur = document.createElement('canvas');
    blur.width = W;
    blur.height = H;
    const bq = blur.getContext('2d', { willReadFrequently: true });
    bq.filter = 'blur(2.2px)';
    bq.drawImage(cur, 0, 0);
    const a = g2.getImageData(0, 0, W, H);
    const s = bq.getImageData(0, 0, W, H).data;
    for (let i = 0; i < a.data.length; i++)
      if (i % 4 !== 3) a.data[i] = a.data[i] + (a.data[i] - s[i]) * 0.9;
    g2.putImageData(a, 0, 0);
    return { box: [x0, y0, x1, y1], W, H, url: cur.toDataURL('image/webp', 0.84) };
  },
  `data:image/webp;base64,${readFileSync(src).toString('base64')}`,
);
await b.close();
writeFileSync(out, Buffer.from(data.url.split(',')[1], 'base64'));
console.log(data.box, data.W, data.H);
