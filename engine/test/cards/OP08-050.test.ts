/** OP08-050 Namule. */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, option, pick, play, V } from './helpers.ts';
import { ids, mk } from './helpers-op08g1.ts';

const ID = 'OP08-050';
const start = () => mk({ hand: [ID, V.c1], deck: [V.c2, V.c3, V.c4] });

describe('OP08-050 Namule', () => {
  it('has [Blocker]', () => {
    const g = start();
    play(g, ID);
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
  });

  it('[On Play]: draws 2, then places 2 hand cards at the bottom of the deck (one end for both)', () => {
    const g = start();
    play(g, ID);
    expect(hand(g, 'p1')).toHaveLength(3);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'hand', V.c1), g.find('p1', 'hand', V.c2)]);
    option(g, 'bottom');
    // "In any order" (review m6b-OP-08 R3): V.c1 placed first ends up above V.c2.
    expectDecision(g, 'order', 'p1');
    g.act({ type: 'order', first: g.find('p1', 'hand', V.c1) });
    expect(hand(g, 'p1')).toEqual([V.c3]);
    const deck = g.zone('p1', 'deck').map((c) => c.card);
    expect(deck).toEqual([V.c4, V.c1, V.c2]);
  });

  it('may place them on top of the deck instead, and a drawn card may be one of them', () => {
    const g = start();
    play(g, ID);
    pick(g, [g.find('p1', 'hand', V.c2), g.find('p1', 'hand', V.c3)]);
    option(g, 'top');
    // The player picks the top card: V.c3 first, then V.c2.
    expectDecision(g, 'order', 'p1');
    g.act({ type: 'order', first: g.find('p1', 'hand', V.c3) });
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(
      g
        .zone('p1', 'deck')
        .slice(0, 2)
        .map((c) => c.card),
    ).toEqual([V.c3, V.c2]);
    expect(g.zone('p1', 'deck')).toHaveLength(3);
  });

  it('exactly 2 are placed: it cannot be finished with fewer', () => {
    const g = start();
    play(g, ID);
    const d = expectDecision(g, 'choose', 'p1');
    expect([d.min, d.max]).toEqual([2, 2]);
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
  });
});
