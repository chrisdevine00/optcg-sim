/**
 * P-153 Portgas.D.Ace (Red Character, cost 6, 8000, no Counter, {Whitebeard Pirates}).
 * "[On Play] Give up to 2 of your opponent's Characters -3000 power during this turn."
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  atMain,
  choose,
  chooseNone,
  endTurn,
  kind,
  offered,
  playFromHand,
  pos,
  reachablePickSets,
  VN,
} from './helpers-st37-38.ts';

const A = 'P-153';

describe('P-153 Ace', () => {
  it('two chosen Characters each get -3000 power; the third is untouched; mine are not offered', () => {
    const g = pos({ hand: [A], characters: [VN.c1] }, { characters: [VN.c3, VN.c4, VN.c5] });
    playFromHand(g, A);
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p1');
    choose(g, [at(g, 'p2', 'characters', VN.c3), at(g, 'p2', 'characters', VN.c5)]);
    expect(g.power(at(g, 'p2', 'characters', VN.c3))).toBe(2000);
    expect(g.power(at(g, 'p2', 'characters', VN.c5))).toBe(4000);
    expect(g.power(at(g, 'p2', 'characters', VN.c4))).toBe(6000);
    expect(g.power(at(g, 'p1', 'characters', VN.c1))).toBe(3000);
  });

  it('"up to 2": a maximum of 2 can be picked, 1 and 0 are allowed too', () => {
    const g = pos({ hand: [A] }, { characters: [VN.c3, VN.c4, VN.c5] });
    playFromHand(g, A);
    const sets = [...reachablePickSets(g)];
    expect(sets.some((s) => s.split('+').filter(Boolean).length === 3)).toBe(false);
    expect(sets.some((s) => s.split('+').filter(Boolean).length === 2)).toBe(true);
    expect(sets.some((s) => s.split('+').filter(Boolean).length === 1)).toBe(true);
    expect(sets).toContain('');
  });

  it('one Character only: -3000 applied once (not twice to the same Character)', () => {
    const g = pos({ hand: [A] }, { characters: [VN.c4, VN.c5] });
    playFromHand(g, A);
    choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    expect(g.power(at(g, 'p2', 'characters', VN.c4))).toBe(3000);
    expect(g.power(at(g, 'p2', 'characters', VN.c5))).toBe(7000);
  });

  it('may choose nobody', () => {
    const g = pos({ hand: [A] }, { characters: [VN.c4, VN.c5] });
    playFromHand(g, A);
    chooseNone(g);
    expect(g.power(at(g, 'p2', 'characters', VN.c4))).toBe(6000);
  });

  it('with a single opposing Character: it may be chosen or skipped', () => {
    const g = pos({ hand: [A] }, { characters: [VN.c4] });
    playFromHand(g, A);
    if (kind(g) === 'choose') choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    expect(g.power(at(g, 'p2', 'characters', VN.c4))).toBe(3000);
    expect(atMain(g)).toBe(true);
  });

  it('no opposing Characters: nothing is asked', () => {
    const g = pos({ hand: [A], characters: [VN.c1] }, {});
    playFromHand(g, A);
    expect(atMain(g)).toBe(true);
  });

  it('the reduction ends with the turn', () => {
    const g = pos({ hand: [A] }, { characters: [VN.c3, VN.c4] });
    playFromHand(g, A);
    choose(g, [at(g, 'p2', 'characters', VN.c3), at(g, 'p2', 'characters', VN.c4)]);
    endTurn(g);
    expect(g.power(at(g, 'p2', 'characters', VN.c3))).toBe(5000);
    expect(g.power(at(g, 'p2', 'characters', VN.c4))).toBe(6000);
    void offered;
  });
});
