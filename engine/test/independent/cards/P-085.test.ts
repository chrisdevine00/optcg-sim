/**
 * P-085 Jewelry Bonney (Yellow Character, cost 5, 6000, Counter +1000, {Bonney Pirates}/{Supernovas}).
 * "[On Play] If your Leader has the "Supernovas" type and the number of your Life cards is equal to
 * or less than the number of your opponent's Life cards, add up to 1 of your opponent's Characters
 * with a cost of 4 or less to the top or bottom of the owner's Life cards face-up."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  atMain,
  chars,
  choose,
  chooseNone,
  kind,
  LD,
  offered,
  playFromHand,
  pos,
  times,
  VN,
} from './helpers-prest-ind-g1.ts';

const B = 'P-085';
const SUPERNOVAS: string = LD.luffy; // ST01-001: {Straw Hat Crew}/{Supernovas}
const NOT_SUPERNOVAS: string = LD.croc; // ST03-001: {Baroque Works}/{Seven Warlords}

function game(p1life: number, p2life: number, leader = SUPERNOVAS, p2chars = [VN.c4, VN.c5]) {
  return pos(
    { leader, hand: [B], life: times(p1life, VN.mohji) },
    { characters: p2chars, life: times(p2life, VN.c2) },
  );
}

describe('P-085 Jewelry Bonney', () => {
  it('equal Life and a Supernovas Leader: offers opponent Characters with cost 4 or less only', () => {
    const g = game(3, 3);
    playFromHand(g, B);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([VN.c4]);
  });

  it("moves the chosen Character to the top of the owner's Life, face-up", () => {
    const g = game(3, 3);
    playFromHand(g, B);
    choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    if (kind(g) === 'choose') act(g, { type: 'pick', choice: { option: 'top' } });
    expect(chars(g, 'p2')).toEqual([VN.c5]);
    const life = g.zone('p2', 'life');
    expect(life).toHaveLength(4);
    expect(life[0]!.card).toBe(VN.c4);
    expect(life[0]!.faceUp).toBe(true);
    expect(atMain(g)).toBe(true);
  });

  it("or to the bottom of the owner's Life, face-up", () => {
    const g = game(3, 3);
    playFromHand(g, B);
    choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    if (kind(g) === 'choose') act(g, { type: 'pick', choice: { option: 'bottom' } });
    const life = g.zone('p2', 'life');
    expect(life).toHaveLength(4);
    expect(life[3]!.card).toBe(VN.c4);
    expect(life[3]!.faceUp).toBe(true);
    expect(life[0]!.card).toBe(VN.c2);
  });

  it("my Life fewer than the opponent's also meets the condition", () => {
    const g = game(2, 4);
    playFromHand(g, B);
    expect(kind(g)).toBe('choose');
    choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    if (kind(g) === 'choose') act(g, { type: 'pick', choice: { option: 'top' } });
    expect(g.life('p2')).toBe(5);
  });

  it("my Life greater than the opponent's: nothing happens", () => {
    const g = game(4, 3);
    playFromHand(g, B);
    expect(kind(g)).toBe('main');
    expect(chars(g, 'p2')).toEqual([VN.c4, VN.c5]);
    expect(g.life('p2')).toBe(3);
  });

  it('Leader without the Supernovas type: nothing happens', () => {
    const g = game(3, 3, NOT_SUPERNOVAS);
    playFromHand(g, B);
    expect(kind(g)).toBe('main');
    expect(chars(g, 'p2')).toEqual([VN.c4, VN.c5]);
    expect(g.life('p2')).toBe(3);
  });

  it('"up to 1": may take nothing', () => {
    const g = game(3, 3);
    playFromHand(g, B);
    chooseNone(g);
    expect(chars(g, 'p2')).toEqual([VN.c4, VN.c5]);
    expect(g.life('p2')).toBe(3);
  });

  it('cost 4 is the boundary: a cost 5 Character is never offered', () => {
    const g = game(3, 3, SUPERNOVAS, [VN.c5]);
    playFromHand(g, B);
    expect(kind(g)).toBe('main');
    expect(chars(g, 'p2')).toEqual([VN.c5]);
  });
});
