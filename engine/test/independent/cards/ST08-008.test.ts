/**
 * ST08-008 Higuma (Black Character, cost 1, 2000, Counter +1000, {Mountain Bandits}).
 * "[On Play] Give up to 1 of your opponent's Characters -2 cost during this turn."
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  atMain,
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

const U = 'ST08-008';
const costOf = (g: ReturnType<typeof pos>, id: string) => g.card(id).cost;

describe('ST08-008 Higuma', () => {
  it('[On Play] gives an opponent Character -2 cost', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c4] });
    playFromHand(g, U);
    choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    expect(costOf(g, at(g, 'p2', 'characters', VN.c4))).toBe(2);
  });

  it('only opponent Characters are offered, not Higuma or your own', () => {
    const g = pos({ hand: [U], characters: [VN.c1] }, { characters: [VN.c3, VN.c4] });
    playFromHand(g, U);
    expect(offered(g)).toEqual([VN.c3, VN.c4].sort());
  });

  it('"up to 1": may choose nobody', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c4] });
    playFromHand(g, U);
    chooseNone(g);
    expect(costOf(g, at(g, 'p2', 'characters', VN.c4))).toBe(4);
    expect(atMain(g)).toBe(true);
  });

  it('only 1 Character is reduced, not both', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c4, VN.c5] });
    playFromHand(g, U);
    choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    expect(costOf(g, at(g, 'p2', 'characters', VN.c4))).toBe(2);
    expect(costOf(g, at(g, 'p2', 'characters', VN.c5))).toBe(5);
  });

  it('the reduction lasts only during this turn', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c4] });
    playFromHand(g, U);
    choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    endTurn(g);
    expect(costOf(g, at(g, 'p2', 'characters', VN.c4))).toBe(4);
  });

  it('a cost cannot go below 0: cost 1 -2 shows 0', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c1] });
    playFromHand(g, U);
    choose(g, [at(g, 'p2', 'characters', VN.c1)]);
    expect(costOf(g, at(g, 'p2', 'characters', VN.c1))).toBe(0);
  });

  it('with no opponent Characters nothing is asked', () => {
    const g = pos({ hand: [U] }, {});
    playFromHand(g, U);
    expect(kind(g)).toBe('main');
    expect(chars(g, 'p1')).toEqual([U]);
  });

  it('does not change power, only cost', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c4] });
    playFromHand(g, U);
    choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    expect(g.power(at(g, 'p2', 'characters', VN.c4))).toBe(6000);
  });

  it('Higuma stats: cost 1, 2000 power', () => {
    const g = pos({ hand: [U] }, {});
    playFromHand(g, U);
    const c = g.card(at(g, 'p1', 'characters', U));
    expect(c.cost).toBe(1);
    expect(c.power).toBe(2000);
  });
});
