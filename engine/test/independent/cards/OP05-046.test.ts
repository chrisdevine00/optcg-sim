/**
 * OP05-046 Dalmatian (Character, Blue, cost 4, 5000, Counter +1000, Navy).
 *
 * Card text: "[On K.O.] Draw 1 card and place 1 card from your hand at the bottom of your deck."
 *
 * Scenery: OP05-030 Rosinante (trashes itself instead of a rested Character being K.O.'d).
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  attack,
  charsOf,
  choose,
  choices,
  deckOf,
  handOf,
  kind,
  LD,
  passBlock,
  passCounter,
  rested,
  side,
  theirTurn,
  trashOf,
  V,
} from './helpers-op05-ind-g2.ts';
import type { TestGame } from '../../fixtures/index.ts';

const ME = 'OP05-046';

function game(
  hand: string[],
  p1extra: (string | { card: string; rested: boolean })[] = [],
  top: string[] = [V.c5],
): TestGame {
  return theirTurn(
    side(LD.kid, V.filler, {
      hand,
      characters: [rested(ME), ...p1extra],
      deck: [...top, ...Array(14).fill(V.filler)],
    }),
    side(LD.luffy, V.red, { characters: [V.c7] }),
  );
}
/** p2's 9000 Character K.O.s the rested Dalmatian (5000) in battle. */
function koDalmatian(g: TestGame) {
  attack(g, g.find('p2', 'characters', V.c7), g.find('p1', 'characters', ME));
  passBlock(g);
  passCounter(g);
}

describe('OP05-046 Dalmatian: [On K.O.] draw 1 card, then place 1 card from hand at the bottom of the deck', () => {
  it('happy path: K.O.’d in battle, it draws the top card, then I place a hand card at the bottom', () => {
    const g = game([V.c1]);
    koDalmatian(g);
    expect(handOf(g)).toEqual([V.c1, V.c5].sort());
    choose(g, [g.find('p1', 'hand', V.c1)]);
    expect(handOf(g)).toEqual([V.c5]);
    expect(deckOf(g)).toHaveLength(15);
    expect(deckOf(g)[14]).toBe(V.c1);
    expect(trashOf(g)).toEqual([ME]);
  });

  it('the card just drawn may be the one placed at the bottom', () => {
    const g = game([V.c1]);
    koDalmatian(g);
    expect(choices(g)).toHaveLength(2);
    choose(g, [g.find('p1', 'hand', V.c5)]);
    expect(handOf(g)).toEqual([V.c1]);
    expect(deckOf(g)[14]).toBe(V.c5);
  });

  it('with an empty hand the drawn card is the only one that can be placed', () => {
    const g = game([]);
    koDalmatian(g);
    if (kind(g) === 'choose') choose(g, [g.find('p1', 'hand', V.c5)]);
    expect(handOf(g)).toEqual([]);
    expect(deckOf(g)[deckOf(g).length - 1]).toBe(V.c5);
    expect(deckOf(g)).toHaveLength(15);
  });

  it('the draw comes before the placement: the hand has one more card when I choose', () => {
    const g = game([V.c1, V.c2]);
    koDalmatian(g);
    expect(kind(g)).toBe('choose');
    expect(handOf(g)).toHaveLength(3);
  });

  it('the net effect is a loop of one card: hand size and deck size are unchanged', () => {
    const g = game([V.c1, V.c2]);
    koDalmatian(g);
    choose(g, [g.find('p1', 'hand', V.c2)]);
    expect(handOf(g)).toHaveLength(2);
    expect(deckOf(g)).toHaveLength(15);
  });

  it('Dalmatian is in the trash after being K.O.’d', () => {
    const g = game([V.c1]);
    koDalmatian(g);
    choose(g, [g.find('p1', 'hand', V.c1)]);
    expect(charsOf(g)).toEqual([]);
    expect(trashOf(g)).toEqual([ME]);
  });

  it('it does not trigger when Dalmatian is not K.O.’d (a 4000 attacker loses to 5000)', () => {
    const g = theirTurn(
      side(LD.kid, V.filler, { hand: [V.c1], characters: [rested(ME)] }),
      side(LD.luffy, V.red, { characters: [V.c2] }),
    );
    attack(g, g.find('p2', 'characters', V.c2), g.find('p1', 'characters', ME));
    passBlock(g);
    passCounter(g);
    expect(handOf(g)).toEqual([V.c1]);
    expect(charsOf(g)).toEqual([ME]);
  });

  it('no draw when Dalmatian is saved from the K.O. by Rosinante (trashing is not K.O.)', () => {
    const g = game([V.c1], ['OP05-030']);
    koDalmatian(g);
    accept(g);
    expect(charsOf(g)).toEqual([ME]);
    expect(handOf(g)).toEqual([V.c1]);
    expect(deckOf(g)[0]).toBe(V.c5);
  });

  it('it is optional-free: the effect has no "you may" and resolves without a yes/no', () => {
    const g = game([V.c1]);
    koDalmatian(g);
    expect(kind(g)).toBe('choose');
  });
});
