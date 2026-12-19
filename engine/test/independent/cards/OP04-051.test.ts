/**
 * OP04-051 Who's.Who (Blue Character, cost 1, 2000, Counter +1000, {Animal Kingdom Pirates}).
 * "[On Play] Look at 5 cards from the top of your deck; reveal up to 1 [Animal Kingdom Pirates] type
 * card other than [Who's.Who] and add it to your hand. Then, place the rest at the bottom of your deck
 * in any order."
 */
import { describe, expect, it } from 'vitest';
import {
  choiceCards,
  choose,
  chooseNone,
  deckIds,
  fillN,
  finishIfAsked,
  handIds,
  LD,
  mine,
  playCard,
  SC,
  settleOrder,
} from './helpers-op04-ind-g3.ts';

const ME = 'OP04-051';
const PR = 'OP04-055';
const rest = fillN(SC.c1, 9);

function go(top5: string[], sixth: string = SC.c1, leader: string = LD.akpBlue) {
  const g = mine({ hand: [ME], deck: [...top5, sixth, ...rest] }, {}, leader);
  playCard(g, ME);
  return g;
}
const top = [SC.c3, SC.akp1, SC.akp3, SC.m1, SC.c2];

describe("OP04-051 Who's.Who", () => {
  it('offers only [Animal Kingdom Pirates] type cards from the top 5', () => {
    const g = go(top);
    expect(choiceCards(g)).toEqual([SC.akp1, SC.akp3].sort());
  });

  it('happy path: the chosen card goes to hand, the other 4 to the bottom', () => {
    const g = go(top);
    choose(g, [g.find('p1', 'deck', SC.akp3)]);
    settleOrder(g);
    expect(handIds(g)).toEqual([SC.akp3]);
    expect(deckIds(g)[0]).toBe(SC.c1);
    expect(deckIds(g)).toHaveLength(14);
    expect(deckIds(g).slice(-4).sort()).toEqual([SC.c3, SC.akp1, SC.m1, SC.c2].sort());
  });

  it("another [Who's.Who] in the top 5 is not offered", () => {
    const g = go([ME, SC.akp1, SC.c3, SC.c2, SC.m1]);
    expect(choiceCards(g)).toEqual([SC.akp1]);
  });

  it('"up to 1": only one card can be added even with several matches', () => {
    const g = go(top);
    g.act({ type: 'pick', choice: g.find('p1', 'deck', SC.akp1) });
    settleOrder(g);
    expect(handIds(g)).toHaveLength(1);
    expect(deckIds(g).filter((c) => c === SC.akp3)).toHaveLength(1);
  });

  it('"up to": choosing none sends all 5 to the bottom', () => {
    const g = go(top);
    chooseNone(g);
    settleOrder(g);
    expect(handIds(g)).toEqual([]);
    expect(deckIds(g)[0]).toBe(SC.c1);
    expect(deckIds(g).slice(-5).sort()).toEqual([...top].sort());
  });

  it('only the top 5 are looked at: a 6th card of the type is not offered', () => {
    const g = go([SC.c3, SC.c2, SC.c1, SC.m1, SC.g1], SC.akp1);
    expect(choiceCards(g)).toEqual([]);
    finishIfAsked(g);
    settleOrder(g);
    expect(deckIds(g)[0]).toBe(SC.akp1);
    expect(handIds(g)).toEqual([]);
  });

  it('an Event with the [Animal Kingdom Pirates] type ([Plague Rounds]) counts as a type card', () => {
    const g = go([PR, SC.c3, SC.c2, SC.m1, SC.g1]);
    expect(choiceCards(g)).toEqual([PR]);
  });

  it('the Leader does not matter: no [Animal Kingdom Pirates] Leader is needed', () => {
    const g = go(top, SC.c1, LD.baroqueBlue);
    expect(choiceCards(g)).toEqual([SC.akp1, SC.akp3].sort());
  });
});
