/**
 * Review m6b-OP-06: the random-game property (games.ts: invariants, replay hash, listed and unlisted
 * actions) with both seats on random OP-06 decks (`op06DecksFor`, engine/test/support/op06-decks.ts),
 * swapped in for `extraDecksFor`. OP06_GAMES games (default 40; the review ran 640).
 */
import { describe, expect, it, vi } from 'vitest';
import { op06DecksFor } from '../support/op06-decks.ts';
import { newTally, runGames } from './games.ts';

vi.mock('../support/decks.ts', async (importOriginal) => {
  const real = await importOriginal<typeof import('../support/decks.ts')>();
  const { op06DecksFor: forSeed } = await import('../support/op06-decks.ts');
  return { ...real, extraDecksFor: forSeed, standardDecksFor: forSeed };
});

const TOTAL = Number(process.env.OP06_GAMES ?? 40);

describe('random legal games with OP-06 decks on both seats', () => {
  it('decks are OP-06 only and 50 cards', () => {
    for (let i = 0; i < 20; i++)
      for (const d of op06DecksFor(i)) {
        expect(d.main).toHaveLength(50);
        expect([d.leader, ...d.main].every((id) => id.startsWith('OP06-'))).toBe(true);
      }
  });

  it('invariants, replay hash, listed and unlisted actions', () => {
    const tally = newTally();
    runGames(86, tally, { extra: true, runs: TOTAL });
    console.info('[op06 games]', JSON.stringify(tally));
    expect(tally.games).toBe(TOTAL);
  }, 3_600_000);
});
