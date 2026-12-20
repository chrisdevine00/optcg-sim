/**
 * ST09-001 Yamato (Yellow Leader, 5000, 5 Life, {Land of Wano}).
 * "[DON!! x1] [Opponent's Turn] If you have 2 or less Life cards, this Leader gains +1000 power."
 * Official Q&A: with 3 Life and a DON!! given, hit by a 5000 power [Double Attack] Character: after the first damage
 * leaves 2 Life, the Leader becomes 6000, but the second damage is still processed.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  attack,
  kind,
  LIFE,
  passBlock,
  pos,
  resolveHits,
  VN,
} from './helpers-st0109-ind-g5.ts';

const U = 'ST09-001';
const DA5000 = 'OP02-087'; // Minotaur: Double Attack, cost 4, 5000

/** p1's Yamato with `don` DON!! and `life` Life cards, on the opponent's turn (p2 active). */
function oppTurn(life: number, don: number, p2: Parameters<typeof pos>[1] = {}) {
  return pos(
    {
      leader: { card: U, don },
      costArea: { active: 10 - don, rested: 0 },
      life: LIFE.slice(0, life).map((c) => c),
    },
    p2,
    'p2',
  );
}
const power = (g: ReturnType<typeof pos>) => g.power(g.leader('p1'));

describe('ST09-001 Yamato', () => {
  it("2 Life, 1 DON!!, opponent's turn: +1000 (6000)", () => {
    expect(power(oppTurn(2, 1))).toBe(6000);
  });

  it('1 Life is also "2 or less": +1000', () => {
    expect(power(oppTurn(1, 1))).toBe(6000);
  });

  it('0 Life is "2 or less" too: +1000', () => {
    expect(power(oppTurn(0, 1))).toBe(6000);
  });

  it('3 Life: no bonus (5000), the boundary', () => {
    expect(power(oppTurn(3, 1))).toBe(5000);
  });

  it('[DON!! x1]: with no DON!! given there is no bonus', () => {
    expect(power(oppTurn(2, 0))).toBe(5000);
  });

  it('[DON!! x1] means 1 or more, but the +1000 does not stack with more DON!!', () => {
    expect(power(oppTurn(2, 2))).toBe(6000);
  });

  it("only on the opponent's turn: on your own turn it is 5000 plus 1000 per DON!!, no extra +1000", () => {
    const g = pos(
      { leader: { card: U, don: 1 }, costArea: { active: 9, rested: 0 }, life: LIFE.slice(0, 2) },
      {},
    );
    expect(power(g)).toBe(6000);
    const g2 = pos(
      { leader: { card: U, don: 2 }, costArea: { active: 8, rested: 0 }, life: LIFE.slice(0, 2) },
      {},
    );
    expect(power(g2)).toBe(7000);
  });

  it('a 6000 attacker still wins the tie against the boosted 6000 Leader', () => {
    const g = oppTurn(2, 1, { characters: [VN.c4] });
    attack(g, at(g, 'p2', 'characters', VN.c4), g.leader('p1'));
    resolveHits(g);
    // 6000 attacker vs 6000 Leader: the attacker wins on a tie, so Life drops.
    expect(g.life('p1')).toBe(1);
  });

  it('a 5000 attacker is stopped by the bonus (5000 < 6000): no damage with 2 Life', () => {
    const g = oppTurn(2, 1, { characters: [VN.c3] });
    attack(g, at(g, 'p2', 'characters', VN.c3), g.leader('p1'));
    resolveHits(g);
    expect(g.life('p1')).toBe(2);
  });

  it('without the bonus (3 Life) the same 5000 attacker hits', () => {
    const g = oppTurn(3, 1, { characters: [VN.c3] });
    attack(g, at(g, 'p2', 'characters', VN.c3), g.leader('p1'));
    resolveHits(g);
    expect(g.life('p1')).toBe(2);
  });

  it('Q&A: 3 Life, 5000 [Double Attack]: the first damage makes it 6000, the second is still processed', () => {
    const g = oppTurn(3, 1, { characters: [DA5000] });
    attack(g, at(g, 'p2', 'characters', DA5000), g.leader('p1'));
    expect(power(g)).toBe(5000);
    passBlock(g);
    act(g, { type: 'endCounter' });
    for (let i = 0; i < 4 && kind(g) === 'trigger'; i++)
      act(g, { type: 'trigger', activate: false });
    expect(g.life('p1')).toBe(1);
    expect(power(g)).toBe(6000);
  });
});
