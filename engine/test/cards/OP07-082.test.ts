/** OP07-082 Captain John. */
import { describe, expect, it } from 'vitest';
import { BLUE, expectDecision, none, pick, play, trash } from './helpers.ts';
import { ids, mk, V } from './helpers-op07g3.ts';

const ID = 'OP07-082';
const start = (deck?: string[]) =>
  mk({ hand: [ID], ...(deck ? { deck } : {}) }, { characters: [V.c3] });

describe('OP07-082 Captain John', () => {
  it('[On Play]: trashes 2 cards from the top of your deck and gives up to 1 opponent Character -1 cost', () => {
    const g = start([V.c1, V.c2, BLUE]);
    play(g, ID);
    expect(trash(g, 'p1')).toEqual([V.c2, V.c1]);
    expect(g.zone('p1', 'deck')).toHaveLength(1);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.card(g.find('p2', 'characters', V.c3)).cost).toBe(2);
    expectDecision(g, 'main', 'p1');
  });

  it('"up to 1": may lower nothing (the cards are still trashed)', () => {
    const g = start();
    play(g, ID);
    none(g);
    expect(trash(g, 'p1')).toHaveLength(2);
    expect(g.card(g.find('p2', 'characters', V.c3)).cost).toBe(3);
  });

  it('only Characters of the opponent are candidates; with none the effect just trashes', () => {
    const g = mk({ hand: [ID], characters: [V.c2] });
    play(g, ID);
    expectDecision(g, 'main', 'p1');
    expect(ids(g, 'p1', 'characters')).toContain(V.c2);
    expect(trash(g, 'p1')).toHaveLength(2);
  });
});
