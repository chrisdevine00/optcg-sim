/**
 * OP06-050 Tashigi (Character, Blue, cost 1, 2000, Counter +1000, type Navy).
 *
 * Card text: "[On Play] Look at 5 cards from the top of your deck; reveal up to 1 "Navy" type card
 * other than [Tashigi] and add it to your hand. Then, place the rest at the bottom of your deck in
 * any order."
 *
 * Rules: only the top 5 are looked at (CR 11-3-2); "up to 1" (CR 8-4-4-1, may choose none);
 * the type is a "Navy" match and the name [Tashigi] is excluded; the rest go to the bottom in an
 * order the owner chooses.
 * Scenery: ST06-003 / ST06-009 / ST06-013 Navy Characters, OP06-053 Saul (Giant / Navy),
 * OP01-023 Marco (not Navy).
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import { canFinish, choiceCards, choose, chooseNone } from './kit.ts';
import { deckOf, handOf, myTurn, orderCards, SC, side } from './helpers-op06-ind-g2.ts';
import type { PlayerSpec } from '@optcg/engine';

const TASHIGI = 'OP06-050';
const SAUL = 'OP06-053';

// Top first. Positions 1-5 are looked at; the 6th (Navy 2) and the rest are not.
const DECK = [SC.navy1, TASHIGI, SC.c3, SC.navy3, SC.c1, SC.navy2, SC.c4, SC.c5];

function game(deck: string[] = DECK, p1: Partial<PlayerSpec> = {}) {
  const g = myTurn(
    side(SC.luffy, SC.sunny, { hand: [TASHIGI], deck, costArea: { active: 1, rested: 0 }, ...p1 }),
    side(SC.croc, SC.c1),
  );
  play(g, g.find('p1', 'hand', TASHIGI));
  return g;
}

describe('OP06-050 Tashigi: [On Play] look at 5, add up to 1 Navy card other than [Tashigi] to hand, rest to the bottom', () => {
  it('only Navy cards other than [Tashigi] in the top 5 are offered', () => {
    const g = game();
    expect(choiceCards(g)).toEqual([SC.navy1, SC.navy3].sort());
    chooseNone(g);
    orderCards(g, []);
  });

  it('happy path: the chosen Navy card goes to hand', () => {
    const g = game();
    choose(g, [g.find('p1', 'deck', SC.navy3)]);
    orderCards(g, []);
    expect(handOf(g)).toEqual([SC.navy3]);
  });

  it('the rest of the 5 go to the bottom of the deck, after the cards that were not looked at', () => {
    const g = game();
    choose(g, [g.find('p1', 'deck', SC.navy3)]);
    orderCards(g, [SC.navy1, TASHIGI, SC.c3, SC.c1]);
    expect(deckOf(g)).toEqual([SC.navy2, SC.c4, SC.c5, SC.navy1, TASHIGI, SC.c3, SC.c1]);
  });

  it('any order: the owner chooses the order of the placed cards', () => {
    const g = game();
    choose(g, [g.find('p1', 'deck', SC.navy3)]);
    orderCards(g, [SC.c1, SC.c3, TASHIGI, SC.navy1]);
    expect(deckOf(g).slice(-4)).toEqual([SC.c1, SC.c3, TASHIGI, SC.navy1]);
  });

  it('the Navy card in the 6th position is not offered (only 5 are looked at)', () => {
    const g = game();
    expect(choiceCards(g)).not.toContain(SC.navy2);
    chooseNone(g);
    orderCards(g, []);
  });

  it('[Tashigi] itself is excluded even though it is a Navy card', () => {
    const g = game([SC.c3, TASHIGI, SC.c1, SC.c2, SC.c4, SC.navy1]);
    expect(choiceCards(g)).toEqual([]);
    orderCards(g, []);
    expect(handOf(g)).toEqual([]);
  });

  it('a card with Navy among several types is eligible', () => {
    const g = game([SAUL, SC.c3, SC.c1, SC.c2, SC.c4, SC.navy1]);
    expect(choiceCards(g)).toEqual([SAUL]);
    choose(g, [g.find('p1', 'deck', SAUL)]);
    orderCards(g, []);
    expect(handOf(g)).toEqual([SAUL]);
  });

  it('"up to 1": choosing none adds nothing and all 5 go to the bottom', () => {
    const g = game();
    chooseNone(g);
    orderCards(g, []);
    expect(handOf(g)).toEqual([]);
    expect(deckOf(g)).toHaveLength(DECK.length);
    expect(deckOf(g).slice(0, 3)).toEqual([SC.navy2, SC.c4, SC.c5]);
  });

  it('only 1 Navy card is added even when two are eligible', () => {
    const g = game();
    choose(g, [g.find('p1', 'deck', SC.navy1)]);
    orderCards(g, []);
    expect(handOf(g)).toHaveLength(1);
    expect(deckOf(g)).toHaveLength(DECK.length - 1);
  });

  it('with no Navy card in the top 5 nothing is added and the cards go to the bottom', () => {
    const g = game([SC.c3, SC.c1, SC.c2, SC.c4, SC.c5, SC.c6]);
    expect(choiceCards(g)).toEqual([]);
    if (canFinish(g)) chooseNone(g);
    orderCards(g, []);
    expect(handOf(g)).toEqual([]);
    expect(deckOf(g)).toHaveLength(6);
    expect(deckOf(g)[0]).toBe(SC.c6);
  });
});
