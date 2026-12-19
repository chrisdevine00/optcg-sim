/** OP04-013 Pell. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, none, pick, V } from './helpers.ts';
import { attackLeader, canPick, mk, shrink } from './helpers-a09g1.ts';

const ID = 'OP04-013';
const opp = (g: ReturnType<typeof mk>) => g.zone('p2', 'characters').map((c) => c.card);
const start = (
  p1: object = { characters: [{ card: ID, don: 1 }], costArea: { active: 9, rested: 0 } },
) => {
  const g = mk(p1, { characters: [V.c2, V.c3, V.c1] }); // 4000, 5000, 3000
  attackLeader(g, g.find('p1', 'characters', ID));
  return g;
};

describe('OP04-013 Pell', () => {
  it('[DON!! x1] [When Attacking]: K.O.s up to 1 opponent Character with 4000 power or less', () => {
    const g = start();
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(opp(g)).toEqual([V.c3, V.c1]);
  });

  it('only Characters with 4000 power or less are candidates (inclusive), not the Leader', () => {
    const g = start();
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false);
    expect(canPick(g, g.leader('p2'))).toBe(false);
  });

  it('the limit reads current power: a lowered 5000 Character qualifies', () => {
    const g = mk(
      { characters: [{ card: ID, don: 1 }], costArea: { active: 9, rested: 0 } },
      { characters: [V.c3] },
    );
    shrink(g, g.find('p2', 'characters', V.c3), 1000, 'p1');
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
  });

  it('"up to 1": may K.O. nobody', () => {
    const g = start();
    none(g);
    expect(opp(g)).toEqual([V.c2, V.c3, V.c1]);
  });

  it('without a DON!! given to Pell nothing happens', () => {
    const g = start({ characters: [ID] });
    expect(dec(g)?.kind).not.toBe('choose');
    expect(opp(g)).toEqual([V.c2, V.c3, V.c1]);
  });
});
