/** OP07-054 Marguerite. */
import { describe, expect, it } from 'vitest';
import { BLUE, expectDecision, hand, play } from './helpers.ts';
import { mk } from './helpers-op07g3.ts';

const ID = 'OP07-054';

describe('OP07-054 Marguerite', () => {
  it('has [Blocker]', () => {
    const g = mk({ characters: [ID] });
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
  });

  it('[On Play]: draws 1 card', () => {
    const g = mk({ hand: [ID] });
    play(g, ID);
    expect(hand(g, 'p1')).toEqual([BLUE]);
    expect(g.zone('p1', 'deck')).toHaveLength(9);
    expectDecision(g, 'main', 'p1');
  });

  it('draws only for the player who plays it', () => {
    const g = mk({ hand: [ID] });
    play(g, ID);
    expect(hand(g, 'p2')).toHaveLength(0);
  });
});
