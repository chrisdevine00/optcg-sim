/**
 * P-026 Morgan (Black Character, cost 4, 5000, Counter +1000, {Navy}).
 * "[When Attacking] Give up to 1 of your opponent's Characters −3 cost during this turn."
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  attackLeader,
  atMain,
  choose,
  chooseNone,
  endBattle,
  endTurn,
  kind,
  offered,
  playFromHand,
  pos,
  VN,
} from './helpers-st0109-ind-g7.ts';

const M = 'P-026';

function swing(own: string[], opp: Parameters<typeof pos>[1]) {
  const g = pos({ characters: [M, ...own] }, opp);
  attackLeader(g, at(g, 'p1', 'characters', M));
  return g;
}

describe('P-026 Morgan', () => {
  it('[When Attacking] offers opponent Characters only', () => {
    const g = swing([VN.c1], { characters: [VN.c3, VN.c5] });
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([VN.c3, VN.c5].sort());
  });

  it('the chosen Character gets -3 cost (5 -> 2), others unchanged', () => {
    const g = swing([], { characters: [VN.c5, VN.c4] });
    choose(g, [at(g, 'p2', 'characters', VN.c5)]);
    expect(g.card(at(g, 'p2', 'characters', VN.c5)).cost).toBe(2);
    expect(g.card(at(g, 'p2', 'characters', VN.c4)).cost).toBe(4);
    expect(kind(g)).toBe('block');
  });

  it('cost does not go below 0 (a cost 2 Character is reduced to 0)', () => {
    const g = swing([], { characters: [VN.c2] });
    choose(g, [at(g, 'p2', 'characters', VN.c2)]);
    expect(g.card(at(g, 'p2', 'characters', VN.c2)).cost).toBe(0);
  });

  it('"up to 1": may choose nothing', () => {
    const g = swing([], { characters: [VN.c5] });
    chooseNone(g);
    expect(g.card(at(g, 'p2', 'characters', VN.c5)).cost).toBe(5);
  });

  it('it is not an [On Play]: playing Morgan does not ask for a target', () => {
    const g = pos({ hand: [M] }, { characters: [VN.c5] });
    playFromHand(g, M);
    expect(atMain(g, 'p1')).toBe(true);
    expect(g.card(at(g, 'p2', 'characters', VN.c5)).cost).toBe(5);
  });

  it('no opponent Character: nothing is asked when attacking', () => {
    const g = swing([], {});
    expect(kind(g)).toBe('block');
    endBattle(g);
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('only one Character is affected', () => {
    const g = swing([], { characters: [VN.c5, VN.c5] });
    choose(g, [at(g, 'p2', 'characters', VN.c5, 0)]);
    expect(g.card(at(g, 'p2', 'characters', VN.c5, 0)).cost).toBe(2);
    expect(g.card(at(g, 'p2', 'characters', VN.c5, 1)).cost).toBe(5);
  });

  it('the reduction ends with the turn', () => {
    const g = swing([], { characters: [VN.c5] });
    choose(g, [at(g, 'p2', 'characters', VN.c5)]);
    endBattle(g);
    endTurn(g);
    expect(g.card(at(g, 'p2', 'characters', VN.c5)).cost).toBe(5);
  });

  it('the opponent Leader is never offered', () => {
    const g = swing([], { characters: [VN.c5] });
    expect(offered(g)).toEqual([VN.c5]);
  });
});
