/**
 * ST01-013 Roronoa Zoro (Red Character, cost 3, 5000, no Counter, {Straw Hat Crew}/{Supernovas}).
 * "[DON!! x1] This Character gains +1000 power."
 * Official Q&A: the effect also works during the opponent's turn.
 */
import { describe, expect, it } from 'vitest';
import { act, at, atMain, chars, endBattle, endTurn, pos, VN } from './helpers-st0109-ind-g1.ts';

const Z = 'ST01-013';

describe('ST01-013 Roronoa Zoro', () => {
  it('no DON!! given: base 5000', () => {
    const g = pos({ characters: [Z] }, {});
    expect(g.power(at(g, 'p1', 'characters', Z))).toBe(5000);
  });

  it('1 DON!! given on my turn: 5000 + 1000 (DON!!) + 1000 (effect) = 7000', () => {
    const g = pos({ characters: [{ card: Z, don: 1 }], costArea: { active: 9, rested: 0 } }, {});
    expect(g.power(at(g, 'p1', 'characters', Z))).toBe(7000);
  });

  it('3 DON!! given: still only +1000 from the effect (5000 + 3000 + 1000)', () => {
    const g = pos({ characters: [{ card: Z, don: 3 }], costArea: { active: 7, rested: 0 } }, {});
    expect(g.power(at(g, 'p1', 'characters', Z))).toBe(9000);
  });

  it("Q&A: on the opponent's turn the +1000 still applies (DON!! itself adds nothing): 6000", () => {
    const g = pos({ characters: [{ card: Z, don: 1 }], costArea: { active: 9, rested: 0 } }, {});
    endTurn(g);
    expect(atMain(g, 'p2')).toBe(true);
    expect(g.power(at(g, 'p1', 'characters', Z))).toBe(6000);
  });

  it("on the opponent's turn with no DON!! given there is no bonus: 5000", () => {
    const g = pos({ characters: [Z] }, {});
    endTurn(g);
    expect(g.power(at(g, 'p1', 'characters', Z))).toBe(5000);
  });

  it('giving the first DON!! turns the bonus on (5000 -> 7000)', () => {
    const g = pos({ characters: [Z] }, {});
    const z = at(g, 'p1', 'characters', Z);
    act(g, { type: 'giveDon', target: z });
    expect(g.power(z)).toBe(7000);
  });

  it('in battle: Zoro with 1 DON!! (7000) K.O.s a rested 7000 Character', () => {
    const g = pos(
      { characters: [{ card: Z, don: 1 }], costArea: { active: 9, rested: 0 } },
      { characters: [{ card: VN.c5, rested: true }] },
    );
    act(g, {
      type: 'attack',
      attacker: at(g, 'p1', 'characters', Z),
      target: at(g, 'p2', 'characters', VN.c5),
    });
    endBattle(g);
    expect(chars(g, 'p2')).toEqual([]);
  });

  it('in battle: Zoro with no DON!! (5000) does not K.O. a rested 7000 Character', () => {
    const g = pos({ characters: [Z] }, { characters: [{ card: VN.c5, rested: true }] });
    act(g, {
      type: 'attack',
      attacker: at(g, 'p1', 'characters', Z),
      target: at(g, 'p2', 'characters', VN.c5),
    });
    endBattle(g);
    expect(chars(g, 'p2')).toEqual([VN.c5]);
    expect(chars(g, 'p1')).toEqual([Z]);
  });
});
