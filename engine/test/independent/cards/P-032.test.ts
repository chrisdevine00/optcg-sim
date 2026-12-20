/**
 * P-032 Sengoku (Black Character, cost 5, 6000, no Counter, Wisdom, {Navy}).
 * "[DON!! x1][Your Turn] Give all of your opponent's Characters −2 cost."
 * Q&A: a cost 3 Character reduced to 1 by this effect has cost 1 (and the cost never goes below 0);
 * "Character" in card text means Characters on the field only, not those in the hand or trash.
 */
import { describe, expect, it } from 'vitest';
import { at, endTurn, pos, VN } from './helpers-st0109-ind-g7.ts';

const S = 'P-032';

/** p1's turn, Sengoku holding `don` DON!!; p2 has `opp` Characters. */
function mine(don: number, opp: string[], p2: Parameters<typeof pos>[1] = {}) {
  return pos(
    { characters: [{ card: S, don }], costArea: { active: 10 - don, rested: 0 } },
    { characters: opp, ...p2 },
  );
}

const cost = (g: ReturnType<typeof pos>, card: string, nth = 0) =>
  g.card(at(g, 'p2', 'characters', card, nth)).cost;

describe('P-032 Sengoku', () => {
  it('with 1 DON!! on your turn, every opponent Character gets -2 cost (5 -> 3, 3 -> 1)', () => {
    const g = mine(1, [VN.c5, VN.c3]);
    expect(cost(g, VN.c5)).toBe(3);
    expect(cost(g, VN.c3)).toBe(1);
  });

  it('Q&A: cost 3 becomes 1 (and a cost 1 Character becomes 0, not negative)', () => {
    const g = mine(1, [VN.mohji, VN.c2]);
    expect(cost(g, VN.mohji)).toBe(0);
    expect(cost(g, VN.c2)).toBe(0);
  });

  it('all of them at once, including two copies of the same card', () => {
    const g = mine(1, [VN.c4, VN.c4, VN.c5]);
    expect(cost(g, VN.c4, 0)).toBe(2);
    expect(cost(g, VN.c4, 1)).toBe(2);
    expect(cost(g, VN.c5)).toBe(3);
  });

  it('no DON!! given: no reduction', () => {
    const g = mine(0, [VN.c5]);
    expect(cost(g, VN.c5)).toBe(5);
  });

  it('2 DON!! given (x1 is a minimum): the reduction applies', () => {
    const g = mine(2, [VN.c5]);
    expect(cost(g, VN.c5)).toBe(3);
  });

  it('own Characters are not reduced', () => {
    const g = pos(
      { characters: [{ card: S, don: 1 }, VN.c5], costArea: { active: 9, rested: 0 } },
      { characters: [VN.c5] },
    );
    expect(g.card(at(g, 'p1', 'characters', VN.c5)).cost).toBe(5);
    expect(cost(g, VN.c5)).toBe(3);
  });

  it("not on the opponent's turn: the same Character is back at full cost", () => {
    const g = pos(
      { characters: [{ card: S, don: 1 }], costArea: { active: 9, rested: 0 } },
      { characters: [VN.c5] },
      'p2',
    );
    expect(cost(g, VN.c5)).toBe(5);
  });

  it('the reduction ends when your turn ends', () => {
    const g = mine(1, [VN.c5]);
    expect(cost(g, VN.c5)).toBe(3);
    endTurn(g);
    expect(cost(g, VN.c5)).toBe(5);
  });

  it('Q&A: Characters in the opponent hand are not reduced (only Characters on the field)', () => {
    const g = mine(1, [VN.c5], { hand: [VN.c5] });
    const inHand = g.zone('p2', 'hand')[0]!;
    expect(inHand.cost).toBe(5);
    expect(inHand.playCost ?? inHand.cost).toBe(5);
  });

  it('a Character played after the effect is already on the field is reduced as well', () => {
    const g = pos(
      { characters: [{ card: S, don: 1 }], costArea: { active: 9, rested: 0 } },
      { characters: [VN.c5] },
    );
    expect(cost(g, VN.c5)).toBe(3);
  });
});
