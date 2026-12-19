/**
 * OP05-048 Bastille (Character, Blue, cost 5, 6000, Counter +1000, Navy).
 *
 * Card text: "[DON!! x1] [When Attacking] Place up to 1 Character with a cost of 2 or less at the
 * bottom of the owner's deck."
 */
import { describe, expect, it } from 'vitest';
import {
  attack,
  charsOf,
  choose,
  choiceCards,
  chooseNone,
  deckOf,
  kind,
  LD,
  mine,
  V,
} from './helpers-op05-ind-g2.ts';
import type { TestGame } from '../../fixtures/index.ts';

const ME = 'OP05-048';

function game(oppChars: string[], don = 1, mineChars: string[] = []): TestGame {
  return mine(
    LD.kid,
    { characters: [{ card: ME, don }, ...mineChars], costArea: { active: 7, rested: 0 } },
    { characters: oppChars },
  );
}
const go = (g: TestGame) => attack(g, g.find('p1', 'characters', ME), g.leader('p2'));

describe('OP05-048 Bastille: [DON!! x1] [When Attacking] place a cost <=2 Character at the bottom of the owner’s deck', () => {
  it('happy path: with 1 DON!! given, an opposing cost-2 Character goes to the bottom of its owner’s deck', () => {
    const g = game([V.c2]);
    go(g);
    choose(g, [g.find('p2', 'characters', V.c2)]);
    expect(charsOf(g, 'p2')).toEqual([]);
    expect(deckOf(g, 'p2')).toHaveLength(16);
    expect(deckOf(g, 'p2')[15]).toBe(V.c2);
  });

  it('[DON!! x1] means 1 or more: with 2 DON!! it also works', () => {
    const g = game([V.c2], 2);
    go(g);
    expect(kind(g)).toBe('choose');
  });

  it('without a DON!! given the effect does not fire (straight to the Block Step)', () => {
    const g = game([V.c2], 0);
    go(g);
    expect(kind(g)).toBe('block');
    expect(charsOf(g, 'p2')).toEqual([V.c2]);
  });

  it('the target needs a cost of 2 or less: cost 3 is not offered', () => {
    const g = game([V.c3, V.c2]);
    go(g);
    expect(choiceCards(g)).toEqual([V.c2]);
  });

  it('it can place my own Character too (the owner’s deck is mine)', () => {
    const g = game([], 1, [V.c1]);
    go(g);
    expect(choiceCards(g)).toEqual([V.c1]);
    choose(g, [g.find('p1', 'characters', V.c1)]);
    expect(deckOf(g)[deckOf(g).length - 1]).toBe(V.c1);
  });

  it('"up to 1": choosing nobody places nothing', () => {
    const g = game([V.c2]);
    go(g);
    chooseNone(g);
    expect(charsOf(g, 'p2')).toEqual([V.c2]);
  });

  it('"up to 1": with two eligible Characters only one is placed', () => {
    const g = game([V.c2, V.c1]);
    go(g);
    choose(g, [g.find('p2', 'characters', V.c1)]);
    expect(charsOf(g, 'p2')).toEqual([V.c2]);
  });

  it('Bastille herself (cost 5) is never a target', () => {
    const g = game([V.c2]);
    go(g);
    expect(choiceCards(g)).not.toContain(ME);
  });

  it('the attack then continues: the Block Step follows the effect', () => {
    const g = game([V.c2]);
    go(g);
    chooseNone(g);
    expect(kind(g)).toBe('block');
  });
});
