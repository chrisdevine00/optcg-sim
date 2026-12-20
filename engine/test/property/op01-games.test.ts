/**
 * Review m6b-OP-01: the random-game property (games.ts: invariants, replay hash, listed and unlisted
 * actions) with both seats on random OP-01 decks (`op01DecksFor`, engine/test/support/op01-decks.ts),
 * swapped in for `extraDecksFor`. OP01_GAMES games (default 40; the review ran more, see
 * docs/reviews/m6b-OP-01.md).
 */
import { describe, expect, it, vi } from 'vitest';
import { op01DecksFor, PACIFISTA_COPIES } from '../support/op01-decks.ts';
import { newTally, runGames } from './games.ts';

vi.mock('../support/decks.ts', async (importOriginal) => {
  const real = await importOriginal<typeof import('../support/decks.ts')>();
  const { op01DecksFor: forSeed } = await import('../support/op01-decks.ts');
  return { ...real, extraDecksFor: forSeed, standardDecksFor: forSeed };
});

const TOTAL = Number(process.env.OP01_GAMES ?? 40);

describe('random legal games with OP-01 decks on both seats', () => {
  it('decks are OP-01 only and 50 cards, at most 4 of a card (Pacifista excepted)', () => {
    for (let i = 0; i < 20; i++)
      for (const d of op01DecksFor(i)) {
        expect(d.main).toHaveLength(50);
        expect([d.leader, ...d.main].every((id) => id.startsWith('OP01-'))).toBe(true);
        const n = new Map<string, number>();
        for (const id of d.main) n.set(id, (n.get(id) ?? 0) + 1);
        for (const [id, k] of n)
          expect(k).toBeLessThanOrEqual(id === 'OP01-075' ? PACIFISTA_COPIES : 4);
      }
  });

  it('invariants, replay hash, listed and unlisted actions', () => {
    const tally = newTally();
    runGames(81, tally, { extra: true, runs: TOTAL });
    console.info('[op01 games]', JSON.stringify(tally));
    expect(tally.games).toBe(TOTAL);
  }, 3_600_000);
});
