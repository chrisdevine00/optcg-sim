/** P-092 Koby. */
import { describe, expect, it } from 'vitest';
import { finishBattle } from './helpers-w4sb.ts';
import { endTurn, mk, NAVY_LEADER, SHC_LEADER } from './helpers-prestg2.ts';
import { boost } from './helpers-op15g1.ts';

const ID = 'P-092';
const attack = (g: ReturnType<typeof mk>) => {
  g.act({ type: 'attack', attacker: g.find('p1', 'characters', ID), target: g.leader('p2') });
  finishBattle(g);
};

describe('P-092 Koby', () => {
  it("[Opponent's Turn]: gets -3000 power on the opponent's turn only", () => {
    const g = mk({ characters: [ID] });
    const me = g.find('p1', 'characters', ID);
    expect(g.power(me)).toBe(7000);
    endTurn(g);
    expect(g.power(me)).toBe(4000);
    endTurn(g);
    expect(g.power(me)).toBe(7000);
  });

  it("[When Attacking]: with a {Navy} Leader, the Leader's base power becomes 7000 until the end of the opponent's next turn", () => {
    const g = mk({ leader: NAVY_LEADER, characters: [ID] });
    expect(g.power(g.leader('p1'))).toBe(5000);
    attack(g);
    expect(g.power(g.leader('p1'))).toBe(7000);
    endTurn(g); // the opponent's turn: still 7000
    expect(g.power(g.leader('p1'))).toBe(7000);
    endTurn(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('only the base power changes: a +3000 boost stays on top of the new base of 7000', () => {
    const g = mk({ leader: { card: NAVY_LEADER }, characters: [ID] });
    boost(g, g.leader('p1'), 3000);
    attack(g);
    expect(g.power(g.leader('p1'))).toBe(10000);
  });

  it('without a {Navy} Leader nothing happens', () => {
    const g = mk({ leader: SHC_LEADER, characters: [ID] });
    attack(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });
});
