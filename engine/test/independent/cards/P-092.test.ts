/**
 * P-092 Koby (Red Character, cost 7, 7000, Counter +1000, {Navy}/{SWORD}).
 * "[Opponent's Turn] Give this Character -3000 power.
 *  [When Attacking] If your Leader has the {Navy} type, your Leader's base power becomes 7000 until
 *  the end of your opponent's next turn."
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
  LD,
  pos,
  VN,
} from './helpers-prest-ind-g2.ts';

const U = 'P-092';

describe('P-092 Koby', () => {
  it("[Opponent's Turn] -3000: 4000 power on the opponent's turn", () => {
    const g = pos({ characters: [U] }, {}, 'p2');
    expect(g.power(at(g, 'p1', 'characters', U))).toBe(4000);
  });

  it('on my own turn he has his printed 7000', () => {
    const g = pos({ characters: [U] });
    expect(g.power(at(g, 'p1', 'characters', U))).toBe(7000);
  });

  it("the -3000 decides battles: a rested Koby is K.O.d by a 5000 power attacker on the opponent's turn", () => {
    const g = pos({ characters: [{ card: U, rested: true }] }, { characters: [VN.c3] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c3), at(g, 'p1', 'characters', U));
    endBattle(g);
    expect(chars(g, 'p1')).toEqual([]);
  });

  it('[When Attacking] with a {Navy} Leader: the Leader base power becomes 7000', () => {
    const g = pos({ leader: LD.navy, characters: [U] });
    expect(g.power(g.leader('p1'))).toBe(5000);
    attack(g, at(g, 'p1', 'characters', U), g.leader('p2'));
    expect(g.power(g.leader('p1'))).toBe(7000);
  });

  it('with a Leader that is not {Navy}: no change', () => {
    const g = pos({ leader: LD.luffy, characters: [U] });
    attack(g, at(g, 'p1', 'characters', U), g.leader('p2'));
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it("it lasts through the opponent's next turn (7000 there) and is gone afterwards", () => {
    const g = pos({ leader: LD.navy, characters: [U] });
    attack(g, at(g, 'p1', 'characters', U), g.leader('p2'));
    endBattle(g);
    endTurn(g);
    expect(atMain(g, 'p2')).toBe(true);
    expect(g.power(g.leader('p1'))).toBe(7000);
    act(g, { type: 'endTurn' });
    expect(atMain(g, 'p1')).toBe(true);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('"base power": DON!! given to the Leader still add +1000 each on my turn (7000 + 1000)', () => {
    const g = pos({
      leader: { card: LD.navy, don: 1 },
      characters: [U],
      costArea: { active: 9, rested: 0 },
    });
    expect(g.power(g.leader('p1'))).toBe(6000);
    attack(g, at(g, 'p1', 'characters', U), g.leader('p2'));
    expect(g.power(g.leader('p1'))).toBe(8000);
  });

  it('only when Koby attacks: another Character attacking does not change the Leader', () => {
    const g = pos({ leader: LD.navy, characters: [U, VN.c3] });
    attack(g, at(g, 'p1', 'characters', VN.c3), g.leader('p2'));
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('the Leader bonus does not change Koby himself (7000 on my turn)', () => {
    const g = pos({ leader: LD.navy, characters: [U] });
    attack(g, at(g, 'p1', 'characters', U), g.leader('p2'));
    expect(g.power(at(g, 'p1', 'characters', U))).toBe(7000);
  });
});
