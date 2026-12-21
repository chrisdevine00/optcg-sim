/** P-107 Gol.D.Roger. */
import { describe, expect, it } from 'vitest';
import { expectDecision, game, PLAIN_BLUE, PLAIN_PURPLE, play } from './helpers.ts';

const ID = 'P-107';
const mk = (mine: number, theirs: number) =>
  game(
    { leader: PLAIN_PURPLE, hand: [ID], costArea: { active: mine, rested: 0 } },
    { leader: PLAIN_BLUE, costArea: { active: theirs, rested: 0 } },
  );

describe('P-107 Gol.D.Roger', () => {
  it("[On Play] with 10 DON!! on your field, your Leader gains +2000 power until the end of your opponent's next End Phase", () => {
    const g = mk(10, 0);
    play(g, ID);
    expect(g.power(g.leader('p1'))).toBe(7000);
    g.act({ type: 'endTurn' });
    expect(g.power(g.leader('p1'))).toBe(7000);
    g.act({ type: 'endTurn' });
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('or when your opponent has 10 DON!! on their field', () => {
    const g = mk(8, 10);
    play(g, ID);
    expect(g.power(g.leader('p1'))).toBe(7000);
  });

  it('with 9 DON!! each it does nothing (the DON!! that paid the cost still count)', () => {
    const g = mk(9, 9);
    play(g, ID);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expectDecision(g, 'main', 'p1');
  });

  it('given DON!! count as DON!! on the field', () => {
    const g = game(
      {
        leader: { card: PLAIN_PURPLE, don: 2 },
        hand: [ID],
        costArea: { active: 8, rested: 0 },
      },
      { leader: PLAIN_BLUE },
    );
    play(g, ID);
    expect(g.power(g.leader('p1'))).toBe(9000); // 5000 + 2 given DON!! x 1000 + 2000
  });

  it('only your Leader gains the power, not a Character or the opponent', () => {
    const g = mk(10, 10);
    play(g, ID);
    expect(g.power(g.leader('p2'))).toBe(5000);
    expect(g.power(g.find('p1', 'characters', ID))).toBe(10000);
  });
});
