/**
 * Review m6b-EB-01 R1: QA-EB01 Q8 (EB01-022 Inazuma after Emporio.Ivankov's [End of Your Turn]).
 * It was a coverage gap, not an engine gap: OP02-049 is now scripted (OP-02), so the real Leader
 * and Inazuma both have an [End of Your Turn], the engine offers the order of the two (CR 8-6-1)
 * and the Ivankov-first order draws 4, as the ruling says.
 */
import { describe, expect, it } from 'vitest';
import { internals } from '../../../src/testing.ts';
import { dec, hand, V } from '../helpers.ts';
import { mk } from '../helpers-eb01g1.ts';

const deck = [V.c2, V.c3, V.c4, V.c5, V.c6];

describe('review EB-01 R1: QA-EB01 Q8 with the real OP02-049 Emporio.Ivankov', () => {
  it('OP02-049 Emporio.Ivankov has its [End of Your Turn] ability in the engine', () => {
    const g = mk({ leader: 'OP02-049', characters: ['EB01-022'], hand: [], deck });
    expect(internals(g.state).defs['OP02-049']!.abilities).toHaveLength(1);
  });

  it('with the real Leader, both orders are offered and Ivankov first draws 4 (Q8)', () => {
    const g = mk({ leader: 'OP02-049', characters: ['EB01-022'], hand: [], deck });
    g.act({ type: 'endTurn' });
    expect(dec(g)?.kind).toBe('order');
    const orders = g.legal().filter((a) => a.type === 'order');
    expect(orders).toHaveLength(2);
    const leader = g.leader('p1');
    const first = orders.find((a) => 'first' in a && String(a.first).startsWith(leader));
    g.act(first ?? orders[0]!);
    expect(hand(g, 'p1')).toHaveLength(4);
  });

  it('with the real Leader, Inazuma first draws only 2 (the order matters, so it is the player’s)', () => {
    const g = mk({ leader: 'OP02-049', characters: ['EB01-022'], hand: [], deck });
    g.act({ type: 'endTurn' });
    const orders = g.legal().filter((a) => a.type === 'order');
    const leader = g.leader('p1');
    const inazumaFirst = orders.find((a) => 'first' in a && !String(a.first).startsWith(leader));
    g.act(inazumaFirst!);
    expect(hand(g, 'p1')).toHaveLength(2);
  });
});
