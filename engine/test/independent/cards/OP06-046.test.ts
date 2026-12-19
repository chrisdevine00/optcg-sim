/**
 * OP06-046 Sakazuki (Character, Blue, cost 5, 6000, no Counter, type Navy).
 *
 * Card text: "[On Play] Place up to 1 Character with a cost of 2 or less at the bottom of the
 * owner's deck."
 *
 * Rules: "Character" without an owner restriction means either player's Characters, so own
 * Characters qualify too; "up to 1" (CR 8-4-4-1); the card goes to its owner's deck, not the
 * player who played Sakazuki; cost 2 or less is inclusive.
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import { choiceCards, choose, chooseNone, kind } from './kit.ts';
import { charsOf, deckOf, myTurn, SC, side } from './helpers-op06-ind-g2.ts';
import type { PlayerSpec } from '@optcg/engine';

const SAKA = 'OP06-046';

function game(p1: Partial<PlayerSpec> = {}, p2: Partial<PlayerSpec> = {}) {
  const g = myTurn(
    side(SC.luffy, SC.sunny, {
      hand: [SAKA],
      costArea: { active: 5, rested: 0 },
      characters: [SC.c1, SC.c3],
      ...p1,
    }),
    side(SC.croc, SC.c1, {
      characters: [SC.c2, SC.c3, { card: SC.navy1, rested: true }],
      deck: [SC.c5, SC.c6, SC.c7],
      ...p2,
    }),
  );
  play(g, g.find('p1', 'hand', SAKA));
  return g;
}

describe("OP06-046 Sakazuki: [On Play] place up to 1 Character with cost 2 or less at the bottom of its owner's deck", () => {
  it("happy path: an opposing cost-2 Character goes to the bottom of the opponent's deck", () => {
    const g = game();
    choose(g, [g.find('p2', 'characters', SC.c2)]);
    expect(charsOf(g, 'p2')).toEqual([SC.c3, SC.navy1].sort());
    expect(deckOf(g, 'p2')).toEqual([SC.c5, SC.c6, SC.c7, SC.c2]);
  });

  it('own Characters with cost 2 or less are also offered (no owner restriction)', () => {
    const g = game();
    expect(choiceCards(g)).toContain(SC.c1);
    chooseNone(g);
  });

  it("an own Character goes to the bottom of its owner's (my) deck", () => {
    const g = game();
    const mine = deckOf(g, 'p1').length;
    choose(g, [g.find('p1', 'characters', SC.c1)]);
    expect(charsOf(g, 'p1')).toEqual([SAKA, SC.c3].sort());
    expect(deckOf(g, 'p1')).toHaveLength(mine + 1);
    expect(deckOf(g, 'p1')[mine]).toBe(SC.c1);
    expect(deckOf(g, 'p2')).toHaveLength(3);
  });

  it('only cost 2 or less: the cost-3 Characters (mine and theirs) are not offered', () => {
    const g = game();
    expect(choiceCards(g)).toEqual([SC.c1, SC.c2, SC.navy1].sort());
    chooseNone(g);
  });

  it('a rested Character qualifies', () => {
    const g = game();
    choose(g, [g.find('p2', 'characters', SC.navy1)]);
    expect(deckOf(g, 'p2')[3]).toBe(SC.navy1);
  });

  it('"up to 1": choosing none places nothing', () => {
    const g = game();
    chooseNone(g);
    expect(charsOf(g, 'p2')).toHaveLength(3);
    expect(deckOf(g, 'p2')).toHaveLength(3);
  });

  it('only 1 Character is placed even when several qualify', () => {
    const g = game();
    choose(g, [g.find('p2', 'characters', SC.c2)]);
    expect(kind(g)).toBe('main');
    expect(charsOf(g, 'p2')).toHaveLength(2);
    expect(charsOf(g, 'p1')).toHaveLength(3);
  });

  it('Sakazuki (cost 5) stays on the field and is not a candidate', () => {
    const g = game();
    expect(choiceCards(g)).not.toContain(SAKA);
    chooseNone(g);
    expect(charsOf(g, 'p1')).toContain(SAKA);
  });

  it('with no Character of cost 2 or less on either side nothing happens', () => {
    const g = game({ characters: [SC.c3] }, { characters: [SC.c4] });
    expect(kind(g)).toBe('main');
    expect(charsOf(g, 'p2')).toEqual([SC.c4]);
  });
});
