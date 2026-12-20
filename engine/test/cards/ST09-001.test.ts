/** ST09-001 Yamato (Leader). QA-ST09 Q1. */
import { describe, expect, it } from 'vitest';
import { withKeywords } from '../../src/testing.ts';
import { dec, game, p2Attacks, PLAIN_BLUE, toLife, V } from './helpers-st0109g5.ts';

const ID = 'ST09-001';
const life = (n: number) => Array.from({ length: n }, () => V.c1);
/** p2's turn (turn 4): p1's Yamato has `don` DON!! given and `n` Life cards. */
const theirTurn = (n: number, don = 1) =>
  game(
    { leader: { card: ID, don }, life: life(n) },
    { leader: PLAIN_BLUE },
    { turn: 4, activePlayer: 'p2' },
  );
const myTurn = (n: number, don = 1) =>
  game({ leader: { card: ID, don }, life: life(n) }, { leader: PLAIN_BLUE });

describe('ST09-001 Yamato', () => {
  it("[DON!! x1][Opponent's Turn] with 2 or less Life cards gains +1000 power", () => {
    const two = theirTurn(2);
    expect(two.power(two.leader('p1'))).toBe(6000);
    const g = theirTurn(1);
    expect(g.power(g.leader('p1'))).toBe(6000);
    const z = theirTurn(0);
    expect(z.power(z.leader('p1'))).toBe(6000);
  });

  it('with 3 or more Life cards there is no bonus', () => {
    const g = theirTurn(3);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('needs a DON!! given: with none there is no bonus', () => {
    const g = theirTurn(2, 0);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it("only on the opponent's turn: on your own turn only the given DON!! +1000 applies", () => {
    const two = myTurn(2);
    expect(two.power(two.leader('p1'))).toBe(6000); // 5000 + the DON!!, no second +1000
    const three = myTurn(3);
    expect(three.power(three.leader('p1'))).toBe(6000);
  });

  it('Q1: after the first damage of a Double Attack leaves 2 Life the power is 6000, and the second damage is still processed', () => {
    const g = p2Attacks(
      { leader: { card: ID, don: 1 }, life: life(3), costArea: { active: 9, rested: 0 } },
      {},
      V.c3,
    );
    g.state = withKeywords(g.state, V.c3, ['Double Attack']);
    expect(g.power(g.leader('p1'))).toBe(5000);
    toLife(g);
    while (dec(g)?.kind === 'trigger') g.act({ type: 'trigger', activate: false });
    expect(g.life('p1')).toBe(1);
    expect(g.power(g.leader('p1'))).toBe(6000);
  });
});
