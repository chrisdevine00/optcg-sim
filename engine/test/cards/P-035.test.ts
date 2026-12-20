/** P-035 Monkey.D.Luffy. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  addCost,
  canPick,
  dec,
  decline,
  expectDecision,
  mk,
  none,
  pick,
  V,
} from './helpers-st0109g7.ts';

const ID = 'P-035';
/** p1 attacks p2's Leader with Luffy (`don` given); p2 has two Characters, the first with cost 0. */
const start = (don = 1, zero = true) => {
  const g = mk(
    {
      characters: [{ card: ID, don }],
      hand: [V.c1, V.c2],
      costArea: { active: 5, rested: 0 },
    },
    { characters: [V.c1, V.c2] }, // cost 1, cost 2
  );
  if (zero) addCost(g, g.find('p2', 'characters', V.c1), -1);
  g.act({ type: 'attack', attacker: g.find('p1', 'characters', ID), target: g.leader('p2') });
  return g;
};

describe('P-035 Monkey.D.Luffy', () => {
  it("[DON!! x1] [When Attacking]: trash 1 card from your hand: K.O. up to 1 of your opponent's Characters with a cost of 0", () => {
    const g = start();
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c2)]);
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true); // cost 0 now
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(false); // cost 2
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c2]);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([V.c2]);
  });

  it('may be declined: nothing is trashed or K.O.d', () => {
    const g = start();
    decline(g);
    expect(g.zone('p1', 'hand')).toHaveLength(2);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
    expectDecision(g, 'block', 'p2');
  });

  it('without a DON!! given there is no effect', () => {
    const g = start(0);
    expectDecision(g, 'block', 'p2');
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });

  it('"up to 1": the cost is paid even when nobody is K.O.d', () => {
    const g = start();
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    none(g);
    expect(g.zone('p1', 'trash')).toHaveLength(1);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });

  it('only a cost of exactly 0 counts: with no cost 0 Character nobody is a candidate', () => {
    const g = start(1, false);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(dec(g)?.kind).toBe('block');
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });
});
