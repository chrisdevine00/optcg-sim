/**
 * ST05-004 Uta (Character, Purple, cost 4, 5000, Counter +1000, {FILM}).
 * "[Blocker] [On Block] DON!! −1: Rest up to 1 of your opponent's Characters with a cost of 5 or less."
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  blockWith,
  choices,
  choose,
  chooseNone,
  decline,
  donOf,
  kind,
  payCost,
  pos,
  restedOf,
  theyAttack,
  VN,
  act,
  lifeCount,
} from './helpers-st0109-ind-g3.ts';

const U = 'ST05-004';
const PWR3 = VN.c3;

/** p2's 5000 attacker (c3) attacks the Leader; p1 blocks with Uta; stops at Uta's [On Block]. */
function blocked(extra: string[]) {
  const g = pos({ characters: [U] }, { characters: [PWR3, ...extra] }, 'p2');
  theyAttack(g, at(g, 'p2', 'characters', PWR3), g.leader('p1'));
  act(g, { type: 'block', blocker: at(g, 'p1', 'characters', U) });
  return g;
}

describe('ST05-004 Uta', () => {
  it('[Blocker]: blocking redirects the attack, no Life is lost', () => {
    const g = blocked([VN.c5]);
    expect(kind(g)).toBe('optional');
    decline(g);
    for (let i = 0; i < 4 && kind(g) === 'counter'; i++) act(g, { type: 'endCounter' });
    expect(lifeCount(g, 'p1')).toBe(3);
  });

  it('[On Block]: pay DON!! −1 and rest a cost 5 Character (the boundary)', () => {
    const g = blocked([VN.c5, VN.c2]);
    payCost(g, 1);
    choose(g, [at(g, 'p2', 'characters', VN.c5)]);
    expect(restedOf(g, at(g, 'p2', 'characters', VN.c5))).toBe(true);
    expect(restedOf(g, at(g, 'p2', 'characters', VN.c2))).toBe(false);
    expect(donOf(g, 'p1')).toMatchObject({ deck: 1, active: 9 });
  });

  it('does not offer a cost 6 Character', () => {
    const g = blocked([VN.c6, VN.c4]);
    payCost(g, 1);
    const offeredCards = choices(g).map((i) => g.card(i).card);
    expect(offeredCards).toContain(VN.c4);
    expect(offeredCards).not.toContain(VN.c6);
  });

  it('only opponent Characters are offered', () => {
    const g = pos({ characters: [U, VN.c2] }, { characters: [PWR3, VN.c4] }, 'p2');
    theyAttack(g, at(g, 'p2', 'characters', PWR3), g.leader('p1'));
    act(g, { type: 'block', blocker: at(g, 'p1', 'characters', U) });
    payCost(g, 1);
    expect(choices(g).map((i) => g.card(i).owner ?? null)).not.toContain('p1');
    expect(choices(g)).not.toContain(at(g, 'p1', 'characters', VN.c2));
  });

  it('"up to 1": may rest nothing; the DON!! is still returned', () => {
    const g = blocked([VN.c4]);
    payCost(g, 1);
    chooseNone(g);
    expect(restedOf(g, at(g, 'p2', 'characters', VN.c4))).toBe(false);
    expect(donOf(g, 'p1').deck).toBe(1);
  });

  it('the DON!! cost may be declined: no Character is rested', () => {
    const g = blocked([VN.c4]);
    decline(g);
    expect(restedOf(g, at(g, 'p2', 'characters', VN.c4))).toBe(false);
    expect(donOf(g, 'p1').deck).toBe(0);
  });

  it('Uta is rested by blocking', () => {
    const g = blocked([VN.c4]);
    decline(g);
    expect(restedOf(g, at(g, 'p1', 'characters', U))).toBe(true);
  });

  it('no [On Block] is offered when Uta does not block', () => {
    const g = pos({ characters: [U] }, { characters: [PWR3] }, 'p2');
    theyAttack(g, at(g, 'p2', 'characters', PWR3), g.leader('p1'));
    act(g, { type: 'block', blocker: null });
    expect(kind(g)).not.toBe('optional');
    void blockWith;
  });
});
