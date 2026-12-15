/** ST37-005 Nami. */
import { describe, expect, it } from 'vitest';
import { expectDecision, pick, PLAIN_BLUE, trash, V } from './helpers.ts';
import { ALA_LEADER, char, mine } from './helpers-st37.ts';

const ID = 'ST37-005';

describe('ST37-005 Nami', () => {
  const start = (leader: string) => {
    const g = mine({ leader, characters: [ID] }, { characters: [V.c3] });
    g.act({ type: 'activate', card: char(g, 'p1', ID), ability: 'activate' });
    return g;
  };
  it("trash this Character: -2000 power to up to 1 opponent's Character until the end of the turn", () => {
    const g = start(ALA_LEADER);
    expect(trash(g, 'p1')).toEqual([ID]);
    pick(g, [char(g, 'p2', V.c3)]);
    expect(g.power(char(g, 'p2', V.c3))).toBe(3000);
    g.act({ type: 'endTurn' });
    expect(g.power(char(g, 'p2', V.c3))).toBe(5000);
  });
  it('with another Leader the cost is paid for nothing', () => {
    const g = start(PLAIN_BLUE);
    expect(trash(g, 'p1')).toEqual([ID]);
    expectDecision(g, 'main', 'p1');
    expect(g.power(char(g, 'p2', V.c3))).toBe(5000);
  });
});
