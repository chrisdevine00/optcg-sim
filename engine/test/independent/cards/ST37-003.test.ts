/**
 * ST37-003 Sanji (Red Character, cost 2, 3000, Counter +2000, {Alabasta}/{Straw Hat Crew}).
 * "[On Play] If your Leader has the {Alabasta} type, K.O. up to 1 of your opponent's Characters
 *  with 4000 base power or less."
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  atMain,
  chars,
  choose,
  chooseNone,
  hand,
  kind,
  LD,
  offered,
  playFromHand,
  pos,
  SHRINK,
  VN,
} from './helpers-st37-38.ts';

const S = 'ST37-003';

describe('ST37-003 Sanji', () => {
  it('Alabasta Leader: offers opponent Characters with 4000 base power or less (4000 yes, 5000 no)', () => {
    const g = pos({ leader: LD.vivi, hand: [S] }, { characters: [VN.c1, VN.c2, VN.c3] });
    playFromHand(g, S);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([VN.c1, VN.c2].sort());
  });

  it('K.O.s the chosen Character; Sanji stays on the field', () => {
    const g = pos({ leader: LD.vivi, hand: [S] }, { characters: [VN.c1, VN.c2] });
    playFromHand(g, S);
    choose(g, [at(g, 'p2', 'characters', VN.c2)]);
    expect(chars(g, 'p2')).toEqual([VN.c1]);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([VN.c2]);
    expect(chars(g, 'p1')).toEqual([S]);
  });

  it('"up to 1": may K.O. nothing', () => {
    const g = pos({ leader: LD.vivi, hand: [S] }, { characters: [VN.c1] });
    playFromHand(g, S);
    chooseNone(g);
    expect(chars(g, 'p2')).toEqual([VN.c1]);
  });

  it('non-Alabasta Leader: no effect, nothing is asked', () => {
    const g = pos({ leader: LD.luffy, hand: [S] }, { characters: [VN.c1] });
    playFromHand(g, S);
    expect(atMain(g)).toBe(true);
    expect(chars(g, 'p2')).toEqual([VN.c1]);
  });

  it('no Character with 4000 base power or less: nothing is asked', () => {
    const g = pos({ leader: LD.vivi, hand: [S] }, { characters: [VN.c3, VN.c4] });
    playFromHand(g, S);
    expect(atMain(g)).toBe(true);
    expect(chars(g, 'p2')).toHaveLength(2);
  });

  it('uses BASE power: a 5000 Character shrunk to 2000 this turn is still not a legal target', () => {
    const g = pos({ leader: LD.vivi, hand: [SHRINK.power3000, S] }, { characters: [VN.c3] });
    playFromHand(g, SHRINK.power3000);
    // Otama: -3000 on up to 1 of the opponent's Characters (the only one: applied without a prompt).
    if (kind(g) === 'choose') choose(g, [at(g, 'p2', 'characters', VN.c3)]);
    expect(g.power(at(g, 'p2', 'characters', VN.c3))).toBe(2000);
    expect(hand(g)).toEqual([S]);
    playFromHand(g, S);
    expect(atMain(g)).toBe(true);
    expect(chars(g, 'p2')).toEqual([VN.c3]);
  });
});
