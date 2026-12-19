/**
 * OP05-033 Baby 5 (Character, Green, cost 1, 1000, Counter +1000, Donquixote Pirates).
 *
 * Card text: "[Activate: Main] (1) (You may rest the specified number of DON!! cards in your cost
 * area.) You may rest this Character: Play up to 1 [Donquixote Pirates] type Character card with a
 * cost of 2 or less from your hand."
 *
 * Scenery: OP05-028 Donquixote Doflamingo (Donquixote Pirates, cost 1), OP05-030 Donquixote
 * Rosinante (Donquixote Pirates / Navy, cost 2), OP05-031 Buffalo (Donquixote Pirates, cost 3),
 * OP01-012 Sai (cost 2, not Donquixote Pirates).
 */
import { describe, expect, it } from 'vitest';
import {
  canActivate,
  charsOf,
  choose,
  choiceCards,
  chooseNone,
  activate,
  donOf,
  handOf,
  isRested,
  kind,
  LD,
  mine,
  payDonIfAsked,
  rested,
  V,
} from './helpers-op05-ind-g2.ts';
import type { TestGame } from '../../fixtures/index.ts';

const ME = 'OP05-033';
const DP1 = 'OP05-028';
const DP2 = 'OP05-030';
const DP3 = 'OP05-031';

function game(hand: string[], extra: object = {}): TestGame {
  return mine(LD.kid, { characters: [ME], hand, ...extra });
}
function start(g: TestGame) {
  activate(g, g.find('p1', 'characters', ME));
  payDonIfAsked(g, 1);
}

describe('OP05-033 Baby 5: [Activate: Main] (1), rest this: play a cost <=2 Donquixote Pirates Character from hand', () => {
  it('happy path: plays a cost-2 Donquixote Pirates Character; Baby 5 is rested and 1 DON!! is spent', () => {
    const g = game([DP2]);
    start(g);
    choose(g, [g.find('p1', 'hand', DP2)]);
    expect(charsOf(g)).toEqual([ME, DP2].sort());
    expect(isRested(g, 'p1', ME)).toBe(true);
    expect(donOf(g, 'p1').rested).toBe(1);
    expect(handOf(g)).toEqual([]);
  });

  it('a cost-1 Donquixote Pirates Character is also allowed', () => {
    const g = game([DP1]);
    start(g);
    expect(choiceCards(g)).toEqual([DP1]);
  });

  it('a cost-3 Donquixote Pirates Character is not offered (cost 2 or less)', () => {
    const g = game([DP3, DP2]);
    start(g);
    expect(choiceCards(g)).toEqual([DP2]);
  });

  it('a cost-2 Character of another type is not offered', () => {
    const g = game([V.c2, DP1]);
    start(g);
    expect(choiceCards(g)).toEqual([DP1]);
  });

  it('"up to 1": with two eligible cards only one is played', () => {
    const g = game([DP1, DP2]);
    start(g);
    choose(g, [g.find('p1', 'hand', DP1)]);
    expect(charsOf(g)).toEqual([ME, DP1].sort());
    expect(handOf(g)).toEqual([DP2]);
  });

  it('"up to 1": choosing nothing still pays the costs (Baby 5 rested, DON!! spent) and plays nothing', () => {
    const g = game([DP2]);
    start(g);
    chooseNone(g);
    expect(charsOf(g)).toEqual([ME]);
    expect(isRested(g, 'p1', ME)).toBe(true);
    expect(handOf(g)).toEqual([DP2]);
  });

  it('the played Character is not rested (it enters active)', () => {
    const g = game([DP2]);
    start(g);
    choose(g, [g.find('p1', 'hand', DP2)]);
    expect(isRested(g, 'p1', DP2)).toBe(false);
  });

  it('a rested Baby 5 cannot activate (the cost is resting it)', () => {
    const g = mine(LD.kid, { characters: [rested(ME)], hand: [DP2] });
    expect(canActivate(g, g.find('p1', 'characters', ME))).toBe(false);
  });

  it('without an active DON!! the (1) cost cannot be paid', () => {
    const g = game([DP2], { costArea: { active: 0, rested: 10 } });
    expect(canActivate(g, g.find('p1', 'characters', ME))).toBe(false);
  });

  it('it is playable the turn Baby 5 was played (no summoning-sickness limit on [Activate: Main])', () => {
    const g = mine(LD.kid, { characters: [{ card: ME, playedThisTurn: true }], hand: [DP2] });
    expect(canActivate(g, g.find('p1', 'characters', ME))).toBe(true);
    expect(kind(g)).toBe('main');
  });
});
