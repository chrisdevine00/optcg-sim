/** OP07-106 Fuza. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, none, pick, V } from './helpers.ts';
import { attackLeader, canPick, ids, mk, times } from './helpers-op07g4.ts';

const ID = 'OP07-106';

const attack = (p1: object = {}, p2: object = {}) => {
  const g = mk(
    {
      characters: [{ card: ID, don: 1 }],
      life: times(1, V.c1),
      costArea: { active: 5, rested: 0 },
      ...p1,
    },
    { characters: [V.c3, V.c4], ...p2 },
  );
  attackLeader(g, g.find('p1', 'characters', ID));
  return g;
};

describe('OP07-106 Fuza', () => {
  it("[DON!! x1] [When Attacking]: with 1 or less Life cards, K.O.s up to 1 of the opponent's Characters with cost 3 or less", () => {
    const g = attack();
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false); // cost 4
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c4]);
    expect(ids(g, 'p2', 'trash')).toEqual([V.c3]);
  });

  it('without a DON!! card given the effect does not fire', () => {
    const g = attack({ characters: [ID] });
    expect(dec(g)?.kind).toBe('block');
    expect(ids(g, 'p2', 'characters')).toHaveLength(2);
  });

  it('boundary: with 2 Life cards nothing happens', () => {
    const g = attack({ life: times(2, V.c1) });
    expect(dec(g)?.kind).toBe('block');
    expect(ids(g, 'p2', 'characters')).toHaveLength(2);
  });

  it('with 0 Life cards the effect applies', () => {
    const g = attack({ life: [] });
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c4]);
  });

  it('"up to 1": may K.O. nothing', () => {
    const g = attack();
    none(g);
    expect(ids(g, 'p2', 'characters')).toHaveLength(2);
  });

  it("only the opponent's Characters are candidates (not their Leader, not yours)", () => {
    const g = attack({ characters: [{ card: ID, don: 1 }, V.c1] });
    expect(canPick(g, g.leader('p2'))).toBe(false);
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(false);
  });
});
