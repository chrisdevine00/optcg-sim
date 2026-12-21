/**
 * P-140 Monkey.D.Luffy (Red Character, cost 7, 8000, no Counter, {Straw Hat Crew}).
 * "[Blocker]
 *  [On Play] Give up to 2 rested DON!! cards to your Leader or 1 of your Characters."
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  attack,
  blockers,
  choose,
  donOf,
  kind,
  optionChoices,
  pickCount,
  playFromHand,
  pos,
  VN,
} from './helpers-prest-ind-g2.ts';

const U = 'P-140';

/** p1 has 10 active DON!!; playing Luffy (cost 7) leaves 3 active and 7 rested. */
function played(extra: string[] = []) {
  const g = pos({ hand: [U], characters: extra });
  playFromHand(g, U);
  return g;
}

describe('P-140 Monkey.D.Luffy', () => {
  it('[Blocker]: it can block an attack on my Leader', () => {
    const g = pos({ characters: [U] }, { characters: [VN.c3] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c3), g.leader('p1'));
    expect(blockers(g)).toEqual([at(g, 'p1', 'characters', U)]);
  });

  it('[On Play] asks how many (2, 1 or none) before the target', () => {
    const g = played();
    expect(kind(g)).toBe('choose');
    expect(optionChoices(g).sort()).toEqual(['0', '1', '2']);
  });

  it('2 DON!! to my Leader: Leader has 2 given, rested 7 -> 5, active stays 3', () => {
    const g = played();
    pickCount(g, 2);
    choose(g, [g.leader('p1')]);
    expect(g.card(g.leader('p1')).don).toBe(2);
    expect(donOf(g, 'p1')).toMatchObject({ active: 3, rested: 5, given: 2 });
  });

  it('both DON!! go to the same Character (it is "1 of your Characters"): 5000 + 2 x 1000 = 7000', () => {
    const g = played([VN.c3]);
    pickCount(g, 2);
    choose(g, [at(g, 'p1', 'characters', VN.c3)]);
    const c = at(g, 'p1', 'characters', VN.c3);
    expect(g.card(c).don).toBe(2);
    expect(g.power(c)).toBe(7000);
    expect(g.card(g.leader('p1')).don).toBe(0);
  });

  it('count 1: only one DON!! is given', () => {
    const g = played();
    pickCount(g, 1);
    choose(g, [g.leader('p1')]);
    expect(donOf(g, 'p1')).toMatchObject({ rested: 6, given: 1 });
  });

  it('"up to 2": choosing none gives nothing', () => {
    const g = played();
    pickCount(g, 0);
    expect(donOf(g, 'p1')).toMatchObject({ active: 3, rested: 7, given: 0 });
    expect(kind(g)).toBe('main');
  });

  it('may give to Luffy himself', () => {
    const g = played();
    pickCount(g, 2);
    choose(g, [at(g, 'p1', 'characters', U)]);
    expect(g.card(at(g, 'p1', 'characters', U)).don).toBe(2);
  });

  it('the DON!! are taken from the rested ones: active DON!! are not touched', () => {
    const g = played();
    pickCount(g, 2);
    choose(g, [g.leader('p1')]);
    expect(donOf(g, 'p1').active).toBe(3);
  });
});
