/**
 * ST08-009 Makino (Black Character, cost 2, 0 power, Counter +2000, {Windmill Village}).
 * "[On Play] If there is a Character with a cost of 0, draw 1 card."
 * A cost 0 Character does not exist as a printed card in the pool used here, so one is made by lowering cost
 * (ST06-008 Hina -4 cost, ST08-008 Higuma -2 cost) on a Character during the same turn.
 */
import { describe, expect, it } from 'vitest';
import { at, choose, deck, hand, playFromHand, pos, VN } from './helpers-st0109-ind-g5.ts';

const U = 'ST08-009';
const HINA = 'ST06-008';
const HIGUMA = 'ST08-008';
const DECK = [VN.c5, VN.c6, VN.c7];

describe('ST08-009 Makino', () => {
  it('no Character with cost 0: nothing is drawn', () => {
    const g = pos({ hand: [U], deck: DECK }, { characters: [VN.c1, VN.c2] });
    playFromHand(g, U);
    expect(hand(g)).toEqual([]);
    expect(deck(g)).toEqual(DECK);
  });

  it('an opponent Character lowered to cost 0 makes Makino draw 1', () => {
    const g = pos({ hand: [HINA, U], deck: DECK }, { characters: [VN.c4] });
    playFromHand(g, HINA);
    choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    expect(g.card(at(g, 'p2', 'characters', VN.c4)).cost).toBe(0);
    playFromHand(g, U);
    expect(hand(g)).toEqual([DECK[0]]);
    expect(deck(g)).toEqual(DECK.slice(1));
  });

  it('draws exactly 1 card, even with several cost 0 Characters', () => {
    const g = pos({ hand: [HINA, HIGUMA, U], deck: DECK }, { characters: [VN.c1, VN.c3] });
    playFromHand(g, HIGUMA);
    choose(g, [at(g, 'p2', 'characters', VN.c1)]);
    playFromHand(g, HINA);
    choose(g, [at(g, 'p2', 'characters', VN.c3)]);
    playFromHand(g, U);
    expect(hand(g)).toEqual([DECK[0]]);
  });

  it('cost 1 is not 0: a Character lowered only to 1 does not count', () => {
    const g = pos({ hand: [HIGUMA, U], deck: DECK }, { characters: [VN.c3] });
    playFromHand(g, HIGUMA);
    choose(g, [at(g, 'p2', 'characters', VN.c3)]);
    expect(g.card(at(g, 'p2', 'characters', VN.c3)).cost).toBe(1);
    playFromHand(g, U);
    expect(hand(g)).toEqual([]);
  });

  it('a cost 1 Character reduced by Higuma to 0 counts', () => {
    const g = pos({ hand: [HIGUMA, U], deck: DECK }, { characters: [VN.c1] });
    playFromHand(g, HIGUMA);
    choose(g, [at(g, 'p2', 'characters', VN.c1)]);
    playFromHand(g, U);
    expect(hand(g)).toEqual([DECK[0]]);
  });

  it('Makino herself (cost 2) and your own cost 1 Characters do not satisfy the condition', () => {
    const g = pos({ hand: [U], deck: DECK, characters: [VN.c1] }, {});
    playFromHand(g, U);
    expect(hand(g)).toEqual([]);
  });

  it('the condition is checked when the effect resolves: without the reduction there is no draw', () => {
    const g = pos({ hand: [HINA, U], deck: DECK }, { characters: [VN.c4] });
    playFromHand(g, U);
    expect(hand(g, 'p1')).toEqual([HINA]);
    expect(deck(g)).toEqual(DECK);
  });

  it('after the draw the hand holds the previous cards plus the drawn one', () => {
    const g = pos({ hand: [HINA, U, VN.c2], deck: DECK }, { characters: [VN.c4] });
    playFromHand(g, HINA);
    choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    playFromHand(g, U);
    expect(hand(g).sort()).toEqual([VN.c2, DECK[0]!].sort());
  });
});
