/** OP01-019 Bartolomeo. */
import { describe, expect, it } from 'vitest';
import { V } from './helpers.ts';
import { mk, OPP, p2Attacks } from './helpers-a09g1.ts';

const ID = 'OP01-019';

describe('OP01-019 Bartolomeo', () => {
  it("[DON!! x2] [Opponent's Turn]: this Character gains +3000 power", () => {
    const g = mk(
      { characters: [{ card: ID, don: 2 }], costArea: { active: 5, rested: 0 } },
      {},
      OPP,
    );
    expect(g.power(g.find('p1', 'characters', ID))).toBe(2000 + 3000);
  });

  it('with only 1 DON!! given the +3000 does not apply (given DON!! add power only on your turn)', () => {
    const g = mk(
      { characters: [{ card: ID, don: 1 }], costArea: { active: 5, rested: 0 } },
      {},
      OPP,
    );
    expect(g.power(g.find('p1', 'characters', ID))).toBe(2000);
  });

  it('does not apply on your own turn', () => {
    const g = mk({ characters: [{ card: ID, don: 2 }], costArea: { active: 5, rested: 0 } });
    expect(g.power(g.find('p1', 'characters', ID))).toBe(2000 + 2000);
  });

  it('[Blocker]: can block an attack', () => {
    const g = p2Attacks({ leader: 'ST01-001', characters: [ID] }, V.c4);
    expect(
      g.isLegal({ type: 'block', blocker: g.find('p1', 'characters', ID), player: 'p1' }),
    ).toBe(true);
  });
});
