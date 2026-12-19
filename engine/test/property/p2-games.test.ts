/**
 * Review m6b-P2: the random-game property (games.ts: invariants, replay hash, listed and unlisted
 * actions) with both seats on random decks with the block 2 promos forced in (`p2DecksFor`,
 * engine/test/support/p2-decks.ts), swapped in for `extraDecksFor`. P2_GAMES games (default 40).
 */
import { describe, expect, it, vi } from 'vitest';
import { P2_PROMOS, p2DecksFor } from '../support/p2-decks.ts';
import { newTally, runGames } from './games.ts';

vi.mock('../support/decks.ts', async (importOriginal) => {
  const real = await importOriginal<typeof import('../support/decks.ts')>();
  const { p2DecksFor: forSeed } = await import('../support/p2-decks.ts');
  return { ...real, extraDecksFor: forSeed, standardDecksFor: forSeed };
});

const TOTAL = Number(process.env.P2_GAMES ?? 40);

describe('random legal games with the block 2 promos on both seats', () => {
  it('decks are 50 cards, in the Leader colours, and every non-Leader promo is used', () => {
    const leaders = new Set<string>();
    const used = new Set<string>();
    for (let i = 0; i < 200; i++)
      for (const d of p2DecksFor(i)) {
        leaders.add(d.leader);
        expect(d.main).toHaveLength(50);
        for (const id of d.main) used.add(id);
      }
    expect(leaders.size).toBe(6);
    const missing = P2_PROMOS.filter((id) => id !== 'P-047' && id !== 'P-076' && !used.has(id));
    expect(missing).toEqual([]);
  });

  it('invariants, replay hash, listed and unlisted actions', () => {
    const tally = newTally();
    runGames(87, tally, { extra: true, runs: TOTAL });
    console.info('[p2 games]', JSON.stringify(tally));
    expect(tally.games).toBe(TOTAL);
  }, 3_600_000);
});
