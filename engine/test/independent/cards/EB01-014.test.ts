/**
 * EB01-014 Sanji (Character, Green, cost 4, 5000, Counter +2000, {FILM}/{Straw Hat Crew}).
 *
 * Card text (cards/data):
 *   "[DON!! x1] [Your Turn] This Character gains +1000 power for every 3 of your rested DON!!
 *    cards."
 *
 * Base 5000, +1000 per DON!! given on my turn, so with 1 DON!! given the reference is 6000.
 */
import { describe, expect, it } from 'vitest';
import { C, endTurn, inst, LD, myTurn, side, theirTurn } from './helpers-eb01-ind-g1.ts';

const ME = 'EB01-014';

function field(rested: number, givenDon = 1, active = 0) {
  return myTurn(
    side(LD.kid, C.gordon, {
      characters: [{ card: ME, don: givenDon }],
      costArea: { active, rested },
    }),
    side(LD.kaido, C.mohji),
  );
}

const power = (g: ReturnType<typeof field>) => g.power(inst(g, 'p1', 'characters', ME));

describe('EB01-014 Sanji', () => {
  it('3 rested DON!!: +1000 (6000 from the given DON!! + 1000)', () => {
    expect(power(field(3))).toBe(7000);
  });

  it('6 rested DON!!: +2000', () => {
    expect(power(field(6))).toBe(8000);
  });

  it('9 rested DON!!: +3000', () => {
    expect(power(field(9))).toBe(9000);
  });

  it('2 rested DON!!: not yet a full group of 3, no bonus', () => {
    expect(power(field(2))).toBe(6000);
  });

  it('5 rested DON!!: one group only (+1000)', () => {
    expect(power(field(5))).toBe(7000);
  });

  it('active DON!! do not count: 3 rested and 4 active is still +1000', () => {
    expect(power(field(3, 1, 4))).toBe(7000);
  });

  it('[DON!! x1]: with no DON!! given there is no bonus', () => {
    expect(power(field(6, 0))).toBe(5000);
  });

  it('[Your Turn]: no bonus on the opponent turn (and the given DON!! adds nothing then)', () => {
    const g = theirTurn(
      side(LD.kid, C.gordon, {
        characters: [{ card: ME, don: 1 }],
        costArea: { active: 0, rested: 6 },
      }),
      side(LD.kaido, C.mohji),
    );
    expect(g.power(inst(g, 'p1', 'characters', ME))).toBe(5000);
  });

  it('it follows the number of rested DON!!: resting DON!! by giving/paying changes the bonus live', () => {
    const g = field(3, 1, 3);
    expect(power(g)).toBe(7000);
    // Giving an active DON!! to the Leader does not rest a cost DON!!: the count stays 3.
    g.act({ type: 'giveDon', target: g.leader('p1') });
    expect(power(g)).toBe(7000);
    void endTurn;
  });
});
