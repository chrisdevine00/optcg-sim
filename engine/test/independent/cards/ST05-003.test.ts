/**
 * ST05-003 Ann (Character, Purple, cost 2, 3000, {FILM}/{The Pirates Fest}).
 * "[Blocker]" (keyword only).
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  blockers,
  blockWith,
  chars,
  lifeCount,
  pos,
  PW,
  restedOf,
  theyAttack,
  VN,
} from './helpers-st0109-ind-g3.ts';

const U = 'ST05-003';

describe('ST05-003 Ann', () => {
  it('[Blocker]: redirects the attack on the Leader to Ann (she survives a 0 power attacker)', () => {
    const g = pos({ characters: [U] }, { characters: [PW.p0] }, 'p2');
    theyAttack(g, at(g, 'p2', 'characters', PW.p0), g.leader('p1'));
    expect(blockers(g)).toEqual([at(g, 'p1', 'characters', U)]);
    blockWith(g, at(g, 'p1', 'characters', U));
    expect(lifeCount(g, 'p1')).toBe(3);
    expect(restedOf(g, at(g, 'p1', 'characters', U))).toBe(true);
  });

  it('Ann (3000) blocking a 5000 attacker is K.O.d', () => {
    const g = pos({ characters: [U] }, { characters: [VN.c3] }, 'p2');
    theyAttack(g, at(g, 'p2', 'characters', VN.c3), g.leader('p1'));
    blockWith(g, at(g, 'p1', 'characters', U));
    expect(chars(g, 'p1')).toEqual([]);
    expect(lifeCount(g, 'p1')).toBe(3);
  });

  it('a rested Ann cannot block', () => {
    const g = pos({ characters: [{ card: U, rested: true }] }, { characters: [VN.c3] }, 'p2');
    theyAttack(g, at(g, 'p2', 'characters', VN.c3), g.leader('p1'));
    expect(blockers(g)).toEqual([]);
  });
});
