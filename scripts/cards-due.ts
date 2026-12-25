/** `npm run cards:due`: exits 0 when a release is within 14 days, else 1 (the runbook's daily gate). */
import { readFileSync } from 'node:fs';
import { releasesWithin, todayUtc, type Calendar } from '../cards/src/release.ts';

const { products } = JSON.parse(
  readFileSync(new URL('../cards/releases.json', import.meta.url), 'utf8'),
) as Calendar;
const due = releasesWithin(products, todayUtc(), 14);
console.log(
  due.length
    ? `Due: ${due.map((p) => `${p.code} on ${p.releaseDate}`).join(', ')}.`
    : 'No release within 14 days.',
);
process.exitCode = due.length ? 0 : 1;
