/** OP07-011 Bluejam. */
import { describe, expect, it } from 'vitest';
import { at, choices, expectDecision, mk, none, P2000, pick, V } from './helpers-op07g2.ts';

const ID = 'OP07-011';
const start = (don: number) => {
  const g = mk(
    { characters: [{ card: ID, don }], costArea: { active: 8, rested: 0 } },
    { characters: [P2000, V.c1] },
  );
  g.act({ type: 'attack', attacker: at(g, 'p1', 'characters', ID), target: g.leader('p2') });
  return g;
};

describe('OP07-011 Bluejam', () => {
  it('[DON!! x1] [When Attacking]: K.O.s an opposing Character with 2000 power or less', () => {
    const g = start(1);
    expectDecision(g, 'choose', 'p1');
    // 2000 power only: the 3000-power Character is not a candidate.
    expect(choices(g)).toEqual([at(g, 'p2', 'characters', P2000)]);
    pick(g, [at(g, 'p2', 'characters', P2000)]);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([P2000]);
    expectDecision(g, 'block', 'p2');
  });

  it('more DON!! than 1 still works ("x1" is a minimum)', () => {
    const g = start(2);
    pick(g, [at(g, 'p2', 'characters', P2000)]);
    expect(g.zone('p2', 'trash')).toHaveLength(1);
  });

  it('without a DON!! given there is no effect', () => {
    const g = start(0);
    expectDecision(g, 'block', 'p2');
    expect(g.zone('p2', 'trash')).toHaveLength(0);
  });

  it('"up to 1": may K.O. nothing', () => {
    const g = start(1);
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });
});
