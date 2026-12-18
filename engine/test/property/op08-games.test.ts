/**
 * Review m6b-OP-08: the random-game property (games.ts: invariants, replay hash, listed and unlisted
 * actions) with both seats on random OP-08 decks (`op08DecksFor`, engine/test/support/op08-decks.ts),
 * swapped in for `extraDecksFor`. OP08_GAMES games (default 40; the review ran 400).
 */
import { describe, expect, it, vi } from 'vitest';
import { op08DecksFor } from '../support/op08-decks.ts';
import { newTally, runGames } from './games.ts';

vi.mock('../support/decks.ts', async (importOriginal) => {
  const real = await importOriginal<typeof import('../support/decks.ts')>();
  const { op08DecksFor: forSeed } = await import('../support/op08-decks.ts');
  return { ...real, extraDecksFor: forSeed, standardDecksFor: forSeed };
});

const TOTAL = Number(process.env.OP08_GAMES ?? 40);

describe('random legal games with OP-08 decks on both seats', () => {
  it('decks are OP-08 only and 50 cards', () => {
    for (let i = 0; i < 20; i++)
      for (const d of op08DecksFor(i)) {
        expect(d.main).toHaveLength(50);
        expect([d.leader, ...d.main].every((id) => id.startsWith('OP08-'))).toBe(true);
      }
  });

  it('invariants, replay hash, listed and unlisted actions', () => {
    const tally = newTally();
    runGames(80, tally, { extra: true, runs: TOTAL });
    console.info('[op08 games]', JSON.stringify(tally));
    expect(tally.games).toBe(TOTAL);
  }, 3_600_000);
});
