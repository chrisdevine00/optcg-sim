/**
 * P-004 Crocodile (Blue Character, cost 4, 5000, Counter +1000, <Special>, {Baroque Works}/{The Seven Warlords of the Sea}).
 * "[DON!! x1] This Character gains [Blocker]."
 * Official Q&A: after blocking, losing the DON!! does not make the attack revert to its original target.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  attack,
  blockers,
  chars,
  count,
  finish,
  hasKeyword,
  LD,
  theirs,
  trash,
  V,
} from './helpers-st0109-ind-g6.ts';

const C = 'P-004';

function defend(don: number, rested = false, attacker: string = V.c3) {
  const g = theirs(
    { leader: LD.luffy, characters: [{ card: C, don, rested }], life: [V.c1, V.c2, V.c3] },
    { leader: LD.luffy, characters: [attacker] },
  );
  attack(g, g.find('p2', 'characters', attacker), g.leader('p1'));
  return g;
}

describe('P-004 Crocodile', () => {
  it('with 1 DON!! it has [Blocker] and may block', () => {
    const g = defend(1);
    expect(hasKeyword(g, g.find('p1', 'characters', C), 'Blocker')).toBe(true);
    expect(blockers(g)).toEqual([g.find('p1', 'characters', C)]);
  });

  it('with no DON!! it cannot block', () => {
    const g = defend(0);
    expect(hasKeyword(g, g.find('p1', 'characters', C), 'Blocker')).toBe(false);
    expect(blockers(g)).toEqual([]);
  });

  it('with 2 DON!! it can block (x1 is a minimum)', () => {
    expect(blockers(defend(2))).toHaveLength(1);
  });

  it('a rested Crocodile cannot block even with DON!!', () => {
    expect(blockers(defend(1, true))).toEqual([]);
  });

  it('blocking redirects the attack: the Leader takes no damage and Crocodile is rested', () => {
    const g = defend(1, false, V.c2);
    const me = g.find('p1', 'characters', C);
    act(g, { type: 'block', blocker: me });
    finish(g);
    expect(count(g, 'p1', 'life')).toBe(3);
    expect(g.card(me).rested).toBe(true);
  });

  it('a blocker is K.O.d by a stronger 6000 attacker', () => {
    const g = defend(1, false, V.c4);
    act(g, { type: 'block', blocker: g.find('p1', 'characters', C) });
    finish(g);
    expect(chars(g, 'p1')).toEqual([]);
    expect(trash(g, 'p1')).toEqual([C]);
  });

  it('against an equal 5000 attacker the blocker is K.O.d (attacker power >= blocker power)', () => {
    const g = defend(1, false, V.c3);
    act(g, { type: 'block', blocker: g.find('p1', 'characters', C) });
    finish(g);
    expect(chars(g, 'p1')).toEqual([]);
  });

  it('it is a 5000 power cost 4 Character', () => {
    const g = defend(0);
    const c = g.card(g.find('p1', 'characters', C));
    expect(c.cost).toBe(4);
    expect(c.power).toBe(5000);
  });
});
