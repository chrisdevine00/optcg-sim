/**
 * OP01-096 King (Purple Character, cost 7, 7000, no Counter, {Animal Kingdom Pirates}).
 * Card text: "[On Play] DON!! −2 (You may return the specified number of DON!! cards from your field to
 * your DON!! deck.): K.O. up to 1 of your opponent's Characters with a cost of 3 or less and up to 1
 * of your opponent's Characters with a cost of 2 or less."
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  at,
  atMain,
  C4,
  chars,
  chooseIfAsked,
  choose,
  chooseNone,
  decline,
  donDeckOf,
  kind,
  offered,
  payDon,
  playFromHand,
  pos,
  trash,
  VN,
} from './helpers-op01-ind-g4.ts';

const U = C4.king;

function game(theirs: string[], mine: string[] = []) {
  const g = pos(
    { hand: [U], characters: mine, costArea: { active: 10, rested: 0 }, donDeck: 0 },
    { characters: theirs },
  );
  playFromHand(g, U);
  return g;
}
const pay = (g: ReturnType<typeof game>) => {
  accept(g);
  payDon(g, 2, 'costRested');
};

describe('OP01-096 King', () => {
  it('K.O.s a cost-3 Character and a cost-2 Character', () => {
    const g = game([VN.c3, VN.c2, VN.c4]);
    expect(kind(g)).toBe('optional');
    pay(g);
    choose(g, [at(g, 'p2', 'characters', VN.c3)]);
    chooseIfAsked(g, [at(g, 'p2', 'characters', VN.c2)]);
    expect(chars(g, 'p2')).toEqual([VN.c4]);
    expect(trash(g, 'p2').sort()).toEqual([VN.c2, VN.c3].sort());
  });

  it('DON!! −2 returns 2 DON!! to the DON!! deck', () => {
    const g = game([VN.c3]);
    pay(g);
    expect(donDeckOf(g, 'p1')).toBe(2);
  });

  it('the first pick (cost 3 or less) offers cost 2 and 3 Characters, not cost 4', () => {
    const g = game([VN.c3, VN.c2, VN.c4]);
    pay(g);
    expect(offered(g)).toEqual([VN.c2, VN.c3].sort());
  });

  it('the second pick (cost 2 or less) never offers a cost-3 Character', () => {
    const g = game([VN.c3, VN.c3, VN.c2]);
    pay(g);
    choose(g, [at(g, 'p2', 'characters', VN.c3, 0)]);
    if (kind(g) === 'choose') expect(offered(g)).toEqual([VN.c2]);
    chooseIfAsked(g, [at(g, 'p2', 'characters', VN.c2)]);
    expect(chars(g, 'p2')).toEqual([VN.c3]);
  });

  it('with only a cost-3 Character it is K.O.’d by the first part; the cost-4 stays', () => {
    const g = game([VN.c3, VN.c4]);
    pay(g);
    choose(g, [at(g, 'p2', 'characters', VN.c3)]);
    if (kind(g) === 'choose') chooseNone(g);
    expect(chars(g, 'p2')).toEqual([VN.c4]);
  });

  it('with only a cost-2 Character it is K.O.’d once, not twice', () => {
    const g = game([VN.c2]);
    pay(g);
    choose(g, [at(g, 'p2', 'characters', VN.c2)]);
    if (kind(g) === 'choose') chooseNone(g);
    expect(chars(g, 'p2')).toEqual([]);
    expect(trash(g, 'p2')).toEqual([VN.c2]);
  });

  it('"up to 1" in each part: may K.O. only the cost-2 one, or nothing at all', () => {
    const g = game([VN.c3, VN.c2]);
    pay(g);
    chooseNone(g);
    chooseIfAsked(g, [at(g, 'p2', 'characters', VN.c2)]);
    expect(chars(g, 'p2')).toEqual([VN.c3]);
    const h = game([VN.c3, VN.c2]);
    pay(h);
    chooseNone(h);
    if (kind(h) === 'choose') chooseNone(h);
    expect(chars(h, 'p2').sort()).toEqual([VN.c2, VN.c3].sort());
  });

  it('never offers my own Characters', () => {
    const g = game([VN.c3], [VN.c2, VN.c1]);
    pay(g);
    expect(offered(g)).toEqual([VN.c3]);
  });

  it('declining the cost: nothing is K.O.’d and no DON!! is returned', () => {
    const g = game([VN.c3, VN.c2]);
    decline(g);
    expect(chars(g, 'p2').sort()).toEqual([VN.c2, VN.c3].sort());
    expect(donDeckOf(g, 'p1')).toBe(0);
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('(Q&A) can attack with an empty hand: the Character plays, and nothing else is required', () => {
    const g = game([]);
    if (kind(g) === 'optional') decline(g);
    expect(chars(g, 'p1')).toEqual([U]);
  });
});
