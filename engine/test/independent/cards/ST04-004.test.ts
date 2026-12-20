/**
 * ST04-004 King (Character, Purple, cost 6, 7000, {Animal Kingdom Pirates}).
 * "[On Play] DON!! −1: K.O. up to 1 of your opponent's Characters with a cost of 4 or less."
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  chars,
  choices,
  choose,
  chooseNone,
  decline,
  donOf,
  kind,
  payCost,
  playFromHand,
  pos,
  run,
  trash,
  VN,
} from './helpers-st0109-ind-g3.ts';

const U = 'ST04-004';
const game = (p2chars: string[], p1: Record<string, unknown> = {}) =>
  pos({ hand: [U], ...p1 }, { characters: p2chars });

describe('ST04-004 King', () => {
  it('pays DON!! −1 and K.O.s a cost 4 Character (the boundary)', () => {
    const g = game([VN.c4, VN.c2]);
    playFromHand(g, U);
    payCost(g, 1);
    choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    expect(chars(g, 'p2')).toEqual([VN.c2]);
    expect(trash(g, 'p2')).toEqual([VN.c4]);
    expect(donOf(g, 'p1')).toMatchObject({ deck: 1, active: 3, rested: 6 });
  });

  it('does not offer a cost 5 Character', () => {
    const g = game([VN.c5, VN.c3]);
    playFromHand(g, U);
    payCost(g, 1);
    expect(choices(g)).toEqual([at(g, 'p2', 'characters', VN.c3)]);
  });

  it('only cost 5+ Characters: nothing can be K.O.d', () => {
    const g = game([VN.c5, VN.c6]);
    playFromHand(g, U);
    payCost(g, 1);
    run(g);
    expect(chars(g, 'p2')).toEqual([VN.c5, VN.c6].sort());
  });

  it('"up to 1": may K.O. nothing, the DON!! is still returned', () => {
    const g = game([VN.c3]);
    playFromHand(g, U);
    payCost(g, 1);
    chooseNone(g);
    expect(chars(g, 'p2')).toEqual([VN.c3]);
    expect(donOf(g, 'p1').deck).toBe(1);
  });

  it('the DON!! cost may be declined: no K.O. and no DON!! returned', () => {
    const g = game([VN.c3]);
    playFromHand(g, U);
    expect(kind(g)).toBe('optional');
    decline(g);
    expect(chars(g, 'p2')).toEqual([VN.c3]);
    expect(donOf(g, 'p1').deck).toBe(0);
  });

  it('only opponent Characters are offered (not my own, not either Leader)', () => {
    const g = game([VN.c3], { characters: [VN.c2] });
    playFromHand(g, U);
    payCost(g, 1);
    expect(choices(g)).toEqual([at(g, 'p2', 'characters', VN.c3)]);
  });

  it('DON!! −1 may return a rested DON!!', () => {
    const g = game([VN.c3]);
    playFromHand(g, U);
    payCost(g, 1, 'costRested');
    expect(donOf(g, 'p1')).toMatchObject({ deck: 1, active: 4, rested: 5 });
  });

  it('DON!! −1 may return a DON!! given to a Character', () => {
    const g = game([VN.c3], {
      characters: [{ card: VN.c1, don: 1 }],
      costArea: { active: 9, rested: 0 },
    });
    const holder = at(g, 'p1', 'characters', VN.c1);
    playFromHand(g, U);
    payCost(g, 1, 'given', holder);
    expect(donOf(g, 'p1')).toMatchObject({ deck: 1, given: 0 });
  });
});
