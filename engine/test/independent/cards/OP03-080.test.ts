/**
 * OP03-080 Kaku (Black Character, cost 5, 6000, Counter +1000, {CP9}).
 * "[On Play] You may place 2 cards with a type including "CP" from your trash at the bottom of your
 * deck in any order: K.O. up to 1 of your opponent's Characters with a cost of 3 or less."
 * Scenery: CP cards (type includes "CP"): Jerry {CP6} cost 2, Nero {CP9} cost 3, Maha {CP0} cost 6.
 * Non-CP: Fullbody {Navy} cost 2, Trafalgar Law cost 5. Red vanillas for the opponent.
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import {
  chars,
  deck,
  drive,
  hand,
  kind,
  mine,
  SC3,
  trash,
  V,
  offeredCards,
} from './helpers-op03-ind-g4.ts';

const KAKU = 'OP03-080';
const CP2 = [SC3.jerry2, SC3.nero3];

function game(trashCards: string[], p2chars: string[] = [V.c3, V.c4]) {
  const g = mine({ hand: [KAKU], trash: trashCards }, { characters: p2chars });
  play(g, g.find('p1', 'hand', KAKU));
  return g;
}

describe('OP03-080 Kaku: [On Play] place 2 {CP} cards from the trash at the bottom of the deck: K.O. cost 3 or less', () => {
  it('K.O.s a cost-3 Character (the boundary)', () => {
    const g = game(CP2);
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c3)] });
    expect(chars(g, 'p2')).toEqual([V.c4]);
    expect(trash(g, 'p2')).toEqual([V.c3]);
  });

  it('a cost-4 Character is not a legal target: only the cost-3 one is offered', () => {
    const g = game(CP2);
    drive(g, 'p1', { stopAtTarget: true });
    expect(offeredCards(g)).toEqual([V.c3]);
  });

  it('the 2 {CP} cards leave the trash and are the last 2 cards of my deck', () => {
    const g = game(CP2);
    const before = deck(g).length;
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c3)] });
    expect(trash(g)).toEqual([]);
    expect(deck(g)).toHaveLength(before + 2);
    expect(deck(g).slice(-2).sort()).toEqual(CP2.slice().sort());
  });

  it('types that merely include "CP" count: {CP0} Maha and {CP6} Jerry together pay for it', () => {
    const g = game([SC3.maha6, SC3.jerry2]);
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c3)] });
    expect(chars(g, 'p2')).toEqual([V.c4]);
  });

  it('only 1 {CP} card in the trash: the cost cannot be paid, nothing is K.O.d', () => {
    const g = game([SC3.jerry2]);
    drive(g, 'p1');
    expect(chars(g, 'p2')).toHaveLength(2);
    expect(trash(g)).toEqual([SC3.jerry2]);
  });

  it('cards without "CP" in their type (Navy, Law) do not count: nothing is K.O.d', () => {
    const g = game([SC3.fullbody2, SC3.law5, SC3.jerry2]);
    drive(g, 'p1');
    expect(chars(g, 'p2')).toHaveLength(2);
    expect(trash(g)).toHaveLength(3);
  });

  it('with 3 {CP} cards in the trash only 2 are placed; I choose which', () => {
    const g = game([SC3.jerry2, SC3.nero3, SC3.maha6]);
    drive(g, 'p1', {
      want: [
        g.find('p1', 'trash', SC3.jerry2),
        g.find('p1', 'trash', SC3.maha6),
        g.find('p2', 'characters', V.c3),
      ],
    });
    expect(trash(g)).toEqual([SC3.nero3]);
    expect(chars(g, 'p2')).toEqual([V.c4]);
  });

  it('"You may": declining leaves the trash and the opponent’s board untouched', () => {
    const g = game(CP2);
    drive(g, 'p1', { yes: false });
    expect(trash(g)).toHaveLength(2);
    expect(chars(g, 'p2')).toHaveLength(2);
    expect(kind(g)).toBe('main');
  });

  it('"up to 1": paying the cost and choosing no target K.O.s nothing', () => {
    const g = game(CP2);
    drive(g, 'p1');
    expect(chars(g, 'p2')).toHaveLength(2);
  });

  it('only my own trash is used (the opponent’s {CP} cards do not pay)', () => {
    const g = mine({ hand: [KAKU] }, { trash: CP2, characters: [V.c3] });
    play(g, g.find('p1', 'hand', KAKU));
    drive(g, 'p1');
    expect(chars(g, 'p2')).toEqual([V.c3]);
    expect(hand(g)).toEqual([]);
  });
});
