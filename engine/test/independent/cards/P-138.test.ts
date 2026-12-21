/**
 * P-138 Tony Tony.Chopper (Red Character, cost 3, 4000, Counter +1000, {Animal}/{Straw Hat Crew}).
 * "[Opponent's Turn] This Character gains +2000 power."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  atMain,
  attack,
  chars,
  endBattle,
  endTurn,
  pos,
  VN,
} from './helpers-prest-ind-g2.ts';

const U = 'P-138';

describe('P-138 Tony Tony.Chopper', () => {
  it("on the opponent's turn it has 6000 power (4000 + 2000)", () => {
    const g = pos({ characters: [U] }, {}, 'p2');
    expect(g.power(at(g, 'p1', 'characters', U))).toBe(6000);
  });

  it('on my own turn it has its printed 4000 power', () => {
    const g = pos({ characters: [U] }, {});
    expect(g.power(at(g, 'p1', 'characters', U))).toBe(4000);
  });

  it('a rested Chopper survives a 5000 power attacker (6000 on their turn)', () => {
    const g = pos({ characters: [{ card: U, rested: true }] }, { characters: [VN.c3] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c3), at(g, 'p1', 'characters', U));
    endBattle(g);
    expect(chars(g, 'p1')).toEqual([U]);
  });

  it('a rested Chopper is K.O.d by an attacker with exactly 6000 power (the boundary)', () => {
    const g = pos({ characters: [{ card: U, rested: true }] }, { characters: [VN.c4] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c4), at(g, 'p1', 'characters', U));
    endBattle(g);
    expect(chars(g, 'p1')).toEqual([]);
  });

  it("the bonus is gone again on my next turn (4000), and is back on the opponent's turn after", () => {
    const g = pos({ characters: [U] }, {}, 'p1');
    endTurn(g);
    expect(g.power(at(g, 'p1', 'characters', U))).toBe(6000);
    act(g, { type: 'endTurn' });
    expect(atMain(g, 'p1')).toBe(true);
    expect(g.power(at(g, 'p1', 'characters', U))).toBe(4000);
  });

  it('DON!! given to it adds nothing on the opponent turn (6000), +1000 each on mine (5000)', () => {
    const g = pos(
      { characters: [{ card: U, don: 1 }], costArea: { active: 9, rested: 0 } },
      {},
      'p2',
    );
    expect(g.power(at(g, 'p1', 'characters', U))).toBe(6000);
    const h = pos(
      { characters: [{ card: U, don: 1 }], costArea: { active: 9, rested: 0 } },
      {},
      'p1',
    );
    expect(h.power(at(h, 'p1', 'characters', U))).toBe(5000);
  });

  it("the bonus is only for Chopper: another Character of mine stays at its printed power on the opponent's turn", () => {
    const g = pos({ characters: [U, VN.c3] }, {}, 'p2');
    expect(g.power(at(g, 'p1', 'characters', VN.c3))).toBe(5000);
  });

  it("an opponent's Chopper has the bonus on my turn (it is their opponent's turn) and not on theirs", () => {
    const mine = pos({}, { characters: [U] }, 'p1');
    expect(mine.power(at(mine, 'p2', 'characters', U))).toBe(6000);
    const theirs = pos({}, { characters: [U] }, 'p2');
    expect(theirs.power(at(theirs, 'p2', 'characters', U))).toBe(4000);
  });
});
