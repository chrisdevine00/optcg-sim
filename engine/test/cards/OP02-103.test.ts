/** OP02-103 Sengoku. */
import { describe, expect, it } from 'vitest';
import { none } from './helpers.ts';
import { attackLeader, canPick, choose, costOf, mk, RED, V } from './helpers-op02g5.ts';

const ID = 'OP02-103';
const start = (don: number, p1: string[] = []) => {
  const g = mk(
    RED,
    { characters: [{ card: ID, don } as never, ...p1], costArea: { active: 10 - don, rested: 0 } },
    { characters: [V.c3, V.c1] },
  );
  attackLeader(g, g.find('p1', 'characters', ID));
  return g;
};

describe('OP02-103 Sengoku', () => {
  it('[DON!! x1] [When Attacking]: an opponent Character gets -2 cost this turn', () => {
    const g = start(1);
    choose(g, g.find('p2', 'characters', V.c3));
    expect(costOf(g, 'p2', V.c3)).toBe(1);
  });

  it('the cost does not go below 0', () => {
    const g = start(1);
    choose(g, g.find('p2', 'characters', V.c1));
    expect(costOf(g, 'p2', V.c1)).toBe(0);
  });

  it('without a DON!! given nothing happens', () => {
    const g = start(0);
    expect(g.decider).toBe('p2');
    expect(costOf(g, 'p2', V.c3)).toBe(3);
  });

  it('only opponent Characters can be chosen, and "up to 1" may be none', () => {
    const g = start(1, [V.c2]);
    expect(canPick(g, g.find('p1', 'characters', V.c2))).toBe(false);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
    none(g);
    expect(costOf(g, 'p2', V.c3)).toBe(3);
  });

  it('the reduction ends with the turn', () => {
    const g = start(1);
    choose(g, g.find('p2', 'characters', V.c3));
    expect(costOf(g, 'p2', V.c3)).toBe(1);
    // finish the battle and the turn
    while (g.decider === 'p2') {
      const a = g
        .legal()
        .find((x) => x.type === 'block' || x.type === 'endCounter' || x.type === 'trigger');
      if (!a) break;
      g.act(a.type === 'trigger' ? { type: 'trigger', activate: false } : a);
    }
    g.act({ type: 'endTurn' });
    expect(costOf(g, 'p2', V.c3)).toBe(3);
  });
});
