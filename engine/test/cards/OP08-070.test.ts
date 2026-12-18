/** OP08-070 Baron Tamago. */
import { describe, expect, it } from 'vitest';
import { accept, dec, decline, don, hand, none, payDon, pick, trash, V } from './helpers.ts';
import { canPick, koBy } from './helpers-w3s.ts';
import { idsOf, mk } from './helpers-op08g3.ts';

const ID = 'OP08-070';
const HIYOKO = 'OP08-073'; // [Viscount Hiyoko], cost 5
const NIWATORI = 'OP08-071'; // [Count Niwatori], cost 6
const start = (h: string[] = [HIYOKO, V.c3], opp = false) =>
  mk(
    { characters: [ID], hand: h, costArea: { active: 3, rested: 0 } },
    {},
    opp ? { turn: 4, activePlayer: 'p2' } : {},
  );

describe('OP08-070 Baron Tamago', () => {
  it('has [Blocker]', () => {
    const g = start();
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
  });

  it('[On K.O.] DON!! −1: plays up to 1 [Viscount Hiyoko] with a cost of 5 or less from your hand', () => {
    const g = start();
    koBy(g, 'p1', ID, 'p2');
    accept(g);
    payDon(g);
    expect(canPick(g, g.find('p1', 'hand', HIYOKO))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', V.c3))).toBe(false);
    pick(g, [g.find('p1', 'hand', HIYOKO)]);
    expect(idsOf(g, 'p1', 'characters')).toEqual([HIYOKO]);
    expect(trash(g, 'p1')).toEqual([ID]);
    expect(hand(g, 'p1')).toEqual([V.c3]);
    expect(don(g, 'p1')).toMatchObject({ active: 2, deck: 8 });
  });

  it("it fires on the opponent's turn too", () => {
    const g = start([HIYOKO], true);
    koBy(g, 'p1', ID, 'p2');
    accept(g);
    payDon(g);
    pick(g, [g.find('p1', 'hand', HIYOKO)]);
    expect(idsOf(g, 'p1', 'characters')).toEqual([HIYOKO]);
  });

  it('"up to 1": may play nothing (the DON!! is still returned)', () => {
    const g = start();
    koBy(g, 'p1', ID, 'p2');
    accept(g);
    payDon(g);
    none(g);
    expect(idsOf(g, 'p1', 'characters')).toEqual([]);
    expect(don(g, 'p1').deck).toBe(8);
  });

  it('"You may": declining returns no DON!! and plays nothing', () => {
    const g = start();
    koBy(g, 'p1', ID, 'p2');
    decline(g);
    expect(idsOf(g, 'p1', 'characters')).toEqual([]);
    expect(don(g, 'p1').deck).toBe(7);
    expect(dec(g)?.kind).toBe('main');
  });

  it('only a card named [Viscount Hiyoko]: [Count Niwatori] is not a candidate', () => {
    const g = start([NIWATORI]);
    koBy(g, 'p1', ID, 'p2');
    accept(g);
    payDon(g);
    expect(canPick(g, g.find('p1', 'hand', NIWATORI))).toBe(false);
  });
});
