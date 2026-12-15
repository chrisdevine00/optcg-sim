/** P-153 Portgas.D.Ace. */
import { describe, expect, it } from 'vitest';
import { expectDecision, none, pick, PLAIN_BLUE, play, V } from './helpers.ts';
import { char, mine } from './helpers-st37.ts';

const ID = 'P-153';

describe('P-153 Portgas.D.Ace', () => {
  const start = () => {
    const g = mine({ leader: PLAIN_BLUE, hand: [ID] }, { characters: [V.c4, V.c5, V.c6] });
    play(g, ID);
    return g;
  };
  it("[On Play] -3000 power to up to 2 of the opponent's Characters this turn", () => {
    const g = start();
    pick(g, [char(g, 'p2', V.c4), char(g, 'p2', V.c5)]);
    expect(g.zone('p2', 'characters').map((c) => c.power)).toEqual([3000, 4000, 8000]);
    g.act({ type: 'endTurn' });
    expect(g.zone('p2', 'characters').map((c) => c.power)).toEqual([6000, 7000, 8000]);
  });
  it('1 or none may be chosen', () => {
    const g = start();
    pick(g, [char(g, 'p2', V.c4)]);
    expect(g.zone('p2', 'characters').map((c) => c.power)).toEqual([3000, 7000, 8000]);
    const h = start();
    none(h);
    expectDecision(h, 'main', 'p1');
  });
});
