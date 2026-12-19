/** OP05-029 Donquixote Doflamingo (7 cost). */
import { describe, expect, it } from 'vitest';
import {
  accept,
  attackLeader,
  canPick,
  mk,
  decline,
  don,
  expectDecision,
  finishBattle,
  isRested,
  p2Attacks,
  pick,
  rested,
  V,
  at,
  dec,
  none,
} from './helpers-op05g2.ts';

const ID = 'OP05-029';

describe('OP05-029 Donquixote Doflamingo', () => {
  const attacked = (costArea = { active: 3, rested: 0 }) =>
    p2Attacks({ leader: 'ST01-001', characters: [ID], costArea }, V.c4, [
      V.c4,
      V.c6,
      V.c7,
      rested(V.c1),
    ]);

  it("[On Your Opponent's Attack] [Once Per Turn]: rest 1 DON!!: rest up to 1 opponent Character with a cost of 6 or less", () => {
    const g = attacked();
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 1 });
    expect(canPick(g, at(g, 'p2', 'characters', V.c6))).toBe(true);
    expect(canPick(g, at(g, 'p2', 'characters', V.c7))).toBe(false); // cost 7
    pick(g, [at(g, 'p2', 'characters', V.c6)]);
    expect(isRested(g, at(g, 'p2', 'characters', V.c6))).toBe(true);
    expect(isRested(g, at(g, 'p2', 'characters', V.c7))).toBe(false);
  });

  it('may be declined: nothing is paid and nothing rests', () => {
    const g = attacked();
    decline(g);
    expect(don(g, 'p1').rested).toBe(0);
    expect(isRested(g, at(g, 'p2', 'characters', V.c6))).toBe(false);
    expectDecision(g, 'block', 'p1');
  });

  it('"up to 1": the target may be skipped after the DON!! is paid', () => {
    const g = attacked();
    accept(g);
    none(g);
    expect(don(g, 'p1').rested).toBe(1);
    expect(isRested(g, at(g, 'p2', 'characters', V.c6))).toBe(false);
  });

  it('is Once Per Turn', () => {
    const g = attacked();
    accept(g);
    pick(g, [at(g, 'p2', 'characters', V.c6)]);
    finishBattle(g);
    g.act({ type: 'attack', attacker: at(g, 'p2', 'characters', V.c7), target: g.leader('p1') });
    expect(dec(g)?.kind).toBe('block');
  });

  it('with no active DON!! the cost cannot be paid', () => {
    const g = attacked({ active: 0, rested: 3 });
    if (dec(g)?.kind === 'optional') {
      expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
      decline(g);
    }
    expect(isRested(g, at(g, 'p2', 'characters', V.c6))).toBe(false);
  });

  it('must not fire on your own attack', () => {
    const g = mk({ characters: [ID, V.c4] }, { characters: [rested(V.c3)] });
    attackLeader(g, at(g, 'p1', 'characters', V.c4));
    expect(dec(g)?.kind).toBe('block');
    expect(don(g, 'p1').rested).toBe(0);
  });
});
