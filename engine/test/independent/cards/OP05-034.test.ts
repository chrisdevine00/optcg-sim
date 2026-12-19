/**
 * OP05-034 Baby 5 (Character, Green, cost 1, 1000, Counter +1000, Donquixote Pirates).
 *
 * Card text: "[Activate: Main] (1) (You may rest the specified number of DON!! cards in your cost
 * area.) You may rest this Character: Look at 5 cards from the top of your deck; reveal up to 1
 * [Donquixote Pirates] type card and add it to your hand. Then, place the rest at the bottom of
 * your deck in any order."
 *
 * Scenery: OP05-028 / OP05-030 / OP05-031 are Donquixote Pirates Characters; OP05-037 "Because the
 * Side of Justice Will Be Whichever Side Wins!!" is a Donquixote Pirates Event; OP01-010 / OP01-012
 * are not Donquixote Pirates.
 */
import { describe, expect, it } from 'vitest';
import {
  activate,
  canActivate,
  chooseCards,
  chooseNone,
  choiceCards,
  deckOf,
  donOf,
  handOf,
  isRested,
  kind,
  LD,
  mine,
  payDonIfAsked,
  rested,
  settleYes,
  V,
} from './helpers-op05-ind-g2.ts';
import type { TestGame } from '../../fixtures/index.ts';

const ME = 'OP05-034';
const DP_A = 'OP05-028';
const DP_B = 'OP05-031';
const DP_EVENT = 'OP05-037';

const rest = (n: number) => Array.from({ length: n }, () => V.filler);

function game(top: string[]): TestGame {
  return mine(LD.kid, { characters: [ME], deck: [...top, ...rest(15 - top.length)] });
}
function start(g: TestGame) {
  activate(g, g.find('p1', 'characters', ME));
  payDonIfAsked(g, 1);
}
const tail = (g: TestGame, n: number) => deckOf(g).slice(-n).sort();

describe('OP05-034 Baby 5: [Activate: Main] (1), rest this: look at 5, add up to 1 Donquixote Pirates card', () => {
  it('happy path: offers only the Donquixote Pirates cards among the top 5; the pick goes to hand, the other 4 go to the bottom', () => {
    const top = [V.c1, DP_A, V.c2, DP_B, V.c3];
    const g = game(top);
    start(g);
    expect(choiceCards(g)).toEqual([DP_A, DP_B].sort());
    chooseCards(g, [DP_B]);
    settleYes(g, 'p1');
    expect(handOf(g)).toEqual([DP_B]);
    expect(deckOf(g)).toHaveLength(14);
    expect(tail(g, 4)).toEqual([V.c1, DP_A, V.c2, V.c3].sort());
    expect(deckOf(g)[0]).toBe(V.filler);
  });

  it('costs: Baby 5 is rested and 1 DON!! is spent', () => {
    const g = game([DP_A, V.c1, V.c2, V.c3, V.c4]);
    start(g);
    chooseNone(g);
    settleYes(g, 'p1');
    expect(isRested(g, 'p1', ME)).toBe(true);
    expect(donOf(g, 'p1').rested).toBe(1);
  });

  it('adding nothing is allowed: all 5 go to the bottom and the hand is unchanged', () => {
    const top = [DP_A, V.c1, V.c2, V.c3, V.c4];
    const g = game(top);
    start(g);
    chooseNone(g);
    settleYes(g, 'p1');
    expect(handOf(g)).toEqual([]);
    expect(deckOf(g)).toHaveLength(15);
    expect(tail(g, 5)).toEqual([...top].sort());
    expect(deckOf(g)[0]).toBe(V.filler);
  });

  it('only the top 5 are looked at: a Donquixote Pirates card in position 6 is not offered', () => {
    const g = game([V.c1, V.c2, V.c3, V.c4, V.c5, DP_A]);
    start(g);
    expect(kind(g) === 'choose' ? choiceCards(g) : []).toEqual([]);
    settleYes(g, 'p1');
    expect(handOf(g)).toEqual([]);
    expect(deckOf(g)[0]).toBe(DP_A);
  });

  it('a Donquixote Pirates Event counts: it is a "type card", not only a Character', () => {
    const g = game([V.c1, DP_EVENT, V.c2, V.c3, V.c4]);
    start(g);
    expect(choiceCards(g)).toEqual([DP_EVENT]);
    chooseCards(g, [DP_EVENT]);
    settleYes(g, 'p1');
    expect(handOf(g)).toEqual([DP_EVENT]);
  });

  it('"up to 1": with two Donquixote Pirates cards only one can be added', () => {
    const g = game([DP_A, DP_B, V.c1, V.c2, V.c3]);
    start(g);
    chooseCards(g, [DP_A]);
    settleYes(g, 'p1');
    expect(handOf(g)).toHaveLength(1);
    expect(tail(g, 4)).toEqual([DP_B, V.c1, V.c2, V.c3].sort());
  });

  it('with no Donquixote Pirates card in the top 5 all 5 go to the bottom', () => {
    const top = [V.c1, V.c2, V.c3, V.c4, V.c5];
    const g = game(top);
    start(g);
    settleYes(g, 'p1');
    expect(handOf(g)).toEqual([]);
    expect(tail(g, 5)).toEqual([...top].sort());
  });

  it('a rested Baby 5 cannot activate', () => {
    const g = mine(LD.kid, { characters: [rested(ME)] });
    expect(canActivate(g, g.find('p1', 'characters', ME))).toBe(false);
  });

  it('without an active DON!! the (1) cost cannot be paid', () => {
    const g = mine(LD.kid, { characters: [ME], costArea: { active: 0, rested: 10 } });
    expect(canActivate(g, g.find('p1', 'characters', ME))).toBe(false);
  });
});
