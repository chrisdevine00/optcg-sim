/**
 * Review m6b-OP-04: the random-game property (games.ts: invariants, replay hash, listed and unlisted
 * actions) with both seats on random OP-04 decks (`op04DecksFor`, engine/test/support/op04-decks.ts),
 * swapped in for `extraDecksFor`. OP04_GAMES games (default 40; the review ran more, see
 * docs/reviews/m6b-OP-04.md).
 */
import { describe, expect, it, vi } from 'vitest';
import { op04DecksFor } from '../support/op04-decks.ts';
import { newTally, runGames } from './games.ts';

vi.mock('../support/decks.ts', async (importOriginal) => {
  const real = await importOriginal<typeof import('../support/decks.ts')>();
  const { op04DecksFor: forSeed } = await import('../support/op04-decks.ts');
  return { ...real, extraDecksFor: forSeed, standardDecksFor: forSeed };
});

const TOTAL = Number(process.env.OP04_GAMES ?? 40);

describe('random legal games with OP-04 decks on both seats', () => {
  it('decks are OP-04 only and 50 cards, at most 4 of a card', () => {
    for (let i = 0; i < 20; i++)
      for (const d of op04DecksFor(i)) {
        expect(d.main).toHaveLength(50);
        expect([d.leader, ...d.main].every((id) => id.startsWith('OP04-'))).toBe(true);
        const n = new Map<string, number>();
        for (const id of d.main) n.set(id, (n.get(id) ?? 0) + 1);
        expect(Math.max(...n.values())).toBeLessThanOrEqual(4);
      }
  });

  it('invariants, replay hash, listed and unlisted actions', () => {
    const tally = newTally();
    runGames(84, tally, { extra: true, runs: TOTAL });
    console.info('[op04 games]', JSON.stringify(tally));
    expect(tally.games).toBe(TOTAL);
  }, 3_600_000);
});
