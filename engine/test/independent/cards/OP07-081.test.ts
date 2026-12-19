/**
 * OP07-081 Kalifa (Character, Black, cost 4, 5000, Counter 1000, type CP0).
 *
 * Card text: "[DON!! x1] [Your Turn] Give all of your opponent's Characters −1 cost."
 *
 * Rules: a permanent effect (CR 8-1-3-3) active only while Kalifa has at least 1 DON!! given (CR
 * 10-2) and only during her controller's turn. It affects every opposing Character on the field,
 * not Leaders, not hand cards and not the controller's own cards.
 */
import { describe, expect, it } from 'vitest';
import { endTurn } from '../helpers.ts';
import { BLUE, myTurn, RED, side, theirTurn, VAN } from './kit.ts';
import { C, G3 } from './helpers-op07-ind-g3.ts';

const OPP = [VAN.marco, VAN.sai, VAN.mohji];

function mine(
  kalifa: string | { card: string; don?: number } = { card: C.kalifa, don: 1 },
  extra: string[] = [],
) {
  return myTurn(
    side(G3.luffy, BLUE, { characters: [kalifa, ...extra], costArea: { active: 2, rested: 0 } }),
    side(G3.luffy, RED, { characters: OPP, hand: [VAN.thatch] }),
  );
}

const costOf = (g: ReturnType<typeof mine>, id: string, owner: 'p1' | 'p2' = 'p2') =>
  g.card(g.find(owner, 'characters', id)).cost;

describe('OP07-081 Kalifa: [DON!! x1][Your Turn] all opposing Characters −1 cost', () => {
  it('happy path: with 1 DON!! given, every opposing Character’s cost is 1 lower on my turn', () => {
    const g = mine();
    expect(costOf(g, VAN.marco)).toBe(2);
    expect(costOf(g, VAN.sai)).toBe(1);
    expect(costOf(g, VAN.mohji)).toBe(0);
  });

  it('[DON!! x1]: with no DON!! given there is no effect', () => {
    const g = mine(C.kalifa);
    expect(costOf(g, VAN.marco)).toBe(3);
    expect(costOf(g, VAN.sai)).toBe(2);
  });

  it('only my own turn: on the opponent’s turn the opposing Characters are back to printed cost', () => {
    const g = theirTurn(
      side(G3.luffy, BLUE, { characters: [{ card: C.kalifa, don: 1 }] }),
      side(G3.luffy, RED, { characters: OPP }),
    );
    expect(costOf(g, VAN.marco)).toBe(3);
  });

  it('the effect ends with my turn', () => {
    const g = mine();
    endTurn(g);
    expect(costOf(g, VAN.marco)).toBe(3);
  });

  it('my own Characters are not affected', () => {
    const g = mine({ card: C.kalifa, don: 1 }, [VAN.marco]);
    expect(costOf(g, VAN.marco, 'p1')).toBe(3);
  });

  it('only Characters on the field: cards in the opponent’s hand keep their cost', () => {
    const g = mine();
    expect(g.zone('p2', 'hand')[0]!.cost).toBe(6);
  });

  it('two Kalifas with DON!! stack: −2 cost', () => {
    const g = mine({ card: C.kalifa, don: 1 }, [C.kalifa].map((c) => c) as string[]);
    // The second Kalifa has no DON!! given, so only one applies.
    expect(costOf(g, VAN.marco)).toBe(2);
    const g2 = myTurn(
      side(G3.luffy, BLUE, {
        characters: [
          { card: C.kalifa, don: 1 },
          { card: C.kalifa, don: 1 },
        ],
        costArea: { active: 2, rested: 0 },
      }),
      side(G3.luffy, RED, { characters: OPP }),
    );
    expect(costOf(g2, VAN.marco)).toBe(1);
  });

  it('a Character the opponent has on the field keeps the reduction after becoming rested', () => {
    const g = myTurn(
      side(G3.luffy, BLUE, { characters: [{ card: C.kalifa, don: 1 }] }),
      side(G3.luffy, RED, { characters: [{ card: VAN.marco, rested: true }] }),
    );
    expect(costOf(g, VAN.marco)).toBe(2);
  });
});
