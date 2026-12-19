/**
 * OP01-094 Kaido (Purple Character, cost 10, 12000, no Counter, {Animal Kingdom Pirates}/{The Four Emperors}).
 * Card text: "[On Play] DON!! −6 (You may return the specified number of DON!! cards from your field to
 * your DON!! deck.): If your Leader has the "Animal Kingdom Pirates" type, K.O. all Characters other
 * than this Character."
 * Q&A: "this Character" is only the card that activated the effect; it can be played with fewer than 8
 * DON!! on the field.
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  at,
  atMain,
  C4,
  chars,
  decline,
  donDeckOf,
  hand,
  kind,
  L4,
  payDon,
  playFromHand,
  pos,
  restedDon,
  trash,
  VN,
} from './helpers-op01-ind-g4.ts';

const U = C4.kaido;

function game(leader: string, mine: string[], theirs: string[]) {
  const g = pos(
    { leader, hand: [U], characters: mine, costArea: { active: 10, rested: 0 }, donDeck: 0 },
    { characters: theirs },
  );
  playFromHand(g, U);
  return g;
}
const go = (g: ReturnType<typeof game>) => {
  accept(g);
  payDon(g, 6, 'costRested');
};

describe('OP01-094 Kaido', () => {
  it('[On Play] DON!! −6 with an {Animal Kingdom Pirates} Leader: K.O.s every other Character on both sides', () => {
    const g = game(L4.kaido, [VN.c2, VN.c5], [VN.c4, VN.c6, VN.c1]);
    expect(kind(g)).toBe('optional');
    go(g);
    expect(chars(g, 'p1')).toEqual([U]);
    expect(chars(g, 'p2')).toEqual([]);
    expect(trash(g, 'p1').sort()).toEqual([VN.c2, VN.c5].sort());
    expect(trash(g, 'p2').sort()).toEqual([VN.c1, VN.c4, VN.c6].sort());
  });

  it('DON!! −6 returns 6 DON!! from the field to the DON!! deck', () => {
    const g = game(L4.kaido, [], [VN.c4]);
    go(g);
    expect(donDeckOf(g, 'p1')).toBe(6);
    expect(restedDon(g, 'p1')).toBe(4);
  });

  it('K.O.s rested and active Characters alike', () => {
    const g = game(
      L4.kaido,
      [{ card: VN.c2, rested: true } as never],
      [{ card: VN.c4, rested: true } as never, VN.c3],
    );
    go(g);
    expect(chars(g, 'p1')).toEqual([U]);
    expect(chars(g, 'p2')).toEqual([]);
  });

  it('"other than this Character": a second [Kaido] already on my field is K.O.’d, the new one stays', () => {
    const g = game(L4.kaido, [U], []);
    go(g);
    expect(chars(g, 'p1')).toEqual([U]);
    expect(trash(g, 'p1')).toEqual([U]);
  });

  it('the K.O.’d Characters’ [On K.O.] effects happen (my Zala draws 1)', () => {
    const g = pos(
      {
        leader: L4.kaido,
        hand: [U],
        characters: [C4.zala],
        deck: [VN.c3, VN.c2],
        costArea: { active: 10, rested: 0 },
        donDeck: 0,
      },
      {},
    );
    playFromHand(g, U);
    go(g);
    expect(hand(g, 'p1')).toEqual([VN.c3]);
  });

  it('declining the cost: nothing is K.O.’d and no DON!! is returned', () => {
    const g = game(L4.kaido, [VN.c2], [VN.c4]);
    decline(g);
    expect(chars(g, 'p1').sort()).toEqual([VN.c2, U].sort());
    expect(chars(g, 'p2')).toEqual([VN.c4]);
    expect(donDeckOf(g, 'p1')).toBe(0);
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('a Leader without the {Animal Kingdom Pirates} type: no Character is K.O.’d even if the cost is paid', () => {
    const g = game(L4.luffy, [VN.c2], [VN.c4]);
    if (kind(g) === 'optional') go(g);
    expect(chars(g, 'p1').sort()).toEqual([VN.c2, U].sort());
    expect(chars(g, 'p2')).toEqual([VN.c4]);
  });

  it('(Q&A) can be played with fewer than 8 DON!! on the field: here 10 are paid for, no condition on the play', () => {
    const g = pos({ leader: L4.kaido, hand: [U], costArea: { active: 10, rested: 0 } }, {});
    playFromHand(g, U);
    expect(chars(g, 'p1')).toEqual([U]);
    expect(at(g, 'p1', 'characters', U)).toBeTruthy();
  });

  it('an empty board is fine: paying the cost K.O.s nobody and Kaido stays', () => {
    const g = game(L4.kaido, [], []);
    go(g);
    expect(chars(g, 'p1')).toEqual([U]);
    expect(atMain(g, 'p1')).toBe(true);
  });
});
