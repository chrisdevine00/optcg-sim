/** P-138 Tony Tony.Chopper. */
import { describe, expect, it } from 'vitest';
import { endTurn, mk } from './helpers-prestg2.ts';

const ID = 'P-138';

describe('P-138 Tony Tony.Chopper', () => {
  it("[Opponent's Turn]: +2000 power on the opponent's turn only", () => {
    const g = mk({ characters: [ID] });
    const me = g.find('p1', 'characters', ID);
    expect(g.power(me)).toBe(4000);
    endTurn(g);
    expect(g.power(me)).toBe(6000);
    endTurn(g);
    expect(g.power(me)).toBe(4000);
  });

  it("the opponent's copy gets it on your turn (its owner's opponent's turn), not on its owner's", () => {
    const g = mk({}, { characters: [ID] });
    expect(g.power(g.find('p2', 'characters', ID))).toBe(6000);
    endTurn(g);
    expect(g.power(g.find('p2', 'characters', ID))).toBe(4000);
  });

  it('it is a permanent: a second Chopper gets it too, each only itself', () => {
    const g = mk({ characters: [ID, ID] });
    endTurn(g);
    expect(g.power(g.find('p1', 'characters', ID, 0))).toBe(6000);
    expect(g.power(g.find('p1', 'characters', ID, 1))).toBe(6000);
  });
});
