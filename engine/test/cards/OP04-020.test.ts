/** OP04-020 Issho (Leader). */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, don, none, pick, V } from './helpers.ts';
import { withAbilities } from '../../src/testing.ts';
import { canPick, mk, rested } from './helpers-a09g1.ts';

const ID = 'OP04-020';
const start = (p1: object = {}, p2: object = {}) =>
  mk(
    {
      leader: { card: ID, don: 1 } as never,
      characters: [rested(V.c5), rested(V.c2)],
      costArea: { active: 9, rested: 0 },
      ...p1,
    },
    { characters: [V.c3], ...p2 },
  );

describe('OP04-020 Issho', () => {
  it('[DON!! x1] [Your Turn]: all of your opponent Characters get -1 cost', () => {
    const g = start();
    expect(g.card(g.find('p2', 'characters', V.c3)).cost).toBe(2);
  });

  it('without a DON!! given to the Leader, no cost reduction', () => {
    const g = start({ leader: ID });
    expect(g.card(g.find('p2', 'characters', V.c3)).cost).toBe(3);
  });

  it('only the opponent Characters, and only on your turn', () => {
    const g = start();
    expect(g.card(g.find('p1', 'characters', V.c5)).cost).toBe(5);
    g.act({ type: 'endTurn' });
    g.act({ type: 'optional', accept: false });
    expect(g.decider).toBe('p2');
    expect(g.card(g.find('p2', 'characters', V.c3)).cost).toBe(3);
  });

  it('[End of Your Turn] (1): sets up to 1 of your Characters with a cost of 5 or less as active', () => {
    const g = start();
    g.act({ type: 'endTurn' });
    expectDecision(g, 'optional', 'p1');
    g.act({ type: 'optional', accept: true });
    expect(canPick(g, g.find('p1', 'characters', V.c5))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', V.c2))).toBe(true);
    pick(g, [g.find('p1', 'characters', V.c5)]);
    expect(g.card(g.find('p1', 'characters', V.c5)).rested).toBe(false);
    expect(g.card(g.find('p1', 'characters', V.c2)).rested).toBe(true);
    expect(don(g, 'p1').rested).toBeGreaterThanOrEqual(1);
  });

  it('a Character with a cost of 6 or more cannot be chosen; the cost may be declined', () => {
    const g = start({ characters: [rested(V.c6), rested(V.c2)] });
    g.act({ type: 'endTurn' });
    g.act({ type: 'optional', accept: true });
    expect(canPick(g, g.find('p1', 'characters', V.c6))).toBe(false);
    none(g);
    const h = start();
    h.act({ type: 'endTurn' });
    h.act({ type: 'optional', accept: false });
    expect(h.card(h.find('p1', 'characters', V.c5)).rested).toBe(true);
  });

  it('R2: the End of Your Turn ability needs no DON!! given to the Leader', () => {
    const g = start({ leader: ID });
    g.act({ type: 'endTurn' });
    expectDecision(g, 'optional', 'p1');
  });

  it('QA-OP04 Q13: a DON!! made active by another [End of Your Turn] effect can pay the (1)', () => {
    const g = mk({
      leader: ID,
      characters: [rested(V.c5), V.c3],
      costArea: { active: 0, rested: 10 },
    });
    g.state = withAbilities(g.state, V.c3, [
      {
        id: 'e',
        kind: 'auto',
        when: ['endOfYourTurn'],
        effect: [{ do: { setActive: { from: 'donCostArea', owner: 'you', pick: { upTo: 1 } } } }],
      } as never,
    ]);
    g.act({ type: 'endTurn' });
    g.act(g.legal().find((a) => a.type === 'order' && a.first.endsWith('#e'))!);
    g.act({ type: 'pick', choice: { option: '1' } });
    expectDecision(g, 'optional', 'p1');
    g.act({ type: 'optional', accept: true });
    pick(g, [g.find('p1', 'characters', V.c5)]);
    expect(g.card(g.find('p1', 'characters', V.c5)).rested).toBe(false);
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 10 });
  });
});
