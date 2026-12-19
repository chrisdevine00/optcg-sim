/** ST10-003 Eustass"Captain"Kid (Leader). */
import { describe, expect, it } from 'vitest';
import { accept, decline, don, expectDecision, passBlock, endCounter, V } from './helpers.ts';
import { applyOp } from '../../src/testing.ts';
import { attackLeader, mk, payDon, PLAIN_BLUE } from './helpers-st1011g1.ts';

const ID = 'ST10-003';
const life = (n: number) => Array.from({ length: n }, () => V.c1);

describe('ST10-003 Eustass"Captain"Kid', () => {
  it('[Your Turn]: with 4 or more Life cards the Leader has -1000 power', () => {
    const g = mk({ leader: ID, life: life(4) });
    expect(g.power(g.leader('p1'))).toBe(4000);
  });

  it('with 3 or fewer Life cards there is no change', () => {
    const g = mk({ leader: ID, life: life(3) });
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it("it is a [Your Turn] effect: on the opponent's turn the power is 5000", () => {
    const g = mk({ leader: ID, life: life(5) }, {}, { turn: 4, activePlayer: 'p2' });
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('R1: read continuously, it ends when a Life card is lost during the turn', () => {
    const g = mk({ leader: ID, life: life(4) });
    expect(g.power(g.leader('p1'))).toBe(4000);
    g.state = applyOp(g.state, { op: 'lifeToHand', player: 'p1', n: 1 }).state;
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('[When Attacking] DON!! -1: +2000 power this turn', () => {
    const g = mk({ leader: ID, life: life(3) }, { leader: PLAIN_BLUE });
    attackLeader(g, g.leader('p1'));
    accept(g);
    payDon(g);
    expect(don(g, 'p1').deck).toBe(6);
    expect(g.power(g.leader('p1'))).toBe(7000);
    expectDecision(g, 'block', 'p2');
    passBlock(g);
    endCounter(g);
  });

  it('the [When Attacking] cost may be declined', () => {
    const g = mk({ leader: ID, life: life(3) });
    attackLeader(g, g.leader('p1'));
    decline(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(don(g, 'p1').deck).toBe(5);
  });

  it('with 4 Life cards the boosted attack is 6000', () => {
    const g = mk({ leader: ID, life: life(4) });
    attackLeader(g, g.leader('p1'));
    accept(g);
    payDon(g);
    expect(g.power(g.leader('p1'))).toBe(6000);
  });
});

