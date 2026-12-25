/** What reaches the owner when the card jobs stop, or a release is close (design 2026-12-24). */
import { describe, expect, it } from 'vitest';
import type { Card } from '../src/schema.ts';
import type { Product } from '../src/release.ts';
import { evaluate, sameProblems, type WatchInput } from '../../scripts/card-watchdog.ts';

const EB06: Product = {
  code: 'EB-06',
  name: 'East Blue',
  releaseDate: '2027-01-29',
  expectedCards: 68,
  source: 'x',
};
/** `n` cards of EB-06, the first `scripted` of which have a script. */
const set = (n: number) =>
  Array.from(
    { length: n },
    (_, i) =>
      ({
        id: `EB06-${String(i + 1).padStart(3, '0')}`,
        set: 'EB-06',
        effectText: 'does something',
        triggerText: null,
        keywords: [],
      }) as unknown as Card,
  );
const ids = (n: number) => new Set(set(n).map((c) => c.id));

const input = (over: Partial<WatchInput> = {}): WatchInput => ({
  today: '2026-12-24',
  lastDataRun: '2026-12-21',
  lastSessionRun: '2026-12-21',
  products: [EB06],
  cards: [],
  scripted: new Set(),
  deferred: new Set(),
  ...over,
});

describe('watchdog', () => {
  it('is quiet when all is well', () => {
    expect(evaluate(input())).toEqual([]);
    expect(evaluate(input({ lastDataRun: '2026-12-19' }))).toEqual([]);
  });

  it('speaks when the data job has not succeeded in 5 days', () => {
    expect(evaluate(input({ lastDataRun: '2026-12-18' }))).toEqual([
      'The card data job last succeeded on 2026-12-18 (6 days ago).',
    ]);
    expect(evaluate(input({ lastDataRun: null }))[0]).toContain('has no successful run');
  });

  it('speaks when the Claude session is silent, but not before it is set up', () => {
    expect(evaluate(input({ lastSessionRun: '2026-12-18' }))).toEqual([
      'The card preview session last ran on 2026-12-18 (6 days ago).',
    ]);
    expect(evaluate(input({ lastSessionRun: null }))[0]).toContain('has never run');
    expect(evaluate(input({ lastSessionRun: undefined }))).toEqual([]);
  });

  const near = { today: '2027-01-19', lastDataRun: '2027-01-18', lastSessionRun: '2027-01-18' };

  it('counts what is missing when a release is close', () => {
    expect(evaluate(input({ ...near, cards: set(40), scripted: ids(35) }))).toEqual([
      'EB-06 in 10 days: 40 of 68 in, 35 playable.',
    ]);
  });

  it('does not count cards left unfinished on purpose', () => {
    const done = { ...near, cards: set(68), scripted: ids(67) };
    expect(evaluate(input(done))).toHaveLength(1);
    expect(evaluate(input({ ...done, deferred: new Set(['EB06-068']) }))).toEqual([]);
  });

  it('without a known card count, speaks when nothing is in or something is unfinished', () => {
    const products = [{ ...EB06, expectedCards: undefined }];
    expect(evaluate(input({ ...near, products }))).toEqual(['EB-06 in 10 days: 0 in, 0 playable.']);
    expect(evaluate(input({ ...near, products, cards: set(3), scripted: ids(3) }))).toEqual([]);
  });
});

describe('watchdog comments', () => {
  it('a day passing is not news; a changed count is', () => {
    const a =
      '- EB-06 in 10 days: 40 of 68 in, 35 playable.\n- last ran on 2026-12-18 (6 days ago).';
    const b =
      '- EB-06 in 9 days: 40 of 68 in, 35 playable.\n- last ran on 2026-12-18 (7 days ago).';
    expect(sameProblems(a, b)).toBe(true);
    expect(sameProblems(a, b.replace('35 playable', '36 playable'))).toBe(false);
  });
});
