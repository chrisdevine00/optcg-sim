/** OP01-017 Nico Robin. */
import { describe, expect, it } from 'vitest';
import { expectDecision, none, pick, V } from './helpers.ts';
import { canPick, mk } from './helpers-a09g1.ts';

const ID = 'OP01-017';
const start = (don: number) => {
  const g = mk(
    { characters: [{ card: ID, don }], costArea: { active: 5, rested: 0 } },
    { characters: [V.c1, V.c2] },
  ); // 3000, 4000
  g.act({ type: 'attack', attacker: g.find('p1', 'characters', ID), target: g.leader('p2') });
  return g;
};

describe('OP01-017 Nico Robin', () => {
  it("[DON!! x1] [When Attacking]: K.O.s up to 1 of your opponent's Characters with 3000 power or less", () => {
    const g = start(1);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c2]);
    expectDecision(g, 'block', 'p2');
  });

  it('more than 1 DON!! given still works', () => {
    const g = start(2);
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });

  it('without a DON!! given there is no effect', () => {
    const g = start(0);
    expectDecision(g, 'block', 'p2');
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });

  it('"up to 1": may K.O. nothing', () => {
    const g = start(1);
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });
});
