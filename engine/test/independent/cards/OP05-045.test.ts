/**
 * OP05-045 Stainless (Character, Blue, cost 4, 5000, Counter +1000, Navy).
 *
 * Card text: "[Activate: Main] You may trash 1 card from your hand and rest this Character: Place up
 * to 1 Character with a cost of 2 or less at the bottom of the owner's deck."
 */
import { describe, expect, it } from 'vitest';
import {
  activate,
  canActivate,
  charsOf,
  choose,
  choiceCards,
  chooseNone,
  deckOf,
  handOf,
  isRested,
  LD,
  mine,
  payWith,
  rested,
  trashOf,
  V,
} from './helpers-op05-ind-g2.ts';
import type { TestGame } from '../../fixtures/index.ts';

const ME = 'OP05-045';

function game(
  oppChars: (string | { card: string; rested: boolean })[],
  mineChars: (string | { card: string; rested: boolean })[] = [],
  hand: string[] = [V.c1],
): TestGame {
  return mine(LD.kid, { characters: [ME, ...mineChars], hand }, { characters: oppChars });
}
function start(g: TestGame, cost: string = V.c1) {
  activate(g, g.find('p1', 'characters', ME));
  payWith(g, [g.find('p1', 'hand', cost)]);
}

describe('OP05-045 Stainless: [Activate: Main] trash 1 from hand + rest this: place a cost <=2 Character at the bottom of its owner’s deck', () => {
  it('happy path: an opposing cost-2 Character goes to the bottom of its owner’s deck; the costs are paid', () => {
    const g = game([V.c2]);
    start(g);
    choose(g, [g.find('p2', 'characters', V.c2)]);
    expect(charsOf(g, 'p2')).toEqual([]);
    expect(deckOf(g, 'p2')).toHaveLength(16);
    expect(deckOf(g, 'p2')[15]).toBe(V.c2);
    expect(trashOf(g)).toEqual([V.c1]);
    expect(isRested(g, 'p1', ME)).toBe(true);
  });

  it('it can place my own Character too (“the owner’s deck” = my deck)', () => {
    const g = game([], [V.c1]);
    start(g);
    expect(choiceCards(g)).toEqual([V.c1]);
    choose(g, [g.find('p1', 'characters', V.c1)]);
    expect(deckOf(g)[deckOf(g).length - 1]).toBe(V.c1);
    expect(deckOf(g)).toHaveLength(16);
  });

  it('the target needs a cost of 2 or less: cost 3 is not offered', () => {
    const g = game([V.c3, V.c2]);
    start(g);
    expect(choiceCards(g)).toEqual([V.c2]);
  });

  it('Stainless itself (cost 4) is never a target', () => {
    const g = game([V.c1]);
    start(g);
    expect(choiceCards(g)).toEqual([V.c1]);
  });

  it('a rested or active target is equally valid', () => {
    const g = game([rested(V.c2)]);
    start(g);
    expect(choiceCards(g)).toEqual([V.c2]);
  });

  it('"up to 1": choosing nobody places nothing (the costs stay paid)', () => {
    const g = game([V.c2]);
    start(g);
    chooseNone(g);
    expect(charsOf(g, 'p2')).toEqual([V.c2]);
    expect(isRested(g, 'p1', ME)).toBe(true);
    expect(trashOf(g)).toEqual([V.c1]);
  });

  it('"up to 1": with two eligible Characters only one is placed', () => {
    const g = game([V.c2, V.c1]);
    start(g);
    choose(g, [g.find('p2', 'characters', V.c2)]);
    expect(charsOf(g, 'p2')).toEqual([V.c1]);
  });

  it('with an empty hand the trash cost cannot be paid', () => {
    const g = game([V.c2], [], []);
    expect(canActivate(g, g.find('p1', 'characters', ME))).toBe(false);
  });

  it('a rested Stainless cannot activate (it must be rested as a cost)', () => {
    const g = mine(LD.kid, { characters: [rested(ME)], hand: [V.c1] }, { characters: [V.c2] });
    expect(canActivate(g, g.find('p1', 'characters', ME))).toBe(false);
  });

  it('with two hand cards I choose which one to trash', () => {
    const g = game([V.c2], [], [V.c1, V.c3]);
    start(g, V.c3);
    expect(trashOf(g)).toEqual([V.c3]);
    expect(handOf(g)).toEqual([V.c1]);
  });
});
