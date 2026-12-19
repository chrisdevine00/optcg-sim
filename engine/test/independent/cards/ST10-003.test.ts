/**
 * ST10-003 Eustass"Captain"Kid (Leader, Purple/Red, 5000, 5 Life, {Kid Pirates}).
 * "[Your Turn] If you have 4 or more Life cards, give this Leader -1000 power.
 *  [When Attacking] DON!! -1: This Leader gains +2000 power during this turn."
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  at,
  decline,
  don,
  endBattle,
  endTurn,
  kind,
  LD,
  payDon,
  pos,
  ST10,
  times,
  VN,
} from './helpers-st10-14-ind-g1.ts';
import { attack } from '../helpers.ts';

const U = ST10.kid;
const life = (n: number) => times(n, 'OP02-060');

function game(lifeN: number, p1: Record<string, unknown> = {}) {
  return pos({ leader: U, life: life(lifeN), ...p1 }, { life: life(3) });
}

describe('ST10-003 Eustass"Captain"Kid', () => {
  it('[Your Turn] with 5 Life: 5000 - 1000 = 4000 power', () => {
    const g = game(5);
    expect(g.power(g.leader('p1'))).toBe(4000);
  });

  it('[Your Turn] with exactly 4 Life (the boundary): still -1000', () => {
    const g = game(4);
    expect(g.power(g.leader('p1'))).toBe(4000);
  });

  it('[Your Turn] with 3 Life: no reduction, 5000', () => {
    const g = game(3);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it("is not applied on the opponent's turn: 5 Life, 5000 power", () => {
    const g = pos({ leader: U, life: life(5) }, { life: life(3) }, 'p2');
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('[When Attacking] DON!! -1: +2000 power, three DON!! cards stay and one returns to the DON!! deck', () => {
    const g = game(3);
    const before = don(g, 'p1');
    attack(g, g.leader('p1'), g.leader('p2'));
    accept(g);
    payDon(g, 1);
    expect(don(g, 'p1').deck).toBe(before.deck + 1);
    expect(g.power(g.leader('p1'))).toBe(7000);
  });

  it('combines with the [Your Turn] reduction: 5 Life, 5000 - 1000 + 2000 = 6000', () => {
    const g = game(5);
    attack(g, g.leader('p1'), g.leader('p2'));
    accept(g);
    payDon(g, 1);
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it('the DON!! -1 is a "you may" cost: declining gives no power and returns no DON!!', () => {
    const g = game(3);
    const before = don(g, 'p1');
    attack(g, g.leader('p1'), g.leader('p2'));
    expect(kind(g)).toBe('optional');
    decline(g);
    expect(don(g, 'p1').deck).toBe(before.deck);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('with no DON!! on the field the cost cannot be paid: no bonus', () => {
    const g = game(3, { costArea: { active: 0, rested: 0 } });
    attack(g, g.leader('p1'), g.leader('p2'));
    if (kind(g) === 'optional' && !g.legal().some((a) => a.type === 'optional' && a.accept)) {
      decline(g);
    }
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('the +2000 lasts "during this turn": still there after the battle, gone next turn', () => {
    const g = game(3);
    attack(g, g.leader('p1'), g.leader('p2'));
    accept(g);
    payDon(g, 1);
    endBattle(g);
    expect(g.power(g.leader('p1'))).toBe(7000);
    endTurn(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('the +2000 wins a battle that 5000 would not: 7000 beats a 6000 Leader attack into a Character', () => {
    const g = pos(
      { leader: U, life: life(3) },
      { leader: LD.luffy, characters: [{ card: VN.c4, rested: true }] },
    );
    attack(g, g.leader('p1'), at(g, 'p2', 'characters', VN.c4));
    accept(g);
    payDon(g, 1);
    endBattle(g);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
  });
});
