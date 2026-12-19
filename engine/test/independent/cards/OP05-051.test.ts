/**
 * OP05-051 Borsalino (Character, Blue, cost 7, 8000, Navy).
 *
 * Card text: "[On Play] Place up to 1 Character with a cost of 4 or less at the bottom of the
 * owner's deck."
 */
import { describe, expect, it } from 'vitest';
import {
  charsOf,
  choose,
  choiceCards,
  chooseNone,
  deckOf,
  kind,
  LD,
  mine,
  playCard,
  rested,
  V,
} from './helpers-op05-ind-g2.ts';
import type { TestGame } from '../../fixtures/index.ts';

const ME = 'OP05-051';

function game(
  oppChars: (string | { card: string; rested: boolean })[],
  mineChars: string[] = [],
): TestGame {
  const g = mine(LD.kid, { hand: [ME], characters: mineChars }, { characters: oppChars });
  playCard(g, ME);
  return g;
}

describe('OP05-051 Borsalino: [On Play] place a cost <=4 Character at the bottom of the owner’s deck', () => {
  it('happy path: an opposing cost-4 Character goes to the bottom of its owner’s deck', () => {
    const g = game([V.c4]);
    choose(g, [g.find('p2', 'characters', V.c4)]);
    expect(charsOf(g, 'p2')).toEqual([]);
    expect(deckOf(g, 'p2')).toHaveLength(16);
    expect(deckOf(g, 'p2')[15]).toBe(V.c4);
  });

  it('a cost-5 Character is not offered', () => {
    const g = game([V.c5, V.c4]);
    expect(choiceCards(g)).toEqual([V.c4]);
  });

  it('it can place my own Character at the bottom of my deck', () => {
    const g = game([], [V.c2]);
    expect(choiceCards(g)).toEqual([V.c2]);
    choose(g, [g.find('p1', 'characters', V.c2)]);
    expect(deckOf(g)[deckOf(g).length - 1]).toBe(V.c2);
    expect(deckOf(g)).toHaveLength(16);
  });

  it('both sides’ eligible Characters are offered together', () => {
    const g = game([V.c3], [V.c2]);
    expect(choiceCards(g)).toEqual([V.c2, V.c3].sort());
  });

  it('"up to 1": choosing nobody places nothing', () => {
    const g = game([V.c4]);
    chooseNone(g);
    expect(charsOf(g, 'p2')).toEqual([V.c4]);
    expect(kind(g)).toBe('main');
  });

  it('"up to 1": with two eligible Characters only one is placed', () => {
    const g = game([V.c4, V.c3]);
    choose(g, [g.find('p2', 'characters', V.c4)]);
    expect(charsOf(g, 'p2')).toEqual([V.c3]);
  });

  it('a rested Character is a valid target too', () => {
    const g = game([rested(V.c4)]);
    expect(choiceCards(g)).toEqual([V.c4]);
  });

  it('Borsalino (cost 7) is not a target of his own effect', () => {
    const g = game([V.c4]);
    expect(choiceCards(g)).not.toContain(ME);
  });

  it('the Leaders are never offered', () => {
    const g = game([V.c4]);
    expect(choiceCards(g)).toEqual([V.c4]);
  });
});
