/** OP07-041 Gloriosa (Grandma Nyon). */
import { describe, expect, it } from 'vitest';
import {
  BLUE,
  expectDecision,
  finishOrder,
  hand,
  KUJA,
  LILY,
  mk,
  none,
  pick,
  play,
  V,
} from './helpers-op07g2.ts';
import { candidates } from './helpers-a10g1.ts';

const ID = 'OP07-041';
const start = (deck: string[]) => {
  const g = mk({ hand: [ID], deck });
  play(g, ID);
  return g;
};

describe('OP07-041 Gloriosa (Grandma Nyon)', () => {
  it('[On Play]: looks at 5 and adds an [Amazon Lily] or [Kuja Pirates] type card other than [Gloriosa (Grandma Nyon)]', () => {
    const g = start([BLUE, LILY, KUJA, ID, V.c1, V.c2]);
    expectDecision(g, 'choose', 'p1');
    // The {Amazon Lily} and {Kuja Pirates} Characters; a second Gloriosa is excluded by name.
    expect(candidates(g).sort()).toEqual(
      [g.find('p1', 'deck', LILY), g.find('p1', 'deck', KUJA)].sort(),
    );
    pick(g, [g.find('p1', 'deck', KUJA)]);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([KUJA]);
    expect(g.zone('p1', 'deck')[0]!.card).toBe(V.c2); // the 6th card was not looked at
  });

  it('"up to 1": may take nothing, and the rest goes to the bottom', () => {
    const g = start([LILY, BLUE, BLUE, BLUE, BLUE]);
    none(g);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(g.zone('p1', 'deck')).toHaveLength(5);
  });

  it('only the top 5 are looked at', () => {
    const g = start([BLUE, BLUE, BLUE, BLUE, BLUE, LILY]);
    expect(candidates(g)).toEqual([]);
  });

  it('a card of neither type is not a candidate', () => {
    const g = start([V.c1, V.c2, BLUE, BLUE, BLUE]);
    expect(candidates(g)).toEqual([]);
  });
});
