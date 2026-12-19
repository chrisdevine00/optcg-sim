/** OP04-045 King. */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, play } from './helpers.ts';
import { mk, WS_LEADER } from './helpers-op04g3.ts';

const ID = 'OP04-045';
const start = () => mk({ leader: WS_LEADER, hand: [ID] });

describe('OP04-045 King', () => {
  it('[On Play] draws 1 card', () => {
    const g = start();
    play(g, ID);
    expectDecision(g, 'main', 'p1');
    expect(hand(g, 'p1')).toHaveLength(1);
    expect(g.zone('p1', 'deck')).toHaveLength(9);
  });

  it('draws exactly 1, not 2', () => {
    const g = start();
    play(g, ID);
    expect(hand(g, 'p1')).toEqual(['OP02-060']);
  });

  it('does not draw when it is only on the field (not played)', () => {
    const g = mk({ leader: WS_LEADER, characters: [ID] });
    expect(hand(g, 'p1')).toEqual([]);
  });

  it("does not draw for the opponent playing nothing: the opponent's hand stays empty", () => {
    const g = start();
    play(g, ID);
    expect(hand(g, 'p2')).toEqual([]);
  });
});
