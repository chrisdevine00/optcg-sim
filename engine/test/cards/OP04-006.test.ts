/** OP04-006 Koza. */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, expectDecision, V } from './helpers.ts';
import { attackLeader, finishBattle, mk, shrinkLeader } from './helpers-a09g1.ts';

const ID = 'OP04-006';
const start = (extra: object = {}) => {
  const g = mk({ characters: [ID], ...extra });
  attackLeader(g, g.find('p1', 'characters', ID));
  return g;
};
const pw = (g: ReturnType<typeof mk>) => g.power(g.find('p1', 'characters', ID));

describe('OP04-006 Koza', () => {
  it('[When Attacking]: -5000 on your active Leader as a cost, then +2000 power for Koza', () => {
    const g = start();
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(g.power(g.leader('p1'))).toBe(0);
    expect(pw(g)).toBe(5000);
  });

  it('the cost may be declined: no change', () => {
    const g = start();
    decline(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(pw(g)).toBe(3000);
  });

  it('QA-OP04 Q5: payable when the active Leader is already at 0 power', () => {
    const g = mk({ characters: [ID] });
    shrinkLeader(g, 'p1', 5000);
    attackLeader(g, g.find('p1', 'characters', ID));
    accept(g);
    expect(g.power(g.leader('p1'))).toBe(-5000);
    expect(pw(g)).toBe(5000);
  });

  it('not offered when the Leader is rested', () => {
    const g = start({ leader: { card: 'ST01-001', rested: true } });
    expect(dec(g)?.kind).not.toBe('optional');
    expect(pw(g)).toBe(3000);
  });

  it("the +2000 lasts until the start of your next turn; the Leader's -5000 only this turn", () => {
    const g = start();
    accept(g);
    finishBattle(g);
    g.act({ type: 'endTurn' });
    expect(g.decider).toBe('p2');
    expect(pw(g)).toBe(5000);
    expect(g.power(g.leader('p1'))).toBe(5000);
    g.act({ type: 'endTurn' });
    expect(pw(g)).toBe(3000);
  });
});
