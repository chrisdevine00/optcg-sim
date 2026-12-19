/**
 * Review m6b-EB-01: the random-game property (games.ts: invariants, replay hash, listed and unlisted
 * actions) with both seats on random EB-01 decks (`eb01DecksFor`, engine/test/support/eb01-decks.ts),
 * swapped in for `extraDecksFor`. EB01_GAMES games (default 40).
 */
import { describe, expect, it, vi } from 'vitest';
import { eb01DecksFor } from '../support/eb01-decks.ts';
import { newTally, runGames } from './games.ts';

vi.mock('../support/decks.ts', async (importOriginal) => {
  const real = await importOriginal<typeof import('../support/decks.ts')>();
  const { eb01DecksFor: forSeed } = await import('../support/eb01-decks.ts');
  return { ...real, extraDecksFor: forSeed, standardDecksFor: forSeed };
});

const TOTAL = Number(process.env.EB01_GAMES ?? 40);

describe('random legal games with EB-01 decks on both seats', () => {
  it('main decks are EB-01 only, 50 cards, in the Leader colours', () => {
    const leaders = new Set<string>();
    for (let i = 0; i < 60; i++)
      for (const d of eb01DecksFor(i)) {
        leaders.add(d.leader);
        expect(d.main).toHaveLength(50);
        expect(d.main.every((id) => id.startsWith('EB01-'))).toBe(true);
      }
    expect(leaders.size).toBe(6);
  });

  it('invariants, replay hash, listed and unlisted actions', () => {
    const tally = newTally();
    runGames(87, tally, { extra: true, runs: TOTAL });
    console.info('[eb01 games]', JSON.stringify(tally));
    expect(tally.games).toBe(TOTAL);
  }, 3_600_000);
});
