/** ST03-017 Love-Love Mellow. */
import { describe, expect, it } from 'vitest';
import {
  counterG,
  endCounter,
  hand,
  none,
  pick,
  takeDamage,
  useCounter,
  V,
} from './helpers-st0109g2.ts';

const ID = 'ST03-017';

describe('ST03-017 Love-Love Mellow', () => {
  it('[Counter]: +4000 power during this battle, then draws 1 with 3 or less cards in hand', () => {
    const g = counterG({ hand: [ID, V.c1, V.c2, V.c3], deck: [V.c4, V.c5] });
    useCounter(g, ID);
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(9000);
    expect(hand(g, 'p1')).toHaveLength(4); // 3 left + 1 drawn
    endCounter(g);
    expect(g.life('p1')).toBe(3);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('Q54: with 4 cards in hand including this one, it still draws (the Event is in the trash)', () => {
    const g = counterG({ hand: [ID, V.c1, V.c2, V.c3], deck: [V.c4] });
    useCounter(g, ID);
    pick(g, [g.leader('p1')]);
    expect(hand(g, 'p1')).toContain(V.c4);
  });

  it('with 4 cards left in hand it does not draw', () => {
    const g = counterG({ hand: [ID, V.c1, V.c2, V.c3, V.c4], deck: [V.c5] });
    useCounter(g, ID);
    pick(g, [g.leader('p1')]);
    expect(hand(g, 'p1')).toHaveLength(4);
    expect(hand(g, 'p1')).not.toContain(V.c5);
  });

  it('the draw does not depend on the +4000: skipping the pick still draws ("Then")', () => {
    const g = counterG({ hand: [ID], deck: [V.c4, V.c5] });
    useCounter(g, ID);
    none(g);
    expect(hand(g, 'p1')).toEqual([V.c4]);
    expect(g.power(g.leader('p1'))).toBe(5000);
    endCounter(g);
    takeDamage(g);
    expect(g.life('p1')).toBe(2);
  });
});
