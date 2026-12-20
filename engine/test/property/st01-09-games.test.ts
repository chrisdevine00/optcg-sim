/**
 * Review m6b-ST-01-09: the random-game property (games.ts: invariants, replay hash, listed and
 * unlisted actions) with both seats on random ST-01 to ST-09 and block 1 promo decks
 * (`st0109DecksFor`, engine/test/support/st01-09-decks.ts), swapped in for `extraDecksFor`.
 * ST0109_GAMES games (default 40; the review ran 800, see docs/reviews/m6b-ST-01-09.md).
 */
import { describe, expect, it, vi } from 'vitest';
import { BATCH, LEADER_IDS, st0109DecksFor } from '../support/st01-09-decks.ts';
import { newTally, runGames } from './games.ts';

vi.mock('../support/decks.ts', async (importOriginal) => {
  const real = await importOriginal<typeof import('../support/decks.ts')>();
  const { st0109DecksFor: forSeed } = await import('../support/st01-09-decks.ts');
  return { ...real, extraDecksFor: forSeed, standardDecksFor: forSeed };
});

const TOTAL = Number(process.env.ST0109_GAMES ?? 40);

describe('random legal games with ST-01 to ST-09 and block 1 promo decks on both seats', () => {
  it('decks are batch cards only, 50 cards, and every Leader is drawn', () => {
    const seen = new Set<string>();
    for (let i = 0; i < 200; i++)
      for (const d of st0109DecksFor(i)) {
        expect(d.main).toHaveLength(50);
        expect([d.leader, ...d.main].every((id) => BATCH.has(id))).toBe(true);
        seen.add(d.leader);
      }
    expect([...seen].sort()).toEqual([...LEADER_IDS].sort());
  });

  it('invariants, replay hash, listed and unlisted actions', () => {
    const tally = newTally();
    runGames(109, tally, { extra: true, runs: TOTAL });
    console.info('[st01-09 games]', JSON.stringify(tally));
    expect(tally.games).toBe(TOTAL);
  }, 3_600_000);
});
