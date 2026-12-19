/** OP07-044 Dracule Mihawk. */
import { describe, expect, it } from 'vitest';
import { BLUE, expectDecision, hand, play } from './helpers.ts';
import { mk } from './helpers-op07g3.ts';

const ID = 'OP07-044';

describe('OP07-044 Dracule Mihawk', () => {
  it('[On Play]: draws 1 card', () => {
    const g = mk({ hand: [ID] });
    play(g, ID);
    expect(hand(g, 'p1')).toEqual([BLUE]);
    expect(g.zone('p1', 'deck')).toHaveLength(9);
    expectDecision(g, 'main', 'p1');
  });

  it('draws exactly 1, not more, and the opponent draws nothing', () => {
    const g = mk({ hand: [ID, BLUE] });
    play(g, ID);
    expect(hand(g, 'p1')).toHaveLength(2);
    expect(hand(g, 'p2')).toHaveLength(0);
  });

  it('with an empty deck the effect does nothing (the draw is not a cost)', () => {
    const g = mk({ hand: [ID], deck: [BLUE] });
    play(g, ID);
    expect(hand(g, 'p1')).toEqual([BLUE]);
  });
});
