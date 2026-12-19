/** ST04-006 Sasaki. */
import { describe, expect, it } from 'vitest';
import { accept, decline, don, hand, mk, payDon, play, V } from './helpers-st0109g3.ts';

const ID = 'ST04-006';
const start = () => mk({ hand: [ID, V.c1] });

describe('ST04-006 Sasaki', () => {
  it('[On Play] DON!! -1: draws 1 card', () => {
    const g = start();
    play(g, ID);
    accept(g);
    payDon(g);
    expect(hand(g, 'p1')).toHaveLength(2);
    expect(g.zone('p1', 'deck')).toHaveLength(9);
    expect(don(g, 'p1').deck).toBe(1);
  });

  it('declining the DON!! -1 draws nothing and returns nothing', () => {
    const g = start();
    play(g, ID);
    decline(g);
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(don(g, 'p1').deck).toBe(0);
  });

  it('with every DON!! rested the rested DON!! can still be returned', () => {
    const g = mk({ hand: [ID], costArea: { active: 3, rested: 0 } });
    play(g, ID);
    accept(g);
    payDon(g);
    expect(hand(g, 'p1')).toHaveLength(1);
  });
});
