/**
 * Review m6b-OP-07: the random-game property (games.ts: invariants, replay hash, listed and unlisted
 * actions) with both seats on random OP-07 decks (`op07DecksFor`, engine/test/support/op07-decks.ts),
 * swapped in for `extraDecksFor`. OP07_GAMES games (default 40; the review ran 600).
 */
import { describe, expect, it, vi } from 'vitest';
import { op07DecksFor } from '../support/op07-decks.ts';
import { newTally, runGames } from './games.ts';

vi.mock('../support/decks.ts', async (importOriginal) => {
  const real = await importOriginal<typeof import('../support/decks.ts')>();
  const { op07DecksFor: forSeed } = await import('../support/op07-decks.ts');
  return { ...real, extraDecksFor: forSeed, standardDecksFor: forSeed };
});

const TOTAL = Number(process.env.OP07_GAMES ?? 40);

describe('random legal games with OP-07 decks on both seats', () => {
  it('decks are OP-07 only and 50 cards', () => {
    for (let i = 0; i < 20; i++)
      for (const d of op07DecksFor(i)) {
        expect(d.main).toHaveLength(50);
        expect([d.leader, ...d.main].every((id) => id.startsWith('OP07-'))).toBe(true);
      }
  });

  it('invariants, replay hash, listed and unlisted actions', () => {
    const tally = newTally();
    runGames(81, tally, { extra: true, runs: TOTAL });
    console.info('[op07 games]', JSON.stringify(tally));
    expect(tally.games).toBe(TOTAL);
  }, 3_600_000);
});
