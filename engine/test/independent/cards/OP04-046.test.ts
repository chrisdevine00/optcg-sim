/**
 * OP04-046 Queen (Blue Character, cost 4, 5000, Counter +1000, {Animal Kingdom Pirates}).
 * "[On Play] If your Leader has the [Animal Kingdom Pirates] type, look at 7 cards from the top of
 * your deck; reveal a total of up to 2 [Plague Rounds] or [Ice Oni] cards and add them to your hand.
 * Then, place the rest at the bottom of your deck in any order."
 * Official Q&A: can add 2 [Plague Rounds] or 2 [Ice Oni].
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
  kind,
  LD,
  mine,
  playCard,
  SC,
  settleOrder,
} from './helpers-op04-ind-g3.ts';

const ME = 'OP04-046';
const PR = 'OP04-055';
const IO = SC.iceOni;
const rest = fillN(SC.g1, 8);

function go(top7: string[], eighth: string = SC.m1, leader: string = LD.akpBlue) {
  const g = mine({ hand: [ME], deck: [...top7, eighth, ...rest] }, {}, leader);
  playCard(g, ME);
  return g;
}
const top = [PR, IO, SC.c3, SC.c2, SC.c1, SC.g1, SC.m1];

describe('OP04-046 Queen', () => {
  it('Leader has the AKP type: only [Plague Rounds] and [Ice Oni] cards are offered', () => {
    const g = go(top);
    expect(choiceCards(g)).toEqual([IO, PR].sort());
  });

  it('happy path: one of each is added to hand, the other 5 go to the bottom', () => {
    const g = go(top);
    choose(g, [g.find('p1', 'deck', PR), g.find('p1', 'deck', IO)]);
    settleOrder(g);
    expect(handIds(g)).toEqual([IO, PR].sort());
    expect(deckIds(g)).toHaveLength(14);
    expect(deckIds(g)[0]).toBe(SC.m1);
    expect(deckIds(g).slice(-5).sort()).toEqual([SC.c3, SC.c2, SC.c1, SC.g1, SC.m1].sort());
  });

  it('Q&A: two [Plague Rounds] can be added', () => {
    const g = go([PR, PR, SC.c3, SC.c2, SC.c1, SC.g1, SC.m1]);
    const prs = g
      .zone('p1', 'deck')
      .filter((c) => c.card === PR)
      .map((c) => c.instance);
    choose(g, prs);
    settleOrder(g);
    expect(handIds(g)).toEqual([PR, PR]);
  });

  it('Q&A: two [Ice Oni] can be added', () => {
    const g = go([IO, IO, SC.c3, SC.c2, SC.c1, SC.g1, SC.m1]);
    const ios = g
      .zone('p1', 'deck')
      .filter((c) => c.card === IO)
      .map((c) => c.instance);
    choose(g, ios);
    settleOrder(g);
    expect(handIds(g)).toEqual([IO, IO]);
  });

  it('"a total of up to 2": a third matching card is not offered after two picks', () => {
    const g = go([PR, IO, PR, SC.c2, SC.c1, SC.g1, SC.m1]);
    const [a, b] = g
      .zone('p1', 'deck')
      .filter((c) => c.card === PR || c.card === IO)
      .map((c) => c.instance);
    choose(g, [a!, b!]);
    // at the maximum the effect moves on; the third card must not be addable
    settleOrder(g);
    expect(handIds(g)).toHaveLength(2);
    expect(deckIds(g).filter((c) => c === PR || c === IO)).toHaveLength(1);
  });

  it('only the top 7 are looked at: an 8th card [Plague Rounds] is neither offered nor taken', () => {
    const g = go([SC.c4, SC.c3, SC.c2, SC.c1, SC.g1, SC.m1, SC.c5], PR);
    // nothing in the top 7 matches
    expect(choiceCards(g)).toEqual([]);
    finishIfAsked(g);
    settleOrder(g);
    expect(handIds(g)).toEqual([]);
    expect(deckIds(g)[0]).toBe(PR);
  });

  it('"up to": taking none puts all 7 on the bottom', () => {
    const g = go(top);
    chooseNone(g);
    settleOrder(g);
    expect(handIds(g)).toEqual([]);
    expect(deckIds(g)[0]).toBe(SC.m1);
    expect(deckIds(g)).toHaveLength(16);
    expect(deckIds(g).slice(-7).sort()).toEqual([...top].sort());
  });

  it('only one matching card among the 7: it may be taken alone', () => {
    const g = go([SC.c3, PR, SC.c2, SC.c1, SC.g1, SC.m1, SC.c4]);
    choose(g, [g.find('p1', 'deck', PR)]);
    settleOrder(g);
    expect(handIds(g)).toEqual([PR]);
    expect(deckIds(g)).toHaveLength(15);
  });

  it('Leader without the AKP type ({Baroque Works}): no look, no draw, deck untouched', () => {
    const g = go(top, SC.m1, LD.baroqueBlue);
    expect(kind(g)).toBe('main');
    expect(handIds(g)).toEqual([]);
    expect(deckIds(g)[0]).toBe(PR);
    expect(deckIds(g)).toHaveLength(16);
  });
});
