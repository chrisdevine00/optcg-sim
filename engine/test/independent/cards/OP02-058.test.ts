/**
 * OP02-058 Buggy (Blue Character, cost 1, 2000, Counter 1000, types Buggy Pirates / Impel Down).
 *
 * Card text: "[On Play] Look at 5 cards from the top of your deck; reveal up to 1 blue [Impel Down] type
 * card other than [Buggy] and add it to your hand. Then, place the rest at the bottom of your deck in
 * any order."
 *
 * Rules: "other than [Buggy]" excludes every card named Buggy, not only this card. The rest go to the
 * bottom (no top option), in an order the player picks.
 */
import { describe, expect, it } from 'vitest';
import { decision, play } from '../helpers.ts';
import {
  BLUE,
  choiceCards,
  choose,
  chooseNone,
  count,
  kind,
  myTurn,
  outcomes,
  RED,
  side,
  sortedIds,
  VAN,
} from './kit.ts';
import { orderAny, SC, zoneIds } from './helpers-op02-ind-g3.ts';

const B = SC.buggy;
const OTHER_BUGGY = 'OP16-048';

function game(top: string[]) {
  return myTurn(
    side(SC.crocLeader, BLUE, {
      hand: [B],
      costArea: { active: 1, rested: 0 },
      deck: [...top, SC.crocodile5, ...Array.from({ length: 10 }, () => BLUE)],
    }),
    side(SC.luffy, RED),
  );
}

const TOP5 = [SC.bentham5, SC.mr1, SC.blugori, SC.mohji, VAN.marco];

describe('OP02-058 Buggy: [On Play] look at 5, add up to 1 blue {Impel Down} card other than [Buggy]', () => {
  it('offers only blue {Impel Down} cards: not purple Blugori, not blue non-{Impel Down} Mohji', () => {
    const g = game(TOP5);
    play(g, g.find('p1', 'hand', B));
    expect(choiceCards(g)).toEqual([SC.bentham5, SC.mr1].sort());
  });

  it('adds the chosen card to the hand and places the other 4 at the bottom of the deck', () => {
    const g = game(TOP5);
    play(g, g.find('p1', 'hand', B));
    choose(g, [g.find('p1', 'deck', SC.mr1)]);
    orderAny(g);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([SC.mr1]);
    const deck = zoneIds(g, 'p1', 'deck');
    expect(deck).toHaveLength(15);
    expect(deck.slice(-4).sort()).toEqual([SC.bentham5, SC.blugori, SC.mohji, VAN.marco].sort());
    expect(deck[0]).toBe(SC.crocodile5);
  });

  it('only 5 cards are looked at: a blue {Impel Down} card in 6th place is not offered and stays on top', () => {
    const g = game([SC.mohji, SC.blugori, VAN.sai, VAN.marco, VAN.thatch]);
    play(g, g.find('p1', 'hand', B));
    if (kind(g) === 'choose') chooseNone(g);
    orderAny(g);
    expect(zoneIds(g, 'p1', 'deck')[0]).toBe(SC.crocodile5);
    expect(count(g, 'p1', 'hand')).toBe(0);
  });

  it('"other than [Buggy]": a [Buggy] among the 5 is not offered', () => {
    const g = game([B, SC.bentham5, VAN.sai, VAN.marco, VAN.thatch]);
    play(g, g.find('p1', 'hand', B));
    expect(choiceCards(g)).toEqual([SC.bentham5]);
  });

  it('"other than [Buggy]" is a name: a different blue {Impel Down} Buggy card is not offered either', () => {
    const g = game([OTHER_BUGGY, SC.bentham5, VAN.sai, VAN.marco, VAN.thatch]);
    play(g, g.find('p1', 'hand', B));
    expect(choiceCards(g)).toEqual([SC.bentham5]);
  });

  it('"up to 1": at most one card is added', () => {
    const g = game(TOP5);
    play(g, g.find('p1', 'hand', B));
    expect(decision(g)?.max).toBe(1);
    choose(g, [g.find('p1', 'deck', SC.bentham5)]);
    orderAny(g);
    expect(count(g, 'p1', 'hand')).toBe(1);
  });

  it('"up to 1": adding nothing puts all 5 cards at the bottom', () => {
    const g = game(TOP5);
    play(g, g.find('p1', 'hand', B));
    chooseNone(g);
    orderAny(g);
    expect(count(g, 'p1', 'hand')).toBe(0);
    const deck = zoneIds(g, 'p1', 'deck');
    expect(deck[0]).toBe(SC.crocodile5);
    expect(deck.slice(-5).sort()).toEqual([...TOP5].sort());
  });

  it('the rest go to the bottom only (never the top), and "in any order": 24 orders of 4 cards are reachable', () => {
    const g = game(TOP5);
    play(g, g.find('p1', 'hand', B));
    choose(g, [g.find('p1', 'deck', SC.mr1)]);
    const out = outcomes(g, 'p1', (x) => zoneIds(x, 'p1', 'deck').slice(-4).join('>'));
    expect(out.size).toBe(24);
    for (const o of out)
      expect(o.split('>').sort()).toEqual([SC.bentham5, SC.blugori, SC.mohji, VAN.marco].sort());
  });
});
