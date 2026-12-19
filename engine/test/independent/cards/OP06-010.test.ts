/**
 * OP06-010 Douglas Bullet (Red Character, cost 6, 7000, Counter +1000, {FILM}/{The Pirates Fest}).
 * "If your Leader has the "FILM" type, this Character gains [Blocker]."
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  attack,
  blockers,
  kw,
  LEADER,
  NF,
  pos,
} from './helpers-op06-ind-g1.ts';

const BULLET = 'OP06-010';

describe('OP06-010 Douglas Bullet', () => {
  it('Leader with {FILM} (Uta): gains [Blocker]', () => {
    const g = pos({ leader: LEADER.uta, characters: [BULLET] });
    expect(kw(g, at(g, 'p1', 'characters', BULLET))).toContain('Blocker');
  });

  it('Leader with several types including {FILM} (Shanks): gains [Blocker]', () => {
    const g = pos({ leader: LEADER.shanks, characters: [BULLET] });
    expect(kw(g, at(g, 'p1', 'characters', BULLET))).toContain('Blocker');
  });

  it('Leader without {FILM} (Luffy): no [Blocker]', () => {
    const g = pos({ leader: LEADER.luffy, characters: [BULLET] });
    expect(kw(g, at(g, 'p1', 'characters', BULLET))).not.toContain('Blocker');
  });

  it('Leader of another colour and type (Hody Jones) does not give [Blocker]', () => {
    const g = pos({ leader: LEADER.hody, characters: [BULLET] });
    expect(kw(g, at(g, 'p1', 'characters', BULLET))).not.toContain('Blocker');
  });

  it('with a {FILM} Leader it can actually be declared as a blocker', () => {
    const g = pos({ leader: LEADER.uta, characters: [BULLET] }, { characters: [NF.p5000] }, 'p2');
    attack(g, at(g, 'p2', 'characters', NF.p5000), g.leader('p1'));
    expect(blockers(g)).toEqual([at(g, 'p1', 'characters', BULLET)]);
  });

  it('with a non-FILM Leader it cannot block', () => {
    const g = pos({ leader: LEADER.luffy, characters: [BULLET] }, { characters: [NF.p5000] }, 'p2');
    attack(g, at(g, 'p2', 'characters', NF.p5000), g.leader('p1'));
    expect(blockers(g)).toEqual([]);
  });

  it('a {FILM} Character that is not the Leader does not count: Bullet itself and another FILM Character give nothing', () => {
    const g = pos({ leader: LEADER.luffy, characters: [BULLET, 'P-015'] });
    expect(kw(g, at(g, 'p1', 'characters', BULLET))).not.toContain('Blocker');
  });

  it('an opposing {FILM} Leader does not count: only my own Leader matters', () => {
    const g = pos({ leader: LEADER.luffy, characters: [BULLET] }, { leader: LEADER.shanks });
    expect(kw(g, at(g, 'p1', 'characters', BULLET))).not.toContain('Blocker');
  });

  it('a rested Bullet with a {FILM} Leader cannot block (a rested card cannot use [Blocker])', () => {
    const g = pos(
      { leader: LEADER.uta, characters: [{ card: BULLET, rested: true }] },
      { characters: [NF.p5000] },
      'p2',
    );
    attack(g, at(g, 'p2', 'characters', NF.p5000), g.leader('p1'));
    expect(blockers(g)).toEqual([]);
  });
});
