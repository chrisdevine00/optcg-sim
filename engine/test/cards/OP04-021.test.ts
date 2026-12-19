/** OP04-021 Viola. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  at,
  attackLeader,
  decline,
  dec,
  don,
  expectDecision,
  mk,
  oppAttacks,
  V,
} from './helpers-op04g2.ts';

const ID = 'OP04-021';

describe('OP04-021 Viola', () => {
  const attacked = (p1costArea = { active: 3, rested: 0 }) =>
    oppAttacks({ leader: 'ST03-001', characters: [ID], costArea: p1costArea }, [V.c4]);

  it("[On Your Opponent's Attack] (2): rests 2 of your DON!! and up to 1 of your opponent's DON!!", () => {
    const g = attacked();
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(don(g, 'p1')).toMatchObject({ active: 1, rested: 2 });
    g.act({ type: 'pick', choice: { from: 'costActive' } });
    expect(don(g, 'p2')).toMatchObject({ active: 4, rested: 1 });
  });

  it('may be declined: nothing is paid and no DON!! is rested', () => {
    const g = attacked();
    decline(g);
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 0 });
    expect(don(g, 'p2').rested).toBe(0);
    expectDecision(g, 'block', 'p1');
  });

  it('"up to 1": the DON!! may be skipped after the cost is paid', () => {
    const g = attacked();
    accept(g);
    g.act({ type: 'done' });
    expect(don(g, 'p1').rested).toBe(2);
    expect(don(g, 'p2').rested).toBe(0);
  });

  it('with only 1 active DON!! the cost of 2 cannot be paid', () => {
    const g = attacked({ active: 1, rested: 2 });
    if (dec(g)?.kind === 'optional') {
      expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
      decline(g);
    }
    expect(don(g, 'p2').rested).toBe(0);
  });

  it('must not fire on your own attack', () => {
    const g = mk({ characters: [ID, V.c4] }, {});
    attackLeader(g, at(g, 'p1', 'characters', V.c4));
    expect(dec(g)?.kind).toBe('block');
    expect(don(g, 'p1').rested).toBe(0);
  });
});
