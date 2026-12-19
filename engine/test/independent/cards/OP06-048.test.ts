/**
 * OP06-048 Zeff (Character, Blue, cost 3, 3000, Counter +1000, type East Blue).
 *
 * Card text: "[Your Turn] When your opponent activates [Blocker] or an Event, if your Leader has the
 * [East Blue] type, you may trash 4 cards from the top of your deck."
 *
 * Rules: [Your Turn] = the owner's turn; "you may" is optional; "[East Blue]" is an exact type
 * match on the Leader; there is no once-per-turn limit. Official Q&A (OP06-048): when the
 * opponent's [Blocker] is activated, Zeff's effect may be used (the choice is made after the block).
 * Scenery: OP03-040 Nami (Blue Leader, East Blue), ST03-001 Crocodile (not East Blue),
 * OP11-097 (Event, cost 1, [Counter] +1000), OP01-039 Killer (Blocker), OP01-055 (Event, cost 1, [Main]).
 */
import { describe, expect, it } from 'vitest';
import { act, attack, passBlock, play } from '../helpers.ts';
import { accept, chooseIfAsked, decline, kind, offered, useCounter } from './kit.ts';
import { deckOf, myTurn, SC, side, theirTurn, trashOf } from './helpers-op06-ind-g2.ts';
import type { PlayerSpec } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';

const ZEFF = 'OP06-048';
const EV = 'OP11-097';
const MAIN = 'OP01-055';

const DECK = [SC.c1, SC.c2, SC.c3, SC.c4, SC.c5, SC.c6, SC.c7, SC.c1];

function game(
  leader: string = SC.nami,
  p1: Partial<PlayerSpec> = {},
  p2: Partial<PlayerSpec> = {},
) {
  return myTurn(
    side(leader, SC.sunny, { characters: [ZEFF, SC.c4], deck: DECK, ...p1 }),
    side(SC.croc, SC.c1, { hand: [EV, EV], costArea: { active: 3, rested: 0 }, ...p2 }),
  );
}

function strike(g: TestGame) {
  attack(g, g.find('p1', 'characters', SC.c4), g.leader('p2'));
  passBlock(g);
}

function counter(g: TestGame) {
  useCounter(g, g.find('p2', 'hand', EV), g.leader('p2'));
  chooseIfAsked(g, [g.leader('p2')]);
}

describe('OP06-048 Zeff: [Your Turn] when the opponent activates [Blocker] or an Event, with an East Blue Leader you may trash 4 from the top of your deck', () => {
  it("happy path: the opponent's Event [Counter] lets me trash 4 cards from the top of my deck", () => {
    const g = game();
    strike(g);
    counter(g);
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    expect([...trashOf(g)].sort()).toEqual([SC.c1, SC.c2, SC.c3, SC.c4].sort());
    expect(deckOf(g)).toEqual([SC.c5, SC.c6, SC.c7, SC.c1]);
  });

  it('"you may": declining trashes nothing', () => {
    const g = game();
    strike(g);
    counter(g);
    expect(offered(g, 'p1')).toBe(true);
    decline(g);
    expect(trashOf(g)).toEqual([]);
    expect(deckOf(g)).toHaveLength(DECK.length);
  });

  it('the Leader must have the East Blue type: with another Leader nothing is offered', () => {
    const g = game(SC.croc);
    strike(g);
    counter(g);
    expect(offered(g, 'p1')).toBe(false);
    expect(trashOf(g)).toEqual([]);
  });

  it("an opponent's [Blocker] activation also lets me trash 4 (Q&A)", () => {
    const g = game(SC.nami, {}, { characters: [SC.killer], hand: [] });
    attack(g, g.find('p1', 'characters', SC.c4), g.leader('p2'));
    act(g, { type: 'block', blocker: g.find('p2', 'characters', SC.killer) });
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    expect(trashOf(g)).toHaveLength(4);
  });

  it('declining the [Blocker] case trashes nothing', () => {
    const g = game(SC.nami, {}, { characters: [SC.killer], hand: [] });
    attack(g, g.find('p1', 'characters', SC.c4), g.leader('p2'));
    act(g, { type: 'block', blocker: g.find('p2', 'characters', SC.killer) });
    expect(offered(g, 'p1')).toBe(true);
    decline(g);
    expect(trashOf(g)).toEqual([]);
  });

  it('no [Once Per Turn] limit: a second Event in the same Counter Step is offered again', () => {
    const g = game();
    strike(g);
    counter(g);
    accept(g);
    counter(g);
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    expect(trashOf(g)).toHaveLength(8);
  });

  it('[Your Turn]: the opponent playing an Event on their own turn does nothing', () => {
    const g = theirTurn(
      side(SC.nami, SC.sunny, { characters: [ZEFF], deck: DECK }),
      side(SC.croc, SC.c1, { hand: [MAIN, SC.c2], costArea: { active: 1, rested: 0 } }),
    );
    play(g, g.find('p2', 'hand', MAIN));
    if (kind(g) === 'optional' && g.decider === 'p2') act(g, { type: 'optional', accept: false });
    expect(trashOf(g)).toEqual([]);
    expect(deckOf(g)).toHaveLength(DECK.length);
  });

  it("it is the opponent's activations that count: my own Event on my turn does nothing", () => {
    const g = game(SC.nami, { hand: [MAIN], costArea: { active: 1, rested: 0 } });
    play(g, g.find('p1', 'hand', MAIN));
    if (kind(g) === 'optional') act(g, { type: 'optional', accept: false });
    expect(trashOf(g)).toEqual([MAIN]);
    expect(deckOf(g)).toHaveLength(DECK.length);
  });

  it('with no Event or [Blocker] activation nothing is offered during my attack', () => {
    const g = game();
    strike(g);
    expect(offered(g, 'p1')).toBe(false);
    expect(trashOf(g)).toEqual([]);
  });
});
