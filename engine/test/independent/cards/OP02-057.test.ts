/**
 * OP02-057 Bartholomew Kuma (Blue Character, cost 3, 3000, Counter 1000, types Revolutionary Army /
 * Seven Warlords).
 *
 * Card text: "[On Play] Look at 2 cards from the top of your deck; reveal up to 1 [The Seven Warlords
 * of the Sea] type card and add it to your hand. Then, place the rest at the top or bottom of the deck
 * in any order."
 *
 * Rules: only the top 2 cards are looked at; the rest go together to the top or together to the
 * bottom (OP17 Q23 ruling); "up to 1" allows none.
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import {
  BLUE,
  choiceCards,
  choices,
  choose,
  chooseNone,
  count,
  kind,
  myTurn,
  RED,
  side,
  sortedIds,
  VAN,
} from './kit.ts';
import { orderAny, placeAt, SC, zoneIds } from './helpers-op02-ind-g3.ts';
import { decision } from '../helpers.ts';

const KUMA = 'OP02-057';

function game(top: string[]) {
  return myTurn(
    side(SC.crocLeader, BLUE, {
      hand: [KUMA],
      costArea: { active: 3, rested: 0 },
      deck: [...top, VAN.hajrudin, ...Array.from({ length: 10 }, () => BLUE)],
    }),
    side(SC.luffy, RED),
  );
}

describe('OP02-057 Bartholomew Kuma: [On Play] look at 2, add up to 1 {The Seven Warlords of the Sea}', () => {
  it('offers only {The Seven Warlords of the Sea} cards of the 2 looked at', () => {
    const g = game([SC.weevil, SC.mohji]);
    play(g, g.find('p1', 'hand', KUMA));
    expect(choiceCards(g)).toEqual([SC.weevil]);
  });

  it('adds the chosen card to the hand; the other one is placed at the bottom', () => {
    const g = game([SC.mohji, SC.weevil]);
    play(g, g.find('p1', 'hand', KUMA));
    choose(g, [g.find('p1', 'deck', SC.weevil)]);
    placeAt(g, 'bottom');
    orderAny(g);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([SC.weevil]);
    const deck = zoneIds(g, 'p1', 'deck');
    expect(deck[deck.length - 1]).toBe(SC.mohji);
    expect(deck[0]).toBe(VAN.hajrudin);
    expect(deck).toHaveLength(12);
  });

  it('the rest may instead be placed back on top', () => {
    const g = game([SC.weevil, SC.mohji]);
    play(g, g.find('p1', 'hand', KUMA));
    choose(g, [g.find('p1', 'deck', SC.weevil)]);
    placeAt(g, 'top');
    orderAny(g);
    expect(zoneIds(g, 'p1', 'deck')[0]).toBe(SC.mohji);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([SC.weevil]);
  });

  it('only 2 cards are looked at: a {Seven Warlords} card in 3rd place is not offered', () => {
    const g = game([SC.mohji, VAN.marco, SC.weevil]);
    play(g, g.find('p1', 'hand', KUMA));
    expect(choices(g)).toEqual([]);
  });

  it('"up to 1": at most one card is added even when both are {Seven Warlords}', () => {
    const g = game([SC.weevil, SC.moria]);
    play(g, g.find('p1', 'hand', KUMA));
    expect(decision(g)?.max).toBe(1);
    expect(choiceCards(g)).toEqual([SC.moria, SC.weevil].sort());
    choose(g, [g.find('p1', 'deck', SC.moria)]);
    placeAt(g, 'bottom');
    orderAny(g);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([SC.moria]);
    expect(zoneIds(g, 'p1', 'deck').slice(-1)).toEqual([SC.weevil]);
  });

  it('the cost of the card does not matter: a cost 6 {Seven Warlords} card is offered', () => {
    const g = game([SC.mihawk, SC.mohji]);
    play(g, g.find('p1', 'hand', KUMA));
    expect(choiceCards(g)).toEqual([SC.mihawk]);
  });

  it('"up to 1": adding nothing places both cards back', () => {
    const g = game([SC.weevil, SC.moria]);
    play(g, g.find('p1', 'hand', KUMA));
    chooseNone(g);
    placeAt(g, 'bottom');
    orderAny(g);
    expect(count(g, 'p1', 'hand')).toBe(0);
    expect(zoneIds(g, 'p1', 'deck').slice(-2).sort()).toEqual([SC.moria, SC.weevil].sort());
    expect(zoneIds(g, 'p1', 'deck')[0]).toBe(VAN.hajrudin);
  });

  it('with no {Seven Warlords} card among the 2, both are placed top or bottom and the hand is unchanged', () => {
    const g = game([SC.mohji, VAN.marco]);
    play(g, g.find('p1', 'hand', KUMA));
    if (kind(g) === 'choose' && choices(g).length === 0) chooseNone(g);
    placeAt(g, 'bottom');
    orderAny(g);
    expect(count(g, 'p1', 'hand')).toBe(0);
    expect(zoneIds(g, 'p1', 'deck')[0]).toBe(VAN.hajrudin);
    expect(zoneIds(g, 'p1', 'deck').slice(-2).sort()).toEqual([SC.mohji, VAN.marco].sort());
  });
});
