/**
 * Review m6b-EB-01 R1: QA-EB01 Q8 (EB01-022 Inazuma after Emporio.Ivankov's [End of Your Turn]) is
 * not an engine gap. OP02-049 has no script, so with the real Leader only Inazuma's ability
 * activates; with Ivankov's ability planted the engine offers the order of the two [End of Your
 * Turn] effects (CR 8-6-1) and the Ivankov-first order draws 4, as the ruling says.
 */
import { describe, expect, it } from 'vitest';
import { withAbilities, internals, type Ability } from '../../../src/testing.ts';
import { dec, hand, V } from '../helpers.ts';
import { mk } from '../helpers-eb01g1.ts';

const deck = [V.c2, V.c3, V.c4, V.c5, V.c6];
const ivankov = {
  id: 'ivankov',
  kind: 'auto',
  when: ['endOfYourTurn'],
  effect: [{ if: { cmp: [{ hand: 'you' }, '=', 0] }, then: [{ do: { draw: 2 } }] }],
} as unknown as Ability;

describe('review EB-01 R1: QA-EB01 Q8 is a coverage gap (OP02-049 unscripted), not an engine gap', () => {
  it('OP02-049 Emporio.Ivankov has no ability in the engine', () => {
    const g = mk({ leader: 'OP02-049', characters: ['EB01-022'], hand: [], deck });
    expect(internals(g.state).defs['OP02-049']!.abilities).toEqual([]);
    g.act({ type: 'endTurn' });
    expect(g.legal().some((a) => a.type === 'order')).toBe(false);
    expect(hand(g, 'p1')).toHaveLength(2);
  });

  it('with Ivankov planted, both orders are offered and Ivankov first draws 4 (Q8)', () => {
    const g = mk({ leader: 'OP02-049', characters: ['EB01-022'], hand: [], deck });
    g.state = withAbilities(g.state, 'OP02-049', [ivankov]);
    g.act({ type: 'endTurn' });
    expect(dec(g)?.kind).toBe('order');
    const orders = g.legal().filter((a) => a.type === 'order');
    expect(orders).toHaveLength(2);
    const leader = g.leader('p1');
    const first = orders.find((a) => 'first' in a && String(a.first).startsWith(leader));
    g.act(first ?? orders[0]!);
    expect(hand(g, 'p1')).toHaveLength(4);
  });

  it('with Ivankov planted, Inazuma first draws only 2 (the order matters, so it is the player’s)', () => {
    const g = mk({ leader: 'OP02-049', characters: ['EB01-022'], hand: [], deck });
    g.state = withAbilities(g.state, 'OP02-049', [ivankov]);
    g.act({ type: 'endTurn' });
    const orders = g.legal().filter((a) => a.type === 'order');
    const leader = g.leader('p1');
    const inazumaFirst = orders.find((a) => 'first' in a && !String(a.first).startsWith(leader));
    g.act(inazumaFirst!);
    expect(hand(g, 'p1')).toHaveLength(2);
  });
});
