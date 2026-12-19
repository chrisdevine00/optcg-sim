/** OP08-034 Wanda. */
import { describe, expect, it } from 'vitest';
import { BLUE, hand, none, play, V } from './helpers.ts';
import { candidates, choose, finishOrder, M1, M3, mk, RED } from './helpers-op08g2.ts';

const ID = 'OP08-034';
const board = (deck: string[]) => mk(RED, { hand: [ID], deck });

describe('OP08-034 Wanda', () => {
  it('[On Play]: looks at 5, takes a {Minks} card other than [Wanda], the rest go to the bottom', () => {
    const g = board([BLUE, M1, M3, ID, V.c1, V.c2, V.c3]);
    play(g, ID);
    expect(candidates(g).sort()).toEqual(
      [g.find('p1', 'deck', M1), g.find('p1', 'deck', M3)].sort(),
    );
    choose(g, g.find('p1', 'deck', M3));
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([M3]);
    expect(g.zone('p1', 'deck')[0]!.card).toBe(V.c2); // the 6th card was not looked at
    expect(
      g
        .zone('p1', 'deck')
        .slice(-4)
        .map((c) => c.card),
    ).toContain(M1);
  });

  it('the 5th card can be taken, the 6th cannot', () => {
    const g = board([BLUE, BLUE, BLUE, BLUE, M1, M3]);
    play(g, ID);
    expect(candidates(g)).toEqual([g.find('p1', 'deck', M1)]);
  });

  it('"up to 1": may add nothing', () => {
    const g = board([M1, BLUE, BLUE, BLUE, BLUE]);
    play(g, ID);
    none(g);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('a non-{Minks} card is not offered', () => {
    const g = board([V.c1, BLUE, ID, BLUE, BLUE]);
    play(g, ID);
    expect(candidates(g)).toEqual([]);
  });
});
