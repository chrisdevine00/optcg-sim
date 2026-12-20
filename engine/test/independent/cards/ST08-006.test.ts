/**
 * ST08-006 Shirahoshi (Black Character, cost 4, 0 power, Counter +1000, {Merfolk}).
 * "[Blocker] [On Play] Give up to 1 of your opponent's Characters -4 cost during this turn."
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  atMain,
  attack,
  blockWith,
  chars,
  choose,
  chooseNone,
  endTurn,
  kind,
  offered,
  playFromHand,
  pos,
  VN,
} from './helpers-st0109-ind-g5.ts';

const U = 'ST08-006';
const costOf = (g: ReturnType<typeof pos>, id: string) => g.card(id).cost;

describe('ST08-006 Shirahoshi', () => {
  it('[On Play] gives an opponent Character -4 cost', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c6] });
    playFromHand(g, U);
    choose(g, [at(g, 'p2', 'characters', VN.c6)]);
    expect(costOf(g, at(g, 'p2', 'characters', VN.c6))).toBe(2);
  });

  it('only opponent Characters are offered', () => {
    const g = pos({ hand: [U], characters: [VN.c1] }, { characters: [VN.c4, VN.c5] });
    playFromHand(g, U);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([VN.c4, VN.c5].sort());
  });

  it('"up to 1": may choose nobody', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c4] });
    playFromHand(g, U);
    chooseNone(g);
    expect(costOf(g, at(g, 'p2', 'characters', VN.c4))).toBe(4);
    expect(atMain(g)).toBe(true);
  });

  it('only 1 Character is reduced', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c4, VN.c5] });
    playFromHand(g, U);
    choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    expect(costOf(g, at(g, 'p2', 'characters', VN.c5))).toBe(5);
  });

  it('the reduction lasts only this turn', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c6] });
    playFromHand(g, U);
    choose(g, [at(g, 'p2', 'characters', VN.c6)]);
    endTurn(g);
    expect(costOf(g, at(g, 'p2', 'characters', VN.c6))).toBe(6);
  });

  it('a cost cannot go below 0 (cost 3 with -4 shows 0)', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c3] });
    playFromHand(g, U);
    choose(g, [at(g, 'p2', 'characters', VN.c3)]);
    expect(costOf(g, at(g, 'p2', 'characters', VN.c3))).toBe(0);
  });

  it('no opponent Characters: nothing is asked', () => {
    const g = pos({ hand: [U] }, {});
    playFromHand(g, U);
    expect(atMain(g)).toBe(true);
    expect(chars(g, 'p1')).toEqual([U]);
  });

  it('[Blocker]: it can block an attack on the Leader, so the Leader loses no Life', () => {
    const g = pos({ characters: [U] }, { characters: [VN.c3] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c3), g.leader('p1'));
    expect(
      g.legal().some((a) => a.type === 'block' && a.blocker === at(g, 'p1', 'characters', U)),
    ).toBe(true);
    blockWith(g, at(g, 'p1', 'characters', U));
    expect(g.life('p1')).toBe(3);
  });

  it("with 0 power it is K.O.'d when it blocks a 5000 power attacker", () => {
    const g = pos({ characters: [U] }, { characters: [VN.c3] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c3), g.leader('p1'));
    blockWith(g, at(g, 'p1', 'characters', U));
    expect(chars(g, 'p1')).toEqual([]);
  });

  it('a rested Shirahoshi cannot block', () => {
    const g = pos({ characters: [{ card: U, rested: true }] }, { characters: [VN.c3] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c3), g.leader('p1'));
    expect(g.legal().some((a) => a.type === 'block' && a.blocker !== null)).toBe(false);
  });
});
