/**
 * ST02-003 Urouge (Green Character, cost 2, 3000, Counter +1000, {Fallen Monk Pirates}/{Supernovas}).
 * "[DON!! x1] If you have 3 or more Characters, this card gains +2000 power."
 * Official Q&A: Urouge counts himself; works on the opponent's turn too; if the number of Characters
 * changes during a battle the Damage Step count decides.
 */
import { describe, expect, it } from 'vitest';
import { act, at, endBattle, endTurn, pos, VN } from './helpers-st0109-ind-g1.ts';

const U = 'ST02-003';
const withDon = (n: number, others: string[], opp: string[] = []) =>
  pos(
    { characters: [{ card: U, don: n }, ...others], costArea: { active: 10 - n, rested: 0 } },
    { characters: opp },
  );

describe('ST02-003 Urouge', () => {
  it('1 DON!! and 3 Characters (counting himself): 3000 + 1000 + 2000 = 6000', () => {
    const g = withDon(1, [VN.c1, VN.c2]);
    expect(g.power(at(g, 'p1', 'characters', U))).toBe(6000);
  });

  it('Q&A: he counts himself, so he needs only 2 other Characters', () => {
    const g = withDon(1, [VN.c1, VN.c2]);
    expect(g.zone('p1', 'characters')).toHaveLength(3);
    expect(g.power(at(g, 'p1', 'characters', U))).toBe(6000);
  });

  it('only 2 Characters: no +2000 (3000 + 1000 = 4000)', () => {
    const g = withDon(1, [VN.c1]);
    expect(g.power(at(g, 'p1', 'characters', U))).toBe(4000);
  });

  it('3 Characters but no DON!! given: no bonus (3000)', () => {
    const g = withDon(0, [VN.c1, VN.c2]);
    expect(g.power(at(g, 'p1', 'characters', U))).toBe(3000);
  });

  it('4 Characters: the bonus is still only +2000', () => {
    const g = withDon(1, [VN.c1, VN.c2, VN.c3]);
    expect(g.power(at(g, 'p1', 'characters', U))).toBe(6000);
  });

  it('Characters of the opponent do not count: 2 of mine + 3 of theirs gives no bonus', () => {
    const g = withDon(1, [VN.c1], [VN.c1, VN.c2, VN.c3]);
    expect(g.power(at(g, 'p1', 'characters', U))).toBe(4000);
  });

  it("Q&A: works on the opponent's turn (DON!! adds nothing there): 3000 + 2000 = 5000", () => {
    const g = withDon(1, [VN.c1, VN.c2]);
    endTurn(g);
    expect(g.power(at(g, 'p1', 'characters', U))).toBe(5000);
  });

  it('with 2 DON!! given the bonus is still one +2000', () => {
    const g = withDon(2, [VN.c1, VN.c2]);
    expect(g.power(at(g, 'p1', 'characters', U))).toBe(7000);
  });

  it('in battle: Urouge (6000) K.O.s a rested 6000 Character; without 3 Characters (4000) he does not', () => {
    const win = withDon(1, [VN.c1, VN.c2], [{ card: VN.c4, rested: true } as never]);
    act(win, {
      type: 'attack',
      attacker: at(win, 'p1', 'characters', U),
      target: at(win, 'p2', 'characters', VN.c4),
    });
    endBattle(win);
    expect(win.zone('p2', 'characters')).toHaveLength(0);

    const lose = withDon(1, [VN.c1], [{ card: VN.c4, rested: true } as never]);
    act(lose, {
      type: 'attack',
      attacker: at(lose, 'p1', 'characters', U),
      target: at(lose, 'p2', 'characters', VN.c4),
    });
    endBattle(lose);
    expect(lose.zone('p2', 'characters')).toHaveLength(1);
  });
});
