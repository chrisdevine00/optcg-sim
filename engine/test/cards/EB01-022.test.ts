/** EB01-022 Inazuma. */
import { describe, expect, it } from 'vitest';
import { dec, hand, V } from './helpers.ts';
import { withAbilities, type Ability } from '../../src/testing.ts';
import { mk } from './helpers-eb01g1.ts';

const ID = 'EB01-022';
const deck = [V.c2, V.c3, V.c4, V.c5, V.c6];

describe('EB01-022 Inazuma', () => {
  const end = (h: string[], leader = 'ST01-001') => {
    const g = mk({ leader, characters: [ID], hand: h, deck });
    g.act({ type: 'endTurn' });
    return g;
  };

  it('[End of Your Turn]: with 2 or less cards in hand, draws 2', () => {
    const g = end([V.c1, V.c1]);
    expect(hand(g, 'p1')).toEqual([V.c1, V.c1, V.c2, V.c3]);
  });

  it('0 cards in hand also counts as 2 or less', () => {
    const g = end([]);
    expect(hand(g, 'p1')).toEqual([V.c2, V.c3]);
  });

  it('boundary: with 3 cards in hand nothing is drawn', () => {
    const g = end([V.c1, V.c1, V.c1]);
    expect(hand(g, 'p1')).toEqual([V.c1, V.c1, V.c1]);
    expect(g.zone('p1', 'deck')).toHaveLength(5);
  });

  it('only at the end of your own turn: no draw on the opponent turn change', () => {
    const g = end([V.c1, V.c1, V.c1]);
    expect(dec(g)?.player).toBe('p2');
    expect(hand(g, 'p1')).toHaveLength(3);
  });

  it("QA-EB01 EB01-022: after another [End of Your Turn] draw (here Emporio.Ivankov's, planted) it reads the hand when it resolves and draws 2 more", () => {
    const g = mk({ leader: 'OP02-049', characters: [ID], hand: [], deck });
    g.state = withAbilities(g.state, 'OP02-049', [
      {
        id: 'ivankov',
        kind: 'auto',
        when: ['endOfYourTurn'],
        effect: [{ if: { cmp: [{ hand: 'you' }, '=', 0] }, then: [{ do: { draw: 2 } }] }],
      } as unknown as Ability,
    ]);
    g.act({ type: 'endTurn' });
    const orders = g.legal().filter((a) => a.type === 'order');
    expect(orders.length).toBe(2);
    g.act(orders[0]!);
    expect(hand(g, 'p1')).toEqual([V.c2, V.c3, V.c4, V.c5]);
  });
});
