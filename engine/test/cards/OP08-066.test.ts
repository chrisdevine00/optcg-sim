/** OP08-066 Charlotte Brulee. */
import { describe, expect, it } from 'vitest';
import { addMost, dec, don, option } from './helpers.ts';
import { koBy } from './helpers-w3s.ts';
import { idsOf, mk, V } from './helpers-op08g3.ts';

const ID = 'OP08-066';
const start = (opp = false, active = 3) =>
  mk(
    { characters: [ID, V.c1], costArea: { active, rested: 0 } },
    {},
    opp ? { turn: 4, activePlayer: 'p2' } : {},
  );

describe('OP08-066 Charlotte Brulee', () => {
  it('has [Blocker]', () => {
    const g = start();
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
  });

  it('[On K.O.] adds up to 1 DON!! from the DON!! deck, rested', () => {
    const g = start();
    koBy(g, 'p1', ID, 'p2');
    addMost(g);
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 1, deck: 6 });
    expect(idsOf(g, 'p1', 'trash')).toEqual([ID]);
  });

  it("it fires on the opponent's turn too", () => {
    const g = start(true);
    koBy(g, 'p1', ID, 'p2');
    addMost(g);
    expect(don(g, 'p1')).toMatchObject({ rested: 1, deck: 6 });
  });

  it('"up to 1": may add nothing', () => {
    const g = start();
    koBy(g, 'p1', ID, 'p2');
    option(g, '0');
    expect(don(g, 'p1').deck).toBe(7);
    expect(dec(g)?.kind).toBe('main');
  });

  it("another Character being K.O.'d adds nothing", () => {
    const g = start();
    koBy(g, 'p1', V.c1, 'p2');
    expect(dec(g)?.kind).toBe('main');
    expect(don(g, 'p1').deck).toBe(7);
  });

  it('with an empty DON!! deck nothing is added', () => {
    const g = mk({ characters: [ID], costArea: { active: 10, rested: 0 } });
    koBy(g, 'p1', ID, 'p2');
    expect(don(g, 'p1')).toMatchObject({ active: 10, rested: 0, deck: 0 });
  });
});
