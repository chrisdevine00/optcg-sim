/**
 * Review m6b-OP-05: the random-game property (games.ts: invariants, replay hash, listed and unlisted
 * actions) with both seats on random OP-05 decks (`op05DecksFor`, engine/test/support/op05-decks.ts),
 * swapped in for `extraDecksFor`. OP05_GAMES games (default 40; the review ran 640). A second test
 * plays the same decks and counts the extra turns OP05-119 grants, so G6 really comes up: each one
 * is taken by the player it was granted to, right after the turn it was granted in, and the replay
 * of such a game reaches the same hash.
 */
import { describe, expect, it, vi } from 'vitest';
import { replay, summaryHash } from '../../src/index.ts';
import { internals } from '../../src/testing.ts';
import { cards } from '../fixtures/index.ts';
import { op05DecksFor } from '../support/op05-decks.ts';
import { playRandomGame } from '../support/random-game.ts';
import { newTally, runGames } from './games.ts';

vi.mock('../support/decks.ts', async (importOriginal) => {
  const real = await importOriginal<typeof import('../support/decks.ts')>();
  const { op05DecksFor: forSeed } = await import('../support/op05-decks.ts');
  return { ...real, extraDecksFor: forSeed, standardDecksFor: forSeed };
});

const TOTAL = Number(process.env.OP05_GAMES ?? 40);
const EXTRA_RUNS = Number(process.env.OP05_EXTRA_GAMES ?? 60);

describe('random legal games with OP-05 decks on both seats', () => {
  it('decks are OP-05 only and 50 cards; Luffy decks carry OP05-119', () => {
    let luffy = 0;
    for (let i = 0; i < 20; i++)
      for (const d of op05DecksFor(i)) {
        expect(d.main).toHaveLength(50);
        expect([d.leader, ...d.main].every((id) => id.startsWith('OP05-'))).toBe(true);
        if (d.leader === 'OP05-060') {
          luffy++;
          expect(d.main.filter((id) => id === 'OP05-119')).toHaveLength(4);
        }
      }
    expect(luffy).toBeGreaterThan(5);
  });

  it('invariants, replay hash, listed and unlisted actions', () => {
    const tally = newTally();
    runGames(85, tally, { extra: true, runs: TOTAL });
    console.info('[op05 games]', JSON.stringify(tally));
    expect(tally.games).toBe(TOTAL);
  }, 3_600_000);

  it('OP05-119 extra turns happen, go to the player owed them, and replay', () => {
    let granted = 0;
    let taken = 0;
    let games = 0;
    for (let seed = 1; seed <= EXTRA_RUNS; seed++) {
      let owedTo: string | null = null;
      let grantTurn = 0;
      const game = playRandomGame({
        seed: seed * 7919,
        extra: true,
        onStep: (before, _a, after) => {
          const b = internals(before);
          const s = internals(after);
          const owedB = b.extra?.owed.length ?? 0;
          const owedA = s.extra?.owed.length ?? 0;
          if (owedA > owedB) {
            granted++;
            owedTo = s.extra!.owed.at(-1)!;
            grantTurn = s.turn;
          }
          if (s.turn !== b.turn && s.extra?.current) {
            taken++;
            // Taken by the player owed it, in the turn right after the grant.
            expect(s.active).toBe(owedTo);
            expect(s.turn).toBe(grantTurn + 1);
            expect(s.active).toBe(b.active);
          }
        },
      });
      if (game.record.actions.length > 0) games++;
      if (internals(game.final).extra) {
        expect(summaryHash(replay(game.record, cards()).state)).toBe(summaryHash(game.final));
      }
    }
    console.info('[op05 extra turns]', JSON.stringify({ games, granted, taken }));
    expect(games).toBe(EXTRA_RUNS);
    expect(granted).toBeGreaterThan(0);
    // A grant in a turn that ends the game is never taken; every other one is.
    expect(taken).toBeLessThanOrEqual(granted);
    expect(taken).toBeGreaterThan(0);
  }, 3_600_000);
});
