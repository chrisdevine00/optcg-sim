/**
 * ST02-004 Capone"Gang"Bege (Green Character, cost 1, 1000, no Counter, [Blocker]).
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  atMain,
  blockers,
  blockWith,
  chars,
  endBattle,
  kind,
  passBlock,
  pos,
  theyHitLeader,
  VN,
} from './helpers-st0109-ind-g1.ts';

const B = 'ST02-004';

describe('ST02-004 Capone"Gang"Bege', () => {
  it('[Blocker]: may block an attack on my Leader, which then takes no damage', () => {
    const g = pos({ characters: [B] }, { characters: [VN.c1] }, 'p2');
    theyHitLeader(g, at(g, 'p2', 'characters', VN.c1));
    expect(kind(g)).toBe('block');
    expect(blockers(g)).toEqual([at(g, 'p1', 'characters', B)]);
    blockWith(g, at(g, 'p1', 'characters', B));
    expect(g.zone('p1', 'life')).toHaveLength(3);
    expect(chars(g, 'p1')).toEqual([]);
    expect(atMain(g, 'p2')).toBe(true);
  });

  it('is rested by blocking and a rested Bege is not offered as a blocker', () => {
    const g = pos({ characters: [{ card: B, rested: true }] }, { characters: [VN.c1] }, 'p2');
    theyHitLeader(g, at(g, 'p2', 'characters', VN.c1));
    expect(blockers(g)).toEqual([]);
  });

  it('may also decline to block: a 6000 attacker then hits my 5000 Leader for 1 Life', () => {
    const g = pos({ characters: [B] }, { characters: [VN.c4] }, 'p2');
    theyHitLeader(g, at(g, 'p2', 'characters', VN.c4));
    expect(blockers(g)).toHaveLength(1);
    passBlock(g);
    endBattle(g);
    expect(g.zone('p1', 'life')).toHaveLength(2);
    expect(chars(g, 'p1')).toEqual([B]);
  });
});
