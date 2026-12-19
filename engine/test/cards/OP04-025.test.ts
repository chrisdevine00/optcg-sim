/** OP04-025 Giolla. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  at,
  attackLeader,
  canPick,
  dec,
  decline,
  don,
  expectDecision,
  finishBattle,
  isRested,
  mk,
  none,
  oppAttacks,
  pick,
  V,
} from './helpers-op04g2.ts';

const ID = 'OP04-025';

describe('OP04-025 Giolla', () => {
  const attacked = (costArea = { active: 3, rested: 0 }) =>
    oppAttacks({ leader: 'ST03-001', characters: [ID], costArea }, [V.c4, V.c3, V.c5]);

  it("[On Your Opponent's Attack] (2): rests 2 DON!! and an opposing Character with a cost of 4 or less (4 yes, 5 no)", () => {
    const g = attacked();
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(don(g, 'p1')).toMatchObject({ active: 1, rested: 2 });
    expect(canPick(g, at(g, 'p2', 'characters', V.c3))).toBe(true);
    expect(canPick(g, at(g, 'p2', 'characters', V.c4))).toBe(true); // the attacker itself
    expect(canPick(g, at(g, 'p2', 'characters', V.c5))).toBe(false);
    expect(canPick(g, g.leader('p2'))).toBe(false);
    pick(g, [at(g, 'p2', 'characters', V.c3)]);
    expect(isRested(g, at(g, 'p2', 'characters', V.c3))).toBe(true);
    expect(isRested(g, at(g, 'p2', 'characters', V.c5))).toBe(false);
    expectDecision(g, 'block', 'p1');
  });

  it('may be declined: nothing is paid and nothing rests', () => {
    const g = attacked();
    decline(g);
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 0 });
    expect(isRested(g, at(g, 'p2', 'characters', V.c3))).toBe(false);
    expectDecision(g, 'block', 'p1');
  });

  it('"up to 1": the target may be skipped after the DON!! is paid', () => {
    const g = attacked();
    accept(g);
    none(g);
    expect(don(g, 'p1').rested).toBe(2);
    expect(isRested(g, at(g, 'p2', 'characters', V.c3))).toBe(false);
  });

  it('with 1 active DON!! the cost of 2 cannot be paid', () => {
    const g = attacked({ active: 1, rested: 2 });
    if (dec(g)?.kind === 'optional') {
      expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
      decline(g);
    }
    expect(isRested(g, at(g, 'p2', 'characters', V.c3))).toBe(false);
  });

  it('is not Once Per Turn: it can fire on a second attack', () => {
    const g = attacked({ active: 4, rested: 0 });
    accept(g);
    pick(g, [at(g, 'p2', 'characters', V.c3)]);
    finishBattle(g);
    // p2's attacker is rested; attack again with the Character that was not rested.
    g.act({ type: 'attack', attacker: at(g, 'p2', 'characters', V.c5), target: g.leader('p1') });
    expectDecision(g, 'optional', 'p1');
  });

  it('must not fire on your own attack', () => {
    const g = mk({ characters: [ID, V.c4] }, { characters: [V.c3] });
    attackLeader(g, at(g, 'p1', 'characters', V.c4));
    expect(dec(g)?.kind).toBe('block');
    expect(don(g, 'p1').rested).toBe(0);
  });
});
