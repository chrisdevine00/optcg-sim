/**
 * OP04-066 Miss.Valentine(Mikita) (Purple Character, cost 2, 2000, Counter +1000, {Baroque Works}).
 * "[On Play] Look at 5 cards from the top of your deck; reveal up to 1 card with a type including
 * "Baroque Works" and add it to your hand. Then, place the rest at the bottom of your deck in any order."
 * "[Trigger] DON!! −1 (...): Play this card."
 * Official Q&A: another [Miss.Valentine(Mikita)] can be added.
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  act,
  charIds,
  choiceCards,
  choose,
  chooseNone,
  deckIds,
  fillN,
  finishIfAsked,
  handIds,
  LD,
  mine,
  offered,
  payDon,
  playCard,
  SC,
  settleOrder,
  theirs,
  toCounterStep,
  toDamage,
} from './helpers-op04-ind-g3.ts';

const ME = 'OP04-066';
const rest = fillN(SC.c1, 9);
function go(top5: string[], sixth: string = SC.c1) {
  const g = mine({ hand: [ME], deck: [...top5, sixth, ...rest] }, {}, LD.akpPurple);
  playCard(g, ME);
  return g;
}
const top = [SC.c3, SC.bw4, SC.bw5, SC.m1, SC.akp1];

describe('OP04-066 Miss.Valentine(Mikita)', () => {
  it('offers only cards whose type includes "Baroque Works"', () => {
    const g = go(top);
    expect(choiceCards(g)).toEqual([SC.bw4, SC.bw5].sort());
  });

  it('happy path: the chosen card goes to hand, the other 4 to the bottom', () => {
    const g = go(top);
    choose(g, [g.find('p1', 'deck', SC.bw5)]);
    settleOrder(g);
    expect(handIds(g)).toEqual([SC.bw5]);
    expect(deckIds(g)[0]).toBe(SC.c1);
    expect(deckIds(g).slice(-4).sort()).toEqual([SC.c3, SC.bw4, SC.m1, SC.akp1].sort());
  });

  it('Q&A: another [Miss.Valentine(Mikita)] can be added to hand', () => {
    const g = go([ME, SC.c3, SC.c2, SC.m1, SC.akp1]);
    expect(choiceCards(g)).toEqual([ME]);
    choose(g, [g.find('p1', 'deck', ME)]);
    settleOrder(g);
    expect(handIds(g)).toEqual([ME]);
  });

  it('"up to 1": only one card is added even with two matches', () => {
    const g = go(top);
    choose(g, [g.find('p1', 'deck', SC.bw4)]);
    settleOrder(g);
    expect(handIds(g)).toHaveLength(1);
  });

  it('"up to": none chosen sends all 5 to the bottom', () => {
    const g = go(top);
    chooseNone(g);
    settleOrder(g);
    expect(handIds(g)).toEqual([]);
    expect(deckIds(g).slice(-5).sort()).toEqual([...top].sort());
  });

  it('only the top 5 are looked at: a 6th card with the type is not offered', () => {
    const g = go([SC.c3, SC.c2, SC.m1, SC.akp1, SC.c4], SC.bw4);
    expect(choiceCards(g)).toEqual([]);
    finishIfAsked(g);
    settleOrder(g);
    expect(deckIds(g)[0]).toBe(SC.bw4);
    expect(handIds(g)).toEqual([]);
  });

  const trig = (deck = [SC.c1, ...rest]) => {
    const g = theirs(
      { life: [ME, SC.g1, SC.g1], deck, costArea: { active: 3, rested: 0 } },
      {},
      LD.akpPurple,
    );
    toCounterStep(g);
    toDamage(g);
    return g;
  };

  it('[Trigger] DON!! −1: she is played from Life', () => {
    const g = trig([...top, SC.c1, ...rest]);
    act(g, { type: 'trigger', activate: true });
    if (offered(g, 'p1')) accept(g);
    payDon(g, 1);
    chooseNone(g);
    settleOrder(g);
    expect(charIds(g)).toEqual([ME]);
  });

  it('[Trigger] not activated: she goes to hand', () => {
    const g = trig();
    act(g, { type: 'trigger', activate: false });
    expect(handIds(g)).toEqual([ME]);
    expect(charIds(g)).toEqual([]);
  });
});
