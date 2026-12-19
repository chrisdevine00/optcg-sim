/**
 * OP07-041 Gloriosa (Grandma Nyon) (Character, Blue, cost 1, 0 power, Counter +1000, type Amazon Lily).
 *
 * Card text (cards/data):
 *   "[On Play] Look at 5 cards from the top of your deck; reveal up to 1 [Amazon Lily] or [Kuja
 *    Pirates] type card other than [Gloriosa (Grandma Nyon)] and add it to your hand. Then, place
 *    the rest at the bottom of your deck in any order."
 *
 * Rules relied on: types are exact matches (CR 2-4-3); the name exclusion removes copies of this
 * card; "up to" may be none in a secret area (CR 8-4-4-2); the owner orders the rest (CR 3-1-7).
 */
import { describe, expect, it } from 'vitest';
import { fill } from '../helpers.ts';
import {
  choiceCards,
  choose,
  chooseNone,
  deckOf,
  game,
  kind,
  offeredCard,
  playCard,
  RED,
  SC,
  settleYes,
  sortedIds,
} from './helpers-op07-ind-g2.ts';

const ME = 'OP07-041';
const TOP5 = [SC.amazon, SC.kuja, ME, SC.c3p5, SC.c2p4];

function setup(top: string[] = TOP5) {
  return game({
    hand: [ME],
    costArea: { active: 1, rested: 0 },
    deck: [...top, ...fill(RED, 10)],
  });
}

describe('OP07-041 Gloriosa: [On Play] look at 5, add an [Amazon Lily] or [Kuja Pirates] card (not Gloriosa)', () => {
  it('happy path: add [Sweetpea] (Amazon Lily); the other four go to the bottom', () => {
    const g = setup();
    playCard(g, ME);
    choose(g, [offeredCard(g, SC.amazon)]);
    settleYes(g, 'p1');
    expect(sortedIds(g, 'p1', 'hand')).toEqual([SC.amazon]);
    const deck = deckOf(g);
    expect(deck).toHaveLength(14);
    expect(deck[0]).toBe(RED);
    expect(deck.slice(-4).sort()).toEqual([SC.kuja, ME, SC.c3p5, SC.c2p4].sort());
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ME]);
  });

  it('candidates: Amazon Lily and Kuja Pirates types; not another copy of Gloriosa (Grandma Nyon), not other types', () => {
    const g = setup();
    playCard(g, ME);
    expect(choiceCards(g)).toEqual([SC.amazon, SC.kuja].sort());
  });

  it('a [Kuja Pirates] type card can be added', () => {
    const g = setup();
    playCard(g, ME);
    choose(g, [offeredCard(g, SC.kuja)]);
    settleYes(g, 'p1');
    expect(sortedIds(g, 'p1', 'hand')).toEqual([SC.kuja]);
  });

  it('"up to 1": adding none sends all 5 to the bottom', () => {
    const g = setup();
    playCard(g, ME);
    chooseNone(g);
    settleYes(g, 'p1');
    expect(g.zone('p1', 'hand')).toHaveLength(0);
    const deck = deckOf(g);
    expect(deck[0]).toBe(RED);
    expect(deck.slice(-5).sort()).toEqual([...TOP5].sort());
  });

  it('only 1 card is added even though 2 qualify', () => {
    const g = setup();
    playCard(g, ME);
    choose(g, [offeredCard(g, SC.kuja)]);
    settleYes(g, 'p1');
    expect(g.zone('p1', 'hand')).toHaveLength(1);
  });

  it('a second copy of Gloriosa (Grandma Nyon) in the top 5 cannot be taken even though it is Amazon Lily', () => {
    const g = setup([ME, ME, SC.c3p5, SC.c2p4, SC.c1p3]);
    playCard(g, ME);
    if (kind(g) === 'choose') expect(choiceCards(g)).toEqual([]);
    if (kind(g) === 'choose') chooseNone(g);
    settleYes(g, 'p1');
    expect(g.zone('p1', 'hand')).toHaveLength(0);
  });

  it('no matching card: all 5 go to the bottom, in any order', () => {
    const top = [SC.c3p5, SC.c2p4, SC.c1p3, SC.c4p6, SC.c5p7];
    const g = setup(top);
    playCard(g, ME);
    if (kind(g) === 'choose') chooseNone(g);
    settleYes(g, 'p1');
    expect(deckOf(g).slice(-5).sort()).toEqual([...top].sort());
  });

  it('only the top 5 are looked at: a matching card sixth is not offered', () => {
    const g = game({
      hand: [ME],
      costArea: { active: 1, rested: 0 },
      deck: [SC.c3p5, SC.c2p4, SC.c1p3, SC.c4p6, SC.c5p7, SC.amazon, ...fill(RED, 9)],
    });
    playCard(g, ME);
    if (kind(g) === 'choose') chooseNone(g);
    settleYes(g, 'p1');
    expect(g.zone('p1', 'hand')).toHaveLength(0);
    expect(deckOf(g)[0]).toBe(SC.amazon);
  });
});
