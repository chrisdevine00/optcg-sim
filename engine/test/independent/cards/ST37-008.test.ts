/**
 * ST37-008 Roronoa Zoro (Red Character, cost 2, 4000, no Counter, {Alabasta}/{Straw Hat Crew}).
 * "[DON!! x1] This Character gains +1000 power."
 */
import { describe, expect, it } from 'vitest';
import { act, at, atMain, endTurn, pos } from './helpers-st37-38.ts';

const Z = 'ST37-008';

describe('ST37-008 Zoro', () => {
  it('no DON!! given: 4000 power', () => {
    const g = pos({ characters: [Z] }, {});
    expect(g.power(at(g, 'p1', 'characters', Z))).toBe(4000);
  });

  it('1 DON!! given on my turn: 4000 + 1000 (DON!!) + 1000 (effect) = 6000', () => {
    const g = pos({ characters: [{ card: Z, don: 1 }], costArea: { active: 9, rested: 0 } }, {});
    expect(g.power(at(g, 'p1', 'characters', Z))).toBe(6000);
  });

  it('2 DON!! given: the effect is still only +1000 (x1 means at least 1): 4000 + 2000 + 1000', () => {
    const g = pos({ characters: [{ card: Z, don: 2 }], costArea: { active: 8, rested: 0 } }, {});
    expect(g.power(at(g, 'p1', 'characters', Z))).toBe(7000);
  });

  it('giving the first DON!! during the turn switches the bonus on', () => {
    const g = pos({ characters: [Z] }, {});
    const z = at(g, 'p1', 'characters', Z);
    act(g, { type: 'giveDon', target: z });
    expect(g.power(z)).toBe(6000);
  });

  it("on the opponent's turn the DON!! itself adds nothing but [DON!! x1] still gives +1000: 5000", () => {
    const g = pos({ characters: [{ card: Z, don: 1 }], costArea: { active: 9, rested: 0 } }, {});
    endTurn(g);
    expect(atMain(g, 'p2')).toBe(true);
    expect(g.power(at(g, 'p1', 'characters', Z))).toBe(5000);
  });
});
