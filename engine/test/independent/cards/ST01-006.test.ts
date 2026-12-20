/**
 * ST01-006 Tony Tony.Chopper (Red Character, cost 1, 1000, no Counter, [Blocker]).
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  atMain,
  blockers,
  blockWith,
  chars,
  kind,
  pos,
  SH,
  theyHitLeader,
  VN,
} from './helpers-st0109-ind-g1.ts';

const C = 'ST01-006';

describe('ST01-006 Tony Tony.Chopper', () => {
  it('[Blocker]: is a legal blocker and the attack is redirected to him (Leader keeps all Life)', () => {
    const g = pos({ characters: [C] }, { characters: [VN.c1] }, 'p2');
    theyHitLeader(g, at(g, 'p2', 'characters', VN.c1));
    expect(kind(g)).toBe('block');
    expect(blockers(g)).toEqual([at(g, 'p1', 'characters', C)]);
    blockWith(g, at(g, 'p1', 'characters', C));
    expect(g.zone('p1', 'life')).toHaveLength(3);
    // 3000 attacker against 1000 Chopper: Chopper is K.O.'d.
    expect(chars(g, 'p1')).toEqual([]);
    expect(atMain(g, 'p2')).toBe(true);
  });

  it('blocking rests Chopper, and a rested Chopper cannot block', () => {
    const g = pos({ characters: [{ card: C, rested: true }] }, { characters: [VN.c1] }, 'p2');
    theyHitLeader(g, at(g, 'p2', 'characters', VN.c1));
    expect(blockers(g)).toEqual([]);
  });

  it('Chopper surviving a block (weak attacker) is rested afterwards', () => {
    const g = pos({ characters: [C, SH.robin] }, { characters: ['OP01-006'] }, 'p2');
    theyHitLeader(g, at(g, 'p2', 'characters', 'OP01-006'));
    blockWith(g, at(g, 'p1', 'characters', C));
    expect(chars(g, 'p1')).toContain(C);
    expect(g.card(at(g, 'p1', 'characters', C)).rested).toBe(true);
    expect(g.zone('p1', 'life')).toHaveLength(3);
  });
});
