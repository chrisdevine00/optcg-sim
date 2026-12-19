/**
 * OP05-049 Haccha (Character, Blue, cost 6, 7000, Animal Kingdom Pirates / Giant).
 *
 * Card text: "[DON!! x1] [When Attacking] Return up to 1 Character with a cost of 3 or less to the
 * owner's hand."
 */
import { describe, expect, it } from 'vitest';
import {
  attack,
  charsOf,
  choose,
  choiceCards,
  chooseNone,
  handOf,
  kind,
  LD,
  mine,
  V,
} from './helpers-op05-ind-g2.ts';
import type { TestGame } from '../../fixtures/index.ts';

const ME = 'OP05-049';

function game(oppChars: string[], don = 1, mineChars: string[] = []): TestGame {
  return mine(
    LD.kid,
    { characters: [{ card: ME, don }, ...mineChars], costArea: { active: 7, rested: 0 } },
    { characters: oppChars },
  );
}
const go = (g: TestGame) => attack(g, g.find('p1', 'characters', ME), g.leader('p2'));

describe('OP05-049 Haccha: [DON!! x1] [When Attacking] return a cost <=3 Character to its owner’s hand', () => {
  it('happy path: an opposing cost-3 Character returns to its owner’s hand', () => {
    const g = game([V.c3]);
    go(g);
    choose(g, [g.find('p2', 'characters', V.c3)]);
    expect(charsOf(g, 'p2')).toEqual([]);
    expect(handOf(g, 'p2')).toEqual([V.c3]);
  });

  it('[DON!! x1] means 1 or more: with 2 DON!! it also works', () => {
    const g = game([V.c3], 2);
    go(g);
    expect(kind(g)).toBe('choose');
  });

  it('without a DON!! given it does not fire', () => {
    const g = game([V.c3], 0);
    go(g);
    expect(kind(g)).toBe('block');
    expect(charsOf(g, 'p2')).toEqual([V.c3]);
  });

  it('the target needs a cost of 3 or less: cost 4 is not offered', () => {
    const g = game([V.c4, V.c3]);
    go(g);
    expect(choiceCards(g)).toEqual([V.c3]);
  });

  it('it can return my own Character to my hand', () => {
    const g = game([], 1, [V.c2]);
    go(g);
    expect(choiceCards(g)).toEqual([V.c2]);
    choose(g, [g.find('p1', 'characters', V.c2)]);
    expect(handOf(g)).toEqual([V.c2]);
  });

  it('"up to 1": choosing nobody returns nothing', () => {
    const g = game([V.c3]);
    go(g);
    chooseNone(g);
    expect(charsOf(g, 'p2')).toEqual([V.c3]);
  });

  it('"up to 1": with two eligible Characters only one returns', () => {
    const g = game([V.c3, V.c2]);
    go(g);
    choose(g, [g.find('p2', 'characters', V.c3)]);
    expect(charsOf(g, 'p2')).toEqual([V.c2]);
    expect(handOf(g, 'p2')).toEqual([V.c3]);
  });

  it('Haccha herself (cost 6) is never offered', () => {
    const g = game([V.c3]);
    go(g);
    expect(choiceCards(g)).not.toContain(ME);
  });

  it('a returned rested Character goes to hand as the card (not on the field)', () => {
    const g = game([{ card: V.c3, rested: true } as unknown as string]);
    go(g);
    choose(g, [g.find('p2', 'characters', V.c3)]);
    expect(handOf(g, 'p2')).toEqual([V.c3]);
  });
});
