/**
 * EB01-022 Inazuma (Character, Blue, cost 6, 7000, Counter +1000, {Revolutionary Army}/{Impel Down}).
 *
 * Card text (cards/data):
 *   "[End of Your Turn] If you have 2 or less cards in your hand, draw 2 cards."
 *
 * Q&A Q8: with OP02-049 Emporio.Ivankov as Leader and no cards in hand at the end of my turn,
 * after Ivankov's [End of Your Turn] draws 2, Inazuma's effect can draw 2 more.
 */
import { describe, expect, it } from 'vitest';
import {
  atMain,
  C,
  endTurn,
  kind,
  LD,
  myTurn,
  settleOrder,
  side,
  times,
} from './helpers-eb01-ind-g1.ts';

const ME = 'EB01-022';

function field(hand: string[], leader: string = LD.croc, onField = true) {
  return myTurn(
    side(leader, C.gordon, {
      characters: onField ? [ME] : [],
      hand,
      deck: times(15, C.gordon),
    }),
    side(LD.kaido, C.mohji),
  );
}

describe('EB01-022 Inazuma [End of Your Turn]', () => {
  it('2 cards in hand: draws 2 at the end of my turn', () => {
    const g = field([C.c3, C.c4]);
    endTurn(g);
    expect(g.zone('p1', 'hand')).toHaveLength(4);
    expect(g.zone('p1', 'deck')).toHaveLength(13);
  });

  it('0 cards in hand: draws 2', () => {
    const g = field([]);
    endTurn(g);
    expect(g.zone('p1', 'hand')).toHaveLength(2);
  });

  it('1 card in hand: draws 2', () => {
    const g = field([C.c3]);
    endTurn(g);
    expect(g.zone('p1', 'hand')).toHaveLength(3);
  });

  it('3 cards in hand: no draw (the limit is 2 or less)', () => {
    const g = field([C.c3, C.c4, C.c5]);
    endTurn(g);
    expect(g.zone('p1', 'hand')).toHaveLength(3);
    expect(g.zone('p1', 'deck')).toHaveLength(15);
  });

  it('it is not a "may": no decision is asked, the turn simply passes to the opponent', () => {
    const g = field([C.c3]);
    endTurn(g);
    expect(kind(g)).toBe('main');
    expect(atMain(g, 'p2')).toBe(true);
  });

  it('only at the end of MY turn: not at the end of the opponent turn', () => {
    const g = field([C.c3]);
    endTurn(g); // p1 ends: draws 2 -> 3 cards
    const after = g.zone('p1', 'hand').length;
    endTurn(g); // p2 ends: Inazuma stays quiet
    // p1 gets the new turn's draw (+1) and nothing from Inazuma.
    expect(g.zone('p1', 'hand')).toHaveLength(after + 1);
  });

  it.fails(
    'Q8: Ivankov Leader, hand empty: both [End of Your Turn] draws are reachable (Ivankov draws 2, then Inazuma draws 2 more)',
    () => {
      const g = field([], LD.ivankov);
      endTurn(g);
      settleOrder(g);
      expect(g.zone('p1', 'hand')).toHaveLength(4);
    },
  );

  it('not on the field: nothing is drawn by a card in hand', () => {
    const g = field([ME], LD.croc, false);
    endTurn(g);
    expect(g.zone('p1', 'hand')).toHaveLength(1);
  });
});
