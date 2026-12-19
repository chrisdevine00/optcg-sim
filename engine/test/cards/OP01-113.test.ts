/** OP01-113 Holedem. */
import { describe, expect, it } from 'vitest';
import { addMost, don, expectDecision, option, V } from './helpers.ts';
import { dn, mk } from './helpers-op06g3.ts';
import { koBy } from './helpers-w3s.ts';

const ID = 'OP01-113';
const start = (opp = false) =>
  mk(
    { characters: [ID, V.c1], costArea: dn(3) },
    { characters: [V.c1] },
    opp ? { turn: 4, activePlayer: 'p2' } : {},
  );

describe('OP01-113 Holedem', () => {
  it('[On K.O.] adds up to 1 DON!! from the DON!! deck, rested', () => {
    const g = start();
    koBy(g, 'p1', ID, 'p2');
    addMost(g);
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 1, deck: 6 });
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([ID]);
  });

  it("it fires on the opponent's turn too", () => {
    const g = start(true);
    koBy(g, 'p1', ID, 'p2');
    addMost(g);
    expect(don(g, 'p1')).toMatchObject({ rested: 1, deck: 6 });
  });

  it('QA-OP01 Q91: "up to 1", the DON!! may be left in the deck', () => {
    const g = start();
    koBy(g, 'p1', ID, 'p2');
    option(g, '0');
    expect(don(g, 'p1')).toMatchObject({ rested: 0, deck: 7 });
    expectDecision(g, 'main', 'p1');
  });

  it("another Character being K.O.'d adds nothing", () => {
    const g = start();
    koBy(g, 'p1', V.c1, 'p2');
    expect(don(g, 'p1').deck).toBe(7);
    expectDecision(g, 'main', 'p1');
  });

  it('with an empty DON!! deck nothing is added', () => {
    const g = mk({ characters: [ID], costArea: dn(10) }, {});
    koBy(g, 'p1', ID, 'p2');
    expect(don(g, 'p1').deck).toBe(0);
    expectDecision(g, 'main', 'p1');
  });
});
