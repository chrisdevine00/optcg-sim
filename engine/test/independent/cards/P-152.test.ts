/**
 * P-152 Edward.Newgate (Red Character, cost 10, 12000, no Counter, {The Four Emperors}/{Whitebeard Pirates}).
 * "[On Play] Your Leader and all of your Characters gain +2000 power during this turn. Then, K.O. up
 *  to 1 of your opponent's Characters with 3000 power or less."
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
  trash,
  VN,
} from './helpers-st37-38.ts';

const N = 'P-152';

describe('P-152 Newgate', () => {
  it("Leader, every Character of mine (Newgate included) gets +2000; the opponent's do not", () => {
    const g = pos({ hand: [N], characters: [VN.c1, VN.c3] }, { characters: [VN.c4] });
    playFromHand(g, N);
    expect(g.power(g.leader('p1'))).toBe(7000);
    expect(g.power(at(g, 'p1', 'characters', VN.c1))).toBe(5000);
    expect(g.power(at(g, 'p1', 'characters', VN.c3))).toBe(7000);
    expect(g.power(at(g, 'p1', 'characters', N))).toBe(14000);
    expect(g.power(g.leader('p2'))).toBe(5000);
    expect(g.power(at(g, 'p2', 'characters', VN.c4))).toBe(6000);
  });

  it('then K.O.s an opposing Character with 3000 power or less (3000 yes, 4000 no)', () => {
    const g = pos({ hand: [N] }, { characters: [VN.c1, VN.c2, VN.c3] });
    playFromHand(g, N);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([VN.c1]);
    choose(g, [at(g, 'p2', 'characters', VN.c1)]);
    expect(chars(g, 'p2').sort()).toEqual([VN.c2, VN.c3].sort());
    expect(trash(g, 'p2')).toEqual([VN.c1]);
  });

  it('the +2000 stays even if no K.O. is made ("up to 1")', () => {
    const g = pos({ hand: [N] }, { characters: [VN.c1] });
    playFromHand(g, N);
    chooseNone(g);
    expect(chars(g, 'p2')).toEqual([VN.c1]);
    expect(g.power(g.leader('p1'))).toBe(7000);
  });

  it('no target with 3000 or less: the boost still applies and nothing is asked', () => {
    const g = pos({ hand: [N] }, { characters: [VN.c2, VN.c4] });
    playFromHand(g, N);
    expect(atMain(g)).toBe(true);
    expect(g.power(g.leader('p1'))).toBe(7000);
  });

  it('the boost ends with the turn', () => {
    const g = pos({ hand: [N], characters: [VN.c3] }, {});
    playFromHand(g, N);
    endTurn(g);
    expect(atMain(g, 'p2')).toBe(true);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(g.power(at(g, 'p1', 'characters', VN.c3))).toBe(5000);
    expect(g.power(at(g, 'p1', 'characters', N))).toBe(12000);
  });
});
