/**
 * Review m6b-ST-10-14: the random-game property (games.ts: invariants, replay hash, listed and
 * unlisted actions) with both seats on random ST-10 to ST-14 decks (`st1014DecksFor`,
 * engine/test/support/st10-14-decks.ts), swapped in for `extraDecksFor`. ST1014_GAMES games
 * (default 40; the review ran more, see docs/reviews/m6b-ST-10-14.md).
 */
import { describe, expect, it, vi } from 'vitest';
import { FILLER, st1014DecksFor } from '../support/st10-14-decks.ts';
import { newTally, runGames } from './games.ts';

vi.mock('../support/decks.ts', async (importOriginal) => {
  const real = await importOriginal<typeof import('../support/decks.ts')>();
  const { st1014DecksFor: forSeed } = await import('../support/st10-14-decks.ts');
  return { ...real, extraDecksFor: forSeed, standardDecksFor: forSeed };
});

const TOTAL = Number(process.env.ST1014_GAMES ?? 40);
const SET = /^ST1[0-4]-/;

describe('random legal games with ST-10 to ST-14 decks on both seats', () => {
  it('decks are ST-10 to ST-14 only (Uta topped up with FILLER) and 50 cards', () => {
    for (let i = 0; i < 20; i++)
      for (const d of st1014DecksFor(i)) {
        expect(d.main).toHaveLength(50);
        expect([d.leader, ...d.main].every((id) => SET.test(id) || id === FILLER)).toBe(true);
      }
  });

  it('invariants, replay hash, listed and unlisted actions', () => {
    const tally = newTally();
    runGames(1014, tally, { extra: true, runs: TOTAL });
    console.info('[st10-14 games]', JSON.stringify(tally));
    expect(tally.games).toBe(TOTAL);
  }, 3_600_000);
});
