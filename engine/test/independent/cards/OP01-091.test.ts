/**
 * OP01-091 King (Leader, Purple, 5000, 5 Life, {Animal Kingdom Pirates}).
 * "[Your Turn] If you have 10 DON!! cards on your field, give all of your opponent's Characters
 * -1000 power."
 */
import { describe, expect, it } from 'vitest';
import { don, myTurn, SG, side, theirTurn } from './helpers-op01-ind-g1.ts';

function game(
  active: number,
  rested: number,
  leaderDon = 0,
  charDon = 0,
  opp: (string | object)[] = [SG.blue3],
) {
  return myTurn(
    side({ card: 'OP01-091', don: leaderDon } as never, SG.purple1, {
      characters: [{ card: SG.red3, don: charDon }] as never,
      costArea: { active, rested },
    }),
    side(SG.blueLeader, SG.blue1, { characters: opp as never }),
  );
}

describe('OP01-091 King (Leader): [Your Turn] with 10 DON!! on my field, opposing Characters -1000', () => {
  it('10 DON!! in the cost area: an opposing 5000 Character has 4000', () => {
    const g = game(10, 0);
    expect(g.power(g.find('p2', 'characters', SG.blue3))).toBe(4000);
  });

  it('9 DON!!: no change', () => {
    const g = game(9, 0);
    expect(g.power(g.find('p2', 'characters', SG.blue3))).toBe(5000);
  });

  it('rested DON!! count: 5 active + 5 rested', () => {
    const g = game(5, 5);
    expect(g.power(g.find('p2', 'characters', SG.blue3))).toBe(4000);
  });

  it('DON!! given to my Leader count (8 in the cost area + 2 given to the Leader)', () => {
    const g = game(6, 2, 2);
    expect(don(g, 'p1').given).toBe(2);
    expect(g.power(g.find('p2', 'characters', SG.blue3))).toBe(4000);
  });

  it('DON!! given to my Characters count (8 in the cost area + 2 given to a Character)', () => {
    const g = game(8, 0, 0, 2);
    expect(g.power(g.find('p2', 'characters', SG.blue3))).toBe(4000);
  });

  it('9 on the field plus 1 still in the DON!! deck is not enough', () => {
    const g = game(9, 0);
    expect(don(g, 'p1').active + don(g, 'p1').rested).toBe(9);
    expect(g.power(g.find('p2', 'characters', SG.blue3))).toBe(5000);
  });

  it('every opposing Character gets -1000, not only one', () => {
    const g = game(10, 0, 0, 0, [SG.blue3, SG.blue1, { card: SG.blue6, rested: true }]);
    expect(g.power(g.find('p2', 'characters', SG.blue3))).toBe(4000);
    expect(g.power(g.find('p2', 'characters', SG.blue1))).toBe(2000);
    expect(g.power(g.find('p2', 'characters', SG.blue6))).toBe(7000);
  });

  it('my own Characters and the opposing Leader are not affected', () => {
    const g = game(10, 0);
    expect(g.power(g.find('p1', 'characters', SG.red3))).toBe(5000);
    expect(g.power(g.leader('p2'))).toBe(5000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('it is [Your Turn] only: on the opponent’s turn there is no -1000', () => {
    const g = theirTurn(
      side('OP01-091', SG.purple1, { costArea: { active: 10, rested: 0 } }),
      side(SG.blueLeader, SG.blue1, { characters: [SG.blue3] }),
    );
    expect(g.power(g.find('p2', 'characters', SG.blue3))).toBe(5000);
  });
});
