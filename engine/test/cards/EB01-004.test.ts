/** EB01-004 Koza. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, pick, V, accept, decline } from './helpers.ts';
import { attackLeader, finishBattle, mk } from './helpers-eb01g1.ts';

const ID = 'EB01-004';

describe('EB01-004 Koza', () => {
  const start = (extra: object = {}) => {
    const g = mk({ characters: [ID], ...extra }, { characters: [V.c5] });
    attackLeader(g, g.find('p1', 'characters', ID));
    return g;
  };

  it('[When Attacking]: -5000 on your active Leader as a cost, then -3000 on an opponent Character', () => {
    const g = start();
    expectDecision(g, 'optional', 'p1');
    accept(g);
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(g.power(g.leader('p1'))).toBe(0);
    expect(g.power(g.find('p2', 'characters', V.c5))).toBe(4000);
  });

  it('the cost may be declined: no change', () => {
    const g = start();
    decline(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(g.power(g.find('p2', 'characters', V.c5))).toBe(7000);
  });

  it('"up to 1": the cost is paid even if no Character is picked', () => {
    const g = start();
    accept(g);
    g.act({ type: 'done' });
    expect(g.power(g.leader('p1'))).toBe(0);
    expect(g.power(g.find('p2', 'characters', V.c5))).toBe(7000);
  });

  it('must not be offered when the Leader is rested (the cost needs an active Leader)', () => {
    const g = start({ leader: { card: 'ST01-001', rested: true } });
    expect(dec(g)?.kind).toBe('block');
  });

  it('both power changes last the turn', () => {
    const g = start();
    accept(g);
    pick(g, [g.find('p2', 'characters', V.c5)]);
    finishBattle(g);
    expect(g.power(g.leader('p1'))).toBe(0);
    expect(g.power(g.find('p2', 'characters', V.c5))).toBe(4000);
  });
});
