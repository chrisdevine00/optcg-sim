/** OP07-086 Spandam. */
import { describe, expect, it } from 'vitest';
import { BLUE, expectDecision, none, pick, play, trash } from './helpers.ts';
import { mk, V } from './helpers-op07g3.ts';

const ID = 'OP07-086';
const start = (deck?: string[]) =>
  mk({ hand: [ID], ...(deck ? { deck } : {}) }, { characters: [V.c3] });

describe('OP07-086 Spandam', () => {
  it('[On Play]: trashes 2 cards from the top of your deck and gives up to 1 opponent Character -2 cost', () => {
    const g = start([V.c1, V.c2, BLUE]);
    play(g, ID);
    expect(trash(g, 'p1')).toEqual([V.c2, V.c1]);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.card(g.find('p2', 'characters', V.c3)).cost).toBe(1);
    expectDecision(g, 'main', 'p1');
  });

  it('"up to 1": may lower nothing', () => {
    const g = start();
    play(g, ID);
    none(g);
    expect(g.card(g.find('p2', 'characters', V.c3)).cost).toBe(3);
    expect(trash(g, 'p1')).toHaveLength(2);
  });

  it('with an empty deck nothing is trashed and the cost reduction still applies', () => {
    const g = start([]);
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.card(g.find('p2', 'characters', V.c3)).cost).toBe(1);
    expect(trash(g, 'p1')).toEqual([]);
  });

  it('the reduction lasts only this turn and only on the chosen Character', () => {
    const g = mk({ hand: [ID] }, { characters: [V.c3, V.c4] });
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.card(g.find('p2', 'characters', V.c4)).cost).toBe(4);
    g.act({ type: 'endTurn' });
    expect(g.card(g.find('p2', 'characters', V.c3)).cost).toBe(3);
  });
});
