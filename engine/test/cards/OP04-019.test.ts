/** OP04-019 Donquixote Doflamingo (Leader). */
import { describe, expect, it } from 'vitest';
import { addMost, dec, expectDecision, don, V } from './helpers.ts';
import { mk } from './helpers-a09g1.ts';

const ID = 'OP04-019';
const start = (p1: object = {}) => mk({ leader: ID, characters: [V.c3], ...p1 });

describe('OP04-019 Donquixote Doflamingo', () => {
  it('[End of Your Turn]: sets up to 2 of your DON!! as active', () => {
    const g = start({ costArea: { active: 3, rested: 4 } });
    g.act({ type: 'endTurn' });
    expectDecision(g, 'choose', 'p1');
    addMost(g);
    expect(don(g, 'p1')).toMatchObject({ active: 5, rested: 2 });
  });

  it('"up to 2": may set fewer', () => {
    const g = start({ costArea: { active: 3, rested: 4 } });
    g.act({ type: 'endTurn' });
    g.act({ type: 'pick', choice: { option: '1' } });
    expect(don(g, 'p1')).toMatchObject({ active: 4, rested: 3 });
  });

  it('only rested DON!! can be set: with one rested only one is set', () => {
    const g = start({ costArea: { active: 3, rested: 1 } });
    g.act({ type: 'endTurn' });
    if (dec(g)?.kind === 'choose') addMost(g);
    expect(don(g, 'p1')).toMatchObject({ active: 4, rested: 0 });
  });

  it('QA-OP04 Q12: a DON!! given to a Character is not set active (cost area only)', () => {
    const g = start({ characters: [{ card: V.c3, don: 2 }], costArea: { active: 3, rested: 0 } });
    g.act({ type: 'endTurn' });
    expect(dec(g)?.kind).not.toBe('choose');
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 0, given: 2 });
  });

  it('does nothing with no rested DON!!: no prompt at all', () => {
    const g = start({ costArea: { active: 5, rested: 0 } });
    g.act({ type: 'endTurn' });
    expect(dec(g)?.player).not.toBe('p1');
  });
});
