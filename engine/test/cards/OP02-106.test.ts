/** OP02-106 Tsuru. */
import { describe, expect, it } from 'vitest';
import { none, play } from './helpers.ts';
import { canPick, choose, costOf, mk, RED, V } from './helpers-op02g5.ts';

const ID = 'OP02-106';
const start = () => {
  const g = mk(RED, { hand: [ID], characters: [V.c2] }, { characters: [V.c4, V.c1] });
  play(g, ID);
  return g;
};

describe('OP02-106 Tsuru', () => {
  it('[On Play]: an opponent Character gets -2 cost this turn', () => {
    const g = start();
    choose(g, g.find('p2', 'characters', V.c4));
    expect(costOf(g, 'p2', V.c4)).toBe(2);
  });

  it('the cost does not go below 0', () => {
    const g = start();
    choose(g, g.find('p2', 'characters', V.c1));
    expect(costOf(g, 'p2', V.c1)).toBe(0);
  });

  it('only opponent Characters may be chosen; "up to 1" may be none', () => {
    const g = start();
    expect(canPick(g, g.find('p1', 'characters', V.c2))).toBe(false);
    none(g);
    expect(costOf(g, 'p2', V.c4)).toBe(4);
  });

  it('the reduction ends with the turn', () => {
    const g = start();
    choose(g, g.find('p2', 'characters', V.c4));
    g.act({ type: 'endTurn' });
    expect(costOf(g, 'p2', V.c4)).toBe(4);
  });

  it('with no opponent Character nothing is asked', () => {
    const g = mk(RED, { hand: [ID] });
    play(g, ID);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
    expect(g.decider).toBe('p1');
  });
});
