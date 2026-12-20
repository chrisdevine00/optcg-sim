/**
 * P-002 I Smell Adventure!!! (Red Event, cost 1, {Straw Hat Crew}).
 * "[Main] Return all cards in your hand to your deck and shuffle your deck. Then, draw cards equal to the
 *  number you returned to your deck."  "[Trigger] Activate this card's [Main] effect."
 * Official Q&A: with no other cards in hand, 0 are returned and 0 are drawn.
 */
import { queries } from '@optcg/engine';
import { describe, expect, it } from 'vitest';
import {
  act,
  attack,
  deck,
  finish,
  hand,
  LD,
  mine,
  passBlock,
  play,
  theirs,
  trash,
  V,
} from './helpers-st0109-ind-g6.ts';

const E = 'P-002';

function cast(handCards: string[], deckCards: string[]) {
  const g = mine(
    { leader: LD.luffy, hand: [E, ...handCards], deck: deckCards },
    { leader: LD.luffy },
  );
  play(g, g.find('p1', 'hand', E));
  return g;
}

describe('P-002 I Smell Adventure!!!', () => {
  it('with an empty deck the same cards come back: all returned, shuffled, and redrawn', () => {
    const g = cast([V.c1, V.c2, V.c3], []);
    expect([...hand(g, 'p1')].sort()).toEqual([V.c1, V.c2, V.c3].sort());
    expect(deck(g, 'p1')).toHaveLength(0);
  });

  it('draws exactly as many cards as it returned and the deck size is unchanged', () => {
    const g = cast([V.c1, V.c2, V.c3], Array(5).fill(V.gordon));
    expect(hand(g, 'p1')).toHaveLength(3);
    expect(deck(g, 'p1')).toHaveLength(5);
  });

  it('the Event itself is not returned: it goes to the trash', () => {
    const g = cast([V.c1], Array(5).fill(V.gordon));
    expect(trash(g, 'p1')).toEqual([E]);
    expect(deck(g, 'p1')).not.toContain(E);
    expect(hand(g, 'p1')).not.toContain(E);
  });

  it('Q&A: with no other card in hand nothing is returned and nothing is drawn', () => {
    const g = cast([], Array(5).fill(V.gordon));
    expect(hand(g, 'p1')).toEqual([]);
    expect(deck(g, 'p1')).toHaveLength(5);
  });

  it('a single card in hand is returned and one card is drawn', () => {
    const g = cast([V.c5], Array(4).fill(V.gordon));
    expect(hand(g, 'p1')).toHaveLength(1);
    expect(deck(g, 'p1')).toHaveLength(4);
  });

  it('it costs 1 DON!!', () => {
    const g = cast([V.c1], Array(4).fill(V.gordon));
    expect(queries.don(g.state, 'p1').rested).toBe(1);
  });

  it('the opponent hand and deck are not touched', () => {
    const g = mine(
      { leader: LD.luffy, hand: [E, V.c1], deck: Array(4).fill(V.gordon) },
      { leader: LD.luffy, hand: [V.c2, V.c3], deck: Array(4).fill(V.gordon) },
    );
    play(g, g.find('p1', 'hand', E));
    expect(hand(g, 'p2')).toEqual([V.c2, V.c3]);
    expect(deck(g, 'p2')).toHaveLength(4);
  });

  it('[Trigger] activates the [Main] effect: the hand is returned and redrawn', () => {
    const g = theirs(
      { leader: LD.luffy, life: [E, V.c1], hand: [V.c2, V.c3], deck: Array(4).fill(V.gordon) },
      { leader: LD.luffy, characters: [V.c4] },
    );
    attack(g, g.find('p2', 'characters', V.c4), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    finish(g);
    expect(hand(g, 'p1')).toHaveLength(2);
    expect(deck(g, 'p1')).toHaveLength(4);
    expect(trash(g, 'p1')).toEqual([E]);
  });
});
