/**
 * OP13-003 Gol.D.Roger (Leader, Purple/Red, 7000, 5 Life, {Roger Pirates}/{King of the Pirates}).
 * "If you have any DON!! cards on your field, 1 DON!! card placed during your DON!! Phase is given
 * to your Leader.
 * If you have 9 or less DON!! cards on your field, give this Leader -2000 power."
 * Q&A (OP13): with no DON!! on the field at the start of a turn (your first turn) both DON!! go
 * to the cost area as normal, none is given to the Leader.
 */
import { describe, expect, it } from 'vitest';
import { queries } from '@optcg/engine';
import { atMain, endTurn, LD, pos, ROGER, times, VN } from './helpers-held-ind-gB.ts';
import { scenario } from '../../fixtures/index.ts';
import type { TestGame } from '../../fixtures/index.ts';

const side = (o: object) => ({
  leader: LD.luffy,
  deck: times(10, VN.gordon),
  life: times(3, VN.mohji),
  ...o,
});

/** p2's Main Phase of turn 4; ending p2's turn runs p1's Refresh, Draw and DON!! Phases. */
function intoRogerTurn(p1: object): TestGame {
  const g = pos({ leader: ROGER, deck: times(10, VN.gordon), ...p1 }, {}, 'p2');
  endTurn(g);
  expect(atMain(g, 'p1')).toBe(true);
  return g;
}

const don = (g: TestGame) => queries.don(g.state, 'p1');
const donOnField = (g: TestGame) => {
  const d = don(g);
  return d.active + d.rested + d.given;
};
const given = (g: TestGame) => don(g).given;

describe('OP13-003 Gol.D.Roger', () => {
  it('with DON!! on the field, 1 of the 2 DON!! placed in the DON!! Phase goes to the Leader', () => {
    const g = intoRogerTurn({ costArea: { active: 3, rested: 0 } });
    expect(given(g)).toBe(1);
    expect(don(g).active).toBe(3 + 1);
    expect(donOnField(g)).toBe(5);
    expect(g.card(g.leader('p1')).don).toBe(1);
  });

  it('a DON!! given to the Leader last turn returns in the Refresh Phase and counts as DON!! on the field', () => {
    const g = intoRogerTurn({
      leader: { card: ROGER, don: 1 },
      costArea: { active: 0, rested: 0 },
    });
    // Refresh returns the given DON!! to the cost area (1 on the field), then 2 are placed: 1 is given.
    expect(given(g)).toBe(1);
    expect(don(g).active).toBe(2);
  });

  it('rested DON!! on the field also count as "any DON!! cards on your field"', () => {
    const g = intoRogerTurn({ costArea: { active: 0, rested: 2 } });
    expect(given(g)).toBe(1);
  });

  it('Q&A: with no DON!! on the field at turn start, both DON!! go to the cost area', () => {
    const g = intoRogerTurn({ costArea: { active: 0, rested: 0 } });
    expect(given(g)).toBe(0);
    expect(don(g).active).toBe(2);
    expect(donOnField(g)).toBe(2);
  });

  it('Q&A: on the very first turn of the game no DON!! is given to the Leader', () => {
    const g = scenario({
      turn: 1,
      activePlayer: 'p1',
      firstPlayer: 'p1',
      phase: 'refresh',
      p1: side({ leader: ROGER }),
      p2: side({}),
    });
    // Play on to the Main Phase if the scenario started in the Refresh Phase.
    for (let i = 0; i < 6 && !atMain(g, 'p1'); i++) {
      const a = g.legal().find((x) => x.type !== 'concede');
      if (!a) break;
      g.act(a);
    }
    expect(given(g)).toBe(0);
    expect(don(g).active).toBe(1);
  });

  it('power: 9 or fewer DON!! on the field gives -2000 (7000 base becomes 5000)', () => {
    const g = pos({ leader: ROGER, costArea: { active: 5, rested: 0 } });
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('power: 10 DON!! on the field removes the penalty (7000)', () => {
    const g = pos({ leader: ROGER, costArea: { active: 10, rested: 0 } });
    expect(g.power(g.leader('p1'))).toBe(7000);
  });

  it('power boundary: given and rested DON!! count too; 9 on field is -2000, 10 is not', () => {
    const nine = pos({
      leader: { card: ROGER, don: 2 },
      costArea: { active: 3, rested: 4 },
    });
    expect(donOnField(nine)).toBe(9);
    // 7000 - 2000 + 2 given DON!! x 1000 during the owner's turn.
    expect(nine.power(nine.leader('p1'))).toBe(7000);
    const ten = pos({
      leader: { card: ROGER, don: 2 },
      costArea: { active: 4, rested: 4 },
    });
    expect(donOnField(ten)).toBe(10);
    expect(ten.power(ten.leader('p1'))).toBe(9000);
  });

  it('the -2000 reaches 7000 after the DON!! Phase brings the field to 10', () => {
    const g = intoRogerTurn({ costArea: { active: 8, rested: 0 } });
    expect(donOnField(g)).toBe(10);
    // 7000 base, 1 DON!! given = +1000, no penalty.
    expect(g.power(g.leader('p1'))).toBe(8000);
  });

  it("the opponent's DON!! Phase is not changed by Roger", () => {
    const g = pos(
      { leader: ROGER, costArea: { active: 3, rested: 0 } },
      { costArea: { active: 3, rested: 0 } },
    );
    endTurn(g);
    const d2 = queries.don(g.state, 'p2');
    expect(d2.given).toBe(0);
    expect(d2.active).toBe(5);
  });
});
