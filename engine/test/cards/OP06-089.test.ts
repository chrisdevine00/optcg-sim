/** OP06-089 Taralan. */
import { describe, expect, it } from 'vitest';
import { play, PLAIN_BLUE, V } from './helpers.ts';
import { koedInBattle } from './helpers-op15g2.ts';
import { mk, names } from './helpers-op06g4.ts';

const ID = 'OP06-089';

describe('OP06-089 Taralan', () => {
  it('[On Play] trashes 3 cards from the top of your deck', () => {
    const g = mk({ hand: [ID], deck: [V.c1, V.c2, V.c3, V.c4, V.c5] });
    play(g, ID);
    expect(names(g, 'p1', 'trash')).toEqual(expect.arrayContaining([V.c1, V.c2, V.c3]));
    expect(names(g, 'p1', 'trash')).toHaveLength(3);
    expect(names(g, 'p1', 'deck')).toEqual([V.c4, V.c5]);
  });
  it('[On Play] never touches the opponent deck', () => {
    const g = mk({ hand: [ID], deck: [V.c1, V.c2, V.c3, V.c4] }, { deck: [V.c1, V.c2, V.c3] });
    play(g, ID);
    expect(g.zone('p2', 'deck')).toHaveLength(3);
    expect(g.zone('p2', 'trash')).toHaveLength(0);
  });
  it('[On Play] with fewer than 3 cards in the deck trashes as many as there are', () => {
    const g = mk({ hand: [ID], deck: [V.c1, V.c2] });
    play(g, ID);
    expect(names(g, 'p1', 'trash')).toHaveLength(2);
    expect(g.zone('p1', 'deck')).toHaveLength(0);
  });
  it('[On K.O.] trashes 3 cards from the top of your deck', () => {
    const g = koedInBattle(ID, { leader: PLAIN_BLUE, deck: [V.c1, V.c2, V.c3, V.c4, V.c5] });
    expect(names(g, 'p1', 'trash')).toHaveLength(4); // Taralan and 3 milled
    expect(names(g, 'p1', 'trash')).toContain(ID);
    expect(names(g, 'p1', 'deck')).toEqual([V.c4, V.c5]);
  });
});
