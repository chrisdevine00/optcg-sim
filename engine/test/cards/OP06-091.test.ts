/** OP06-091 Victoria Cindry. */
import { describe, expect, it } from 'vitest';
import { play, PLAIN_BLUE, V } from './helpers.ts';
import { fill, mk, names, TBP_L } from './helpers-op06g4.ts';

const ID = 'OP06-091';
const deck = [V.c1, V.c2, V.c3, V.c4, V.c5, V.c6, V.c7];

describe('OP06-091 Victoria Cindry', () => {
  it('[On Play] with a {Thriller Bark Pirates} Leader trashes 5 cards from the top of your deck', () => {
    const g = mk({ leader: TBP_L, hand: [ID], deck });
    play(g, ID);
    expect(names(g, 'p1', 'trash')).toHaveLength(5);
    expect(names(g, 'p1', 'deck')).toEqual([V.c6, V.c7]);
  });
  it('[On Play] with another Leader trashes nothing', () => {
    const g = mk({ leader: PLAIN_BLUE, hand: [ID], deck });
    play(g, ID);
    expect(g.zone('p1', 'trash')).toHaveLength(0);
    expect(g.zone('p1', 'deck')).toHaveLength(7);
  });
  it("never trashes the opponent's deck (Q&A OP06 Q59)", () => {
    const g = mk({ leader: TBP_L, hand: [ID], deck }, { deck: fill(6, V.c1) });
    play(g, ID);
    expect(g.zone('p2', 'deck')).toHaveLength(6);
    expect(g.zone('p2', 'trash')).toHaveLength(0);
  });
  it('trashes as many as the deck holds when it has fewer than 5', () => {
    const g = mk({ leader: TBP_L, hand: [ID], deck: [V.c1, V.c2] });
    play(g, ID);
    expect(g.zone('p1', 'trash')).toHaveLength(2);
  });
});
