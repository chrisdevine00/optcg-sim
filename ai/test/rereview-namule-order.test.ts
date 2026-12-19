/**
 * Re-review of the m6b-OP-08 fix round (R3): OP08-050 Namule's "top or bottom, in any order" now
 * asks the owner for the order. Each AI tier, as the owner, picks the 2 cards, the end and the
 * order with no fallback and no error.
 */
import { describe, expect, it } from 'vitest';
import { queries, reduce, legalActions, type GameState } from '@optcg/engine';
import { listOf, play, session, start, type Tier } from './support/scenario.ts';

const NAMULE = 'OP08-050';
const KAIDO = 'OP17-058';

function position(): GameState {
  return start({
    seed: 7,
    turn: 5,
    activePlayer: 'p1',
    firstPlayer: 'p1',
    p1: {
      leader: KAIDO,
      hand: [NAMULE, ...listOf(KAIDO).slice(0, 4)],
      costArea: { active: 3, rested: 0 },
      decklist: listOf(KAIDO),
    },
    p2: { leader: KAIDO, decklist: listOf(KAIDO) },
  });
}

describe('the AI answers the Namule order decision', () => {
  for (const tier of ['rookie', 'pirate', 'warlord'] as Tier[]) {
    it(tier, () => {
      const s0 = position();
      const playNamule = legalActions(s0).find(
        (a) => a.type === 'playCard' && queries.card(s0, a.card).card === NAMULE,
      )!;
      const s1 = reduce(s0, playNamule).state;
      const fallbacks: unknown[] = [];
      const ai = session('p1', s1, tier, true, { onFallback: (e: unknown) => fallbacks.push(e) });
      // Namule is on the field and its 2 cards are drawn: 6 in hand, 2 go to the deck.
      expect(queries.zone(s1, 'p1', 'hand')).toHaveLength(6);
      const { steps, state } = play(s1, 'p1', {
        ai,
        stop: (s) => {
          const d = queries.decision(s);
          return d === null || d.kind === 'main';
        },
      });
      expect(fallbacks).toEqual([]);
      expect(steps.some((x) => x.player === 'p1' && x.action.type === 'order')).toBe(true);
      expect(queries.zone(state, 'p1', 'hand')).toHaveLength(4);
    });
  }
});
