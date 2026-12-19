/**
 * Review m6b-OP-02: the random-game property (games.ts: invariants, replay hash, listed and unlisted
 * actions) with both seats on random OP-02 decks (`op02DecksFor`, engine/test/support/op02-decks.ts),
 * swapped in for `extraDecksFor`. OP02_GAMES games (default 40; the review ran more, see
 * docs/reviews/m6b-OP-02.md).
 */
import { describe, expect, it, vi } from 'vitest';
import { op02DecksFor } from '../support/op02-decks.ts';
import { newTally, runGames } from './games.ts';

vi.mock('../support/decks.ts', async (importOriginal) => {
  const real = await importOriginal<typeof import('../support/decks.ts')>();
  const { op02DecksFor: forSeed } = await import('../support/op02-decks.ts');
  return { ...real, extraDecksFor: forSeed, standardDecksFor: forSeed };
});

const TOTAL = Number(process.env.OP02_GAMES ?? 40);

describe('random legal games with OP-02 decks on both seats', () => {
  it('decks are OP-02 only and 50 cards, at most 4 of a card', () => {
    for (let i = 0; i < 20; i++)
      for (const d of op02DecksFor(i)) {
        expect(d.main).toHaveLength(50);
        expect([d.leader, ...d.main].every((id) => id.startsWith('OP02-'))).toBe(true);
        const n = new Map<string, number>();
        for (const id of d.main) n.set(id, (n.get(id) ?? 0) + 1);
        expect(Math.max(...n.values())).toBeLessThanOrEqual(4);
      }
  });

  it('invariants, replay hash, listed and unlisted actions', () => {
    const tally = newTally();
    runGames(82, tally, { extra: true, runs: TOTAL });
    console.info('[op02 games]', JSON.stringify(tally));
    expect(tally.games).toBe(TOTAL);
  }, 3_600_000);
});
