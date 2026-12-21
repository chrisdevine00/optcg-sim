/**
 * Review m6b-held: the random-game property (games.ts: invariants, replay hash, listed and unlisted
 * actions) with both seats on the four held Leaders and OP13-079 Imu (`heldDecksFor`,
 * engine/test/support/held-decks.ts), swapped in for `extraDecksFor`. HELD_GAMES games (default 40;
 * the review ran more, see docs/reviews/m6b-held.md).
 */
import { describe, expect, it, vi } from 'vitest';
import { heldDecksFor, LEADER_IDS } from '../support/held-decks.ts';
import { newTally, runGames } from './games.ts';

vi.mock('../support/decks.ts', async (importOriginal) => {
  const real = await importOriginal<typeof import('../support/decks.ts')>();
  const { heldDecksFor: forSeed } = await import('../support/held-decks.ts');
  return { ...real, extraDecksFor: forSeed, standardDecksFor: forSeed };
});

const TOTAL = Number(process.env.HELD_GAMES ?? 40);

describe('random legal games with the held Leaders on both seats', () => {
  it('decks are 50 cards and every Leader is drawn', () => {
    const seen = new Set<string>();
    for (let i = 0; i < 200; i++)
      for (const d of heldDecksFor(i)) {
        expect(d.main).toHaveLength(50);
        seen.add(d.leader);
      }
    expect([...seen].sort()).toEqual([...LEADER_IDS].sort());
  });

  it('invariants, replay hash, listed and unlisted actions', () => {
    const tally = newTally();
    runGames(116, tally, { extra: true, runs: TOTAL });
    console.info('[held games]', JSON.stringify(tally));
    expect(tally.games).toBe(TOTAL);
  }, 3_600_000);
});
