/** OP13-003 Gol.D.Roger (Leader). Held wave G2 (`rules.donPhaseToLeader`). */
import { describe, expect, it } from 'vitest';
import { queries } from '@optcg/engine';
import { applyOp } from '../../src/testing.ts';
import { don, game, PLAIN_BLUE } from './helpers.ts';

const ID = 'OP13-003'; // Leader, 7000

type G = ReturnType<typeof game>;
/** p2's turn `turn`; p1 (Roger) has `active` DON!! in the cost area. */
const mk = (active: number, turn = 2, first: 'p1' | 'p2' = 'p1'): G =>
  game(
    { leader: ID, costArea: { active, rested: 0 } },
    { leader: PLAIN_BLUE },
    { turn, activePlayer: 'p2', firstPlayer: first },
  );
const toP1 = (g: G): void => {
  g.act({ type: 'endTurn' });
  expect(queries.decision(g.state)).toMatchObject({ kind: 'main', player: 'p1' });
};
const leaderDon = (g: G): number => queries.card(g.state, g.leader('p1')).don;

describe('OP13-003 Gol.D.Roger', () => {
  it('QA-OP13 Q4: no DON!! on the field at the start of its first turn: the DON!! placed stay in the cost area', () => {
    const g = mk(0, 1, 'p2');
    toP1(g);
    expect(leaderDon(g)).toBe(0);
    expect(don(g, 'p1')).toMatchObject({ active: 2, given: 0 });
  });

  it('with DON!! on the field: 1 of the 2 placed is given to the Leader', () => {
    const g = mk(4);
    toP1(g);
    expect(leaderDon(g)).toBe(1);
    expect(don(g, 'p1')).toMatchObject({ active: 5, given: 1 });
    // 7 DON!! on the field: 7000 + 1000 given − 2000.
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it('9 or less DON!! on the field, given ones included: −2000; 10: none', () => {
    const nine = game({ leader: ID, costArea: { active: 9, rested: 0 } }, { leader: PLAIN_BLUE });
    expect(nine.power(nine.leader('p1'))).toBe(5000);
    const ten = game(
      { leader: { card: ID, don: 1 }, costArea: { active: 9, rested: 0 } },
      { leader: PLAIN_BLUE },
    );
    expect(ten.power(ten.leader('p1'))).toBe(8000); // 7000 + 1000 given, no −2000
  });

  it("the −2000 also holds on the opponent's turn", () => {
    const g = mk(3);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('negated: nothing is given and no −2000', () => {
    const g = mk(4);
    g.state = applyOp(g.state, {
      op: 'modifier',
      mod: {
        kind: 'negate',
        target: g.leader('p1'),
        duration: { kind: 'thisTurn', turn: 3 },
        controller: 'p2',
      },
    }).state;
    toP1(g);
    expect(leaderDon(g)).toBe(0);
    expect(don(g, 'p1')).toMatchObject({ active: 6, given: 0 });
    expect(g.power(g.leader('p1'))).toBe(7000);
  });
});
