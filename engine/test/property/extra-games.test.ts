/**
 * The random-game property with random Extra Regulation decks on both seats (every-card project:
 * block 1 and block 2 cards in the same decks, so a deck that mixes old and new sets loads every
 * set's script chunk; a missed load throws in `toDef`). Same checks as games.ts. 15 games per push
 * (ENGINE_GAMES / 4; nightly: 2,500), split over four tests. A failure logs the seed, PROPERTY_SEED
 * and both decks; reproduce with `extraDecksFor(seed)` (engine/test/support/decks.ts).
 */
import { describe, expect, it } from 'vitest';
import { deckIssues } from '../../src/deck.ts';
import { cards } from '../fixtures/index.ts';
import { extraDecksFor } from '../support/decks.ts';
import { newTally, runGames } from './games.ts';

const TOTAL = Math.ceil(Number(process.env.ENGINE_GAMES ?? 60) / 4);
const PARTS = 4;

describe('random legal games with random Extra Regulation decks', () => {
  for (let part = 1; part <= PARTS; part++) {
    it(`part ${part} of ${PARTS}: invariants, replay hash, listed and unlisted actions`, () => {
      const tally = newTally();
      runGames(20 + part, tally, { extra: true, runs: Math.ceil(TOTAL / PARTS) });
      console.info(`[extra games part ${part}]`, JSON.stringify(tally));
      expect(tally.games).toBe(Math.ceil(TOTAL / PARTS));
    }, 3_600_000);
  }

  it('draws its decks from the whole English pool, block 1 included', () => {
    const decks = Array.from({ length: 40 }, (_, i) => extraDecksFor(i)).flat();
    const ids = decks.flatMap((d) => [d.leader, ...d.main]);
    expect(ids.some((id) => cards()(id)?.legality.standard.status === 'rotated')).toBe(true);
    for (const d of decks)
      expect(deckIssues(d, cards(), 'extra').filter((i) => i.severity === 'error')).toEqual([]);
  });
});
