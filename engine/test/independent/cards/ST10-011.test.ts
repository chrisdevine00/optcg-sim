/**
 * ST10-011 Heat (Character, Purple, cost 3, 4000, Counter +1000, {Kid Pirates}).
 * "[Your Turn] [Once Per Turn] When a DON!! card on your field is returned to your DON!! deck, this
 *  Character gains +2000 power until the start of your next turn."
 * Official Q&A: also activates when the DON!! is returned by an opponent's card.
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  endBattle,
  endTurn,
  lawReturnsDon,
  LD,
  pos,
  ST10,
  VN,
  X,
  atMain,
} from './helpers-st10-14-ind-g1.ts';
import { attack } from '../helpers.ts';

const U = 'ST10-011';

const lawGame = (p1: Record<string, unknown> = {}) =>
  pos({ leader: ST10.law, characters: [U], ...p1 }, { leader: LD.luffy });

describe('ST10-011 Heat', () => {
  it('base power is 4000', () => {
    const g = lawGame();
    expect(g.power(at(g, 'p1', 'characters', U))).toBe(4000);
  });

  it('when my DON!! is returned: +2000 power (6000)', () => {
    const g = lawGame();
    lawReturnsDon(g);
    expect(g.power(at(g, 'p1', 'characters', U))).toBe(6000);
  });

  it("lasts through the opponent's turn", () => {
    const g = lawGame();
    lawReturnsDon(g);
    endTurn(g);
    expect(g.power(at(g, 'p1', 'characters', U))).toBe(6000);
  });

  it('ends at the start of my next turn: back to 4000', () => {
    const g = lawGame();
    lawReturnsDon(g);
    endTurn(g);
    endTurn(g);
    expect(atMain(g, 'p1')).toBe(true);
    expect(g.power(at(g, 'p1', 'characters', U))).toBe(4000);
  });

  it('no DON!! returned: no bonus', () => {
    const g = lawGame();
    endTurn(g);
    expect(g.power(at(g, 'p1', 'characters', U))).toBe(4000);
  });

  it("Q&A: also activates when an opponent's card returns my DON!! (Senor Pink [On K.O.])", () => {
    const g = pos({ characters: [U, VN.c6] }, { characters: [{ card: X.pink, rested: true }] });
    attack(g, at(g, 'p1', 'characters', VN.c6), at(g, 'p2', 'characters', X.pink));
    endBattle(g);
    expect(g.power(at(g, 'p1', 'characters', U))).toBe(6000);
  });

  it('[Once Per Turn]: a second DON!! return in the same turn does not add another +2000', () => {
    const g = pos(
      { leader: ST10.law, characters: [U, VN.c6] },
      { characters: [{ card: X.pink, rested: true }] },
    );
    lawReturnsDon(g);
    expect(g.power(at(g, 'p1', 'characters', U))).toBe(6000);
    attack(g, at(g, 'p1', 'characters', VN.c6), at(g, 'p2', 'characters', X.pink));
    endBattle(g);
    expect(g.power(at(g, 'p1', 'characters', U))).toBe(6000);
  });

  it('only this Character gains the power, not my other Characters', () => {
    const g = lawGame({ characters: [U, VN.c3] });
    lawReturnsDon(g);
    expect(g.power(at(g, 'p1', 'characters', VN.c3))).toBe(5000);
  });

  it('the +2000 counts in battle: a rested 6000 Heat survives a 5000 power attack that would K.O. a 4000 one', () => {
    const g = pos(
      { leader: ST10.law, characters: [{ card: U, rested: true }] },
      { leader: LD.luffy, characters: [VN.c3] },
    );
    lawReturnsDon(g);
    endTurn(g);
    // p2's turn: Heat is still rested (p1 refreshes only at the start of its own turn).
    attack(g, at(g, 'p2', 'characters', VN.c3), at(g, 'p1', 'characters', U));
    endBattle(g);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([U]);
  });
});
