/** OP06-051 Tsuru. */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, expectDecision, hand, pick, play, V } from './helpers.ts';
import { mk } from './helpers-op06g2.ts';

const ID = 'OP06-051';

describe('OP06-051 Tsuru', () => {
  it('[On Play] you may trash 2 cards from your hand: your opponent returns 1 of their Characters to their hand', () => {
    const g = mk({ hand: [ID, V.c1, V.c2] }, { characters: [V.c3, V.c4] });
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1), g.find('p1', 'hand', V.c2)]);
    // Q23: the opponent chooses which Character returns.
    expectDecision(g, 'choose', 'p2');
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(hand(g, 'p2')).toEqual([V.c4]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c3]);
    expect(g.zone('p1', 'trash')).toHaveLength(2);
  });

  it('may be declined: nothing is trashed or returned', () => {
    const g = mk({ hand: [ID, V.c1, V.c2] }, { characters: [V.c3] });
    play(g, ID);
    decline(g);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
    expect(hand(g, 'p1')).toEqual([V.c1, V.c2]);
  });

  it('with fewer than 2 cards in hand the cost cannot be paid', () => {
    const g = mk({ hand: [ID, V.c1] }, { characters: [V.c3] });
    play(g, ID);
    expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
    decline(g);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });

  it('with no opponent Character the 2 cards are still trashed and nothing returns', () => {
    const g = mk({ hand: [ID, V.c1, V.c2] }, {});
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1), g.find('p1', 'hand', V.c2)]);
    expect(dec(g)?.kind).toBe('main');
    expect(g.zone('p1', 'trash')).toHaveLength(2);
  });
});
