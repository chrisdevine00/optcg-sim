/**
 * OP05-064 Killer (Character, Purple, cost 1, 2000, Counter +1000, Kid Pirates).
 *
 * Card text: "[On Play] Look at 5 cards from the top of your deck; reveal up to 1 [Kid Pirates] type
 * card other than [Killer] and add it to your hand. Then, place the rest at the bottom of your deck
 * in any order."
 */
import { describe, expect, it } from 'vitest';
import {
  finishIfAsked,
  choiceCards,
  choose,
  chooseNone,
  deckIds,
  fillN,
  handIds,
  mine,
  playCard,
  SC,
  settleOrder,
} from './helpers-op05-ind-g3.ts';
import { PURPLE } from './kit.ts';

const ME = 'OP05-064';
const top5 = [SC.heat, SC.g1, ME, SC.wire, SC.c3];
const cast = (top: string[] = top5) =>
  mine({
    hand: [ME],
    deck: [...top, SC.kidKiller, ...fillN(PURPLE, 10)],
    costArea: { active: 1, rested: 0 },
  });

describe('OP05-064 Killer', () => {
  it('offers only [Kid Pirates] cards other than [Killer]: Heat and Wire, not Gordon, Killer or Marco', () => {
    const g = cast();
    playCard(g, ME);
    expect(choiceCards(g)).toEqual([SC.heat, SC.wire].sort());
  });

  it('happy path: the chosen card goes to hand, the other 4 go to the bottom', () => {
    const g = cast();
    playCard(g, ME);
    choose(g, [g.find('p1', 'deck', SC.heat)] as never);
    settleOrder(g);
    expect(handIds(g)).toEqual([SC.heat]);
    expect(g.zone('p1', 'deck')).toHaveLength(15);
    expect(deckIds(g)[0]).toBe(SC.kidKiller);
    expect(deckIds(g).slice(-4).sort()).toEqual([SC.g1, ME, SC.wire, SC.c3].sort());
  });

  it('"up to 1": choosing none sends all 5 to the bottom', () => {
    const g = cast();
    playCard(g, ME);
    chooseNone(g);
    settleOrder(g);
    expect(handIds(g)).toEqual([]);
    expect(deckIds(g)[0]).toBe(SC.kidKiller);
    expect(g.zone('p1', 'deck')).toHaveLength(16);
  });

  it('only 5 cards are looked at: a Kid Pirates card in 6th place is not offered', () => {
    const g = cast([SC.g1, SC.g1, SC.g1, SC.g1, SC.g1]);
    playCard(g, ME);
    expect(choiceCards(g)).toEqual([]);
    finishIfAsked(g);
    settleOrder(g);
    // the 6th card (Kid & Killer) stays on top after the rest go to the bottom
    expect(deckIds(g)[0]).toBe(SC.kidKiller);
  });

  it('a card named differently but with the type (Kid & Killer) is allowed; another Killer is not', () => {
    const g = cast([SC.kidKiller, ME, SC.g1, SC.g1, SC.g1]);
    playCard(g, ME);
    expect(choiceCards(g)).toEqual([SC.kidKiller]);
  });

  it('only 1 card is added even when two qualify', () => {
    const g = cast();
    playCard(g, ME);
    choose(g, [g.find('p1', 'deck', SC.wire)] as never);
    settleOrder(g);
    expect(handIds(g)).toEqual([SC.wire]);
  });

  it('with no qualifying card the 5 cards are put at the bottom anyway', () => {
    const g = cast([SC.g1, SC.g1, SC.c3, SC.c2, SC.g1]);
    playCard(g, ME);
    finishIfAsked(g);
    settleOrder(g);
    expect(handIds(g)).toEqual([]);
    expect(deckIds(g)[0]).toBe(SC.kidKiller);
  });

  it('with a short deck (3 cards) it looks at all 3', () => {
    const g = mine({
      hand: [ME],
      deck: [SC.g1, SC.heat, SC.g1],
      costArea: { active: 1, rested: 0 },
    });
    playCard(g, ME);
    expect(choiceCards(g)).toEqual([SC.heat]);
  });
});
