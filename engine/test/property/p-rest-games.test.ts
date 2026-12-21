/**
 * Review m6b-P-rest: the random-game property (games.ts: invariants, replay hash, listed and
 * unlisted actions) with both seats on random Task 15 decks (`pRestDecksFor`,
 * engine/test/support/p-rest-decks.ts), swapped in for `extraDecksFor`. PREST_GAMES games
 * (default 40; the review ran 400, see docs/reviews/m6b-P-rest.md). P-086 is drawn only with
 * PREST_LEADERS=all until review finding R1 is fixed (support file).
 */
import { writeFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { BATCH_IDS, DRAWN, pRestDecksFor } from '../support/p-rest-decks.ts';
import { newTally, runGames } from './games.ts';

vi.mock('../support/decks.ts', async (importOriginal) => {
  const real = await importOriginal<typeof import('../support/decks.ts')>();
  const { pRestDecksFor: forSeed } = await import('../support/p-rest-decks.ts');
  return { ...real, extraDecksFor: forSeed, standardDecksFor: forSeed };
});

const TOTAL = Number(process.env.PREST_GAMES ?? 40);

describe('random legal games with the P-rest batch on both seats', () => {
  it('decks have 50 cards, every Leader is drawn and every batch card is in some deck', () => {
    const leaders = new Set<string>();
    const cards = new Set<string>();
    for (let i = 0; i < 200; i++)
      for (const d of pRestDecksFor(i)) {
        expect(d.main).toHaveLength(50);
        leaders.add(d.leader);
        for (const id of [d.leader, ...d.main]) cards.add(id);
      }
    expect([...leaders].sort()).toEqual([...DRAWN].sort());
    // Without P-086 (R1) every other batch card is still in some deck.
    expect(
      BATCH_IDS.filter((id) => !cards.has(id) && (id !== 'P-086' || DRAWN.includes(id))),
    ).toEqual([]);
  });

  it('invariants, replay hash, listed and unlisted actions', () => {
    const tally = newTally();
    runGames(117, tally, { extra: true, runs: TOTAL });
    console.info('[p-rest games]', JSON.stringify(tally));
    // The console is quiet for passing tests: PREST_TALLY names a file to write the tally to.
    if (process.env.PREST_TALLY) writeFileSync(process.env.PREST_TALLY, JSON.stringify(tally));
    expect(tally.games).toBe(TOTAL);
  }, 3_600_000);
});
