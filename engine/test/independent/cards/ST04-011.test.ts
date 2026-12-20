/**
 * ST04-011 Black Maria (Character, Purple, cost 2, 2000, Counter +1000, {Animal Kingdom Pirates}).
 * "[Blocker]" (keyword only).
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  blockers,
  blockWith,
  chars,
  lifeCount,
  PW,
  pos,
  restedOf,
  theyAttack,
  VN,
} from './helpers-st0109-ind-g3.ts';

const U = 'ST04-011';

describe('ST04-011 Black Maria', () => {
  it('[Blocker]: offered as a blocker; the attack on the Leader is redirected and no Life is lost', () => {
    const g = pos({ characters: [U] }, { characters: [PW.p0] }, 'p2');
    theyAttack(g, at(g, 'p2', 'characters', PW.p0), g.leader('p1'));
    expect(blockers(g)).toEqual([at(g, 'p1', 'characters', U)]);
    blockWith(g, at(g, 'p1', 'characters', U));
    expect(lifeCount(g, 'p1')).toBe(3);
    expect(restedOf(g, at(g, 'p1', 'characters', U))).toBe(true);
  });

  it('a 2000 power Black Maria blocking a 3000 power attacker is K.O.d', () => {
    const g = pos({ characters: [U] }, { characters: [VN.c1] }, 'p2');
    theyAttack(g, at(g, 'p2', 'characters', VN.c1), g.leader('p1'));
    blockWith(g, at(g, 'p1', 'characters', U));
    expect(chars(g, 'p1')).toEqual([]);
  });

  it('a rested Black Maria cannot block', () => {
    const g = pos({ characters: [{ card: U, rested: true }] }, { characters: [VN.c1] }, 'p2');
    theyAttack(g, at(g, 'p2', 'characters', VN.c1), g.leader('p1'));
    expect(blockers(g)).toEqual([]);
  });
});
