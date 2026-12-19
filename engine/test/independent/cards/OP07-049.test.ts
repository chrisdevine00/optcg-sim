/**
 * OP07-049 Buckin (Character, Blue, cost 2, 0 power, type Weevil's Mother).
 *
 * Card text: "[On Play] Play up to 1 [Edward Weevil] with a cost of 4 or less from your hand rested."
 *
 * Rules: playing by effect pays no cost (CR 8-1-?; "play" effects ignore the DON!! cost). "[Edward
 * Weevil]" is an exact name. "Up to 1" allows none. The played card enters rested.
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import {
  BLUE,
  choiceCards,
  choose,
  chooseNone,
  count,
  donOf,
  myTurn,
  RED,
  side,
  sortedIds,
  VAN,
} from './kit.ts';
import { C, G3 } from './helpers-op07-ind-g3.ts';
import type { PlayerSpec } from '@optcg/engine';

function game(hand: string[], p1: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(G3.warlordLeader, BLUE, {
      hand: [C.buckin, ...hand],
      costArea: { active: 2, rested: 0 },
      ...p1,
    }),
    side(G3.luffy, RED),
  );
}

describe('OP07-049 Buckin: [On Play] play up to 1 [Edward Weevil] cost <=4 from hand, rested', () => {
  it('happy path: Weevil (cost 3) enters the field rested without paying its cost', () => {
    const g = game([G3.weevil3]);
    play(g, g.find('p1', 'hand', C.buckin));
    choose(g, [g.find('p1', 'hand', G3.weevil3)]);
    const w = g.find('p1', 'characters', G3.weevil3);
    expect(g.card(w).rested).toBe(true);
    expect(donOf(g, 'p1')).toMatchObject({ active: 0, rested: 2 });
    expect(sortedIds(g, 'p1', 'hand')).toEqual([]);
  });

  it('cost 4 Weevil (OP07-039) is allowed (boundary)', () => {
    const g = game([G3.weevil4]);
    play(g, g.find('p1', 'hand', C.buckin));
    choose(g, [g.find('p1', 'hand', G3.weevil4)]);
    expect(g.card(g.find('p1', 'characters', G3.weevil4)).rested).toBe(true);
  });

  it('only [Edward Weevil] is offered; other cheap cards in hand are not', () => {
    const g = game([G3.weevil3, VAN.mohji, G3.jinbe, G3.moriaVanilla]);
    play(g, g.find('p1', 'hand', C.buckin));
    expect(choiceCards(g)).toEqual([G3.weevil3]);
  });

  it('"up to 1": with two Weevils in hand only one is played', () => {
    const g = game([G3.weevil3, G3.weevil4]);
    play(g, g.find('p1', 'hand', C.buckin));
    expect(choiceCards(g)).toEqual([G3.weevil3, G3.weevil4].sort());
    choose(g, [g.find('p1', 'hand', G3.weevil3)]);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([G3.weevil4]);
    expect(sortedIds(g, 'p1', 'characters')).toEqual([C.buckin, G3.weevil3].sort());
  });

  it('CR 8-4-4-1: choosing none keeps the Weevil in hand', () => {
    const g = game([G3.weevil3]);
    play(g, g.find('p1', 'hand', C.buckin));
    chooseNone(g);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([G3.weevil3]);
  });

  it('only from hand: a Weevil in the deck, trash or on the field is not played', () => {
    const g = game([], {
      deck: [G3.weevil3, ...Array.from({ length: 14 }, () => BLUE)],
      trash: [G3.weevil4],
    });
    play(g, g.find('p1', 'hand', C.buckin));
    expect(sortedIds(g, 'p1', 'characters')).toEqual([C.buckin]);
    expect(count(g, 'p1', 'deck')).toBe(15);
  });

  it('with no Weevil in hand nothing happens and Buckin still enters', () => {
    const g = game([VAN.marco]);
    play(g, g.find('p1', 'hand', C.buckin));
    expect(sortedIds(g, 'p1', 'characters')).toEqual([C.buckin]);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([VAN.marco]);
  });

  it('Buckin itself enters active with 0 power, paying its own cost 2 only', () => {
    const g = game([G3.weevil3]);
    play(g, g.find('p1', 'hand', C.buckin));
    const b = g.find('p1', 'characters', C.buckin);
    expect(g.power(b)).toBe(0);
    expect(g.card(b).rested).toBe(false);
    expect(donOf(g, 'p1')).toMatchObject({ rested: 2 });
  });
});
