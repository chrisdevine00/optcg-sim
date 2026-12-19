/** OP07-053 Portgas.D.Ace. */
import { describe, expect, it } from 'vitest';
import { BLUE, expectDecision, game, hand, option, pick, play, PLAIN_BLUE, V } from './helpers.ts';

const ID = 'OP07-053';
const start = () => {
  const g = game(
    {
      leader: PLAIN_BLUE,
      hand: [ID, V.c1, V.c2],
      deck: [BLUE, BLUE, BLUE, V.c3],
      costArea: { active: 5, rested: 0 },
    },
    { leader: PLAIN_BLUE },
  );
  play(g, ID);
  return g;
};

describe('OP07-053 Portgas.D.Ace', () => {
  it('has [Blocker]', () => {
    const g = start();
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
  });

  it('[On Play]: draws 2, then places 2 hand cards at the bottom of the deck', () => {
    const g = start();
    expect(hand(g, 'p1')).toHaveLength(4);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'hand', V.c1), g.find('p1', 'hand', V.c2)]);
    option(g, 'bottom');
    // "In any order" (review m6b-OP-08 R3): the owner orders the pair.
    expectDecision(g, 'order', 'p1');
    g.act({ type: 'order', first: g.find('p1', 'hand', V.c1) });
    expect(hand(g, 'p1')).toEqual([BLUE, BLUE]);
    const deck = g.zone('p1', 'deck').map((c) => c.card);
    expect(deck).toHaveLength(4);
    expect(deck[1]).toBe(V.c3);
    expect(deck.slice(2).sort()).toEqual([V.c1, V.c2].sort());
    expectDecision(g, 'main', 'p1');
  });

  it('may place them on top instead (one end for both cards)', () => {
    const g = start();
    pick(g, [g.find('p1', 'hand', V.c1), g.find('p1', 'hand', V.c2)]);
    option(g, 'top');
    expectDecision(g, 'order', 'p1');
    g.act({ type: 'order', first: g.find('p1', 'hand', V.c1) });
    const deck = g.zone('p1', 'deck').map((c) => c.card);
    expect(deck.slice(0, 2).sort()).toEqual([V.c1, V.c2].sort());
    expect(deck[3]).toBe(V.c3);
  });

  it('a drawn card may be one of the two placed', () => {
    const g = start();
    pick(g, [g.find('p1', 'hand', BLUE), g.find('p1', 'hand', V.c1)]);
    option(g, 'bottom');
    expectDecision(g, 'order', 'p1');
    g.act({ type: 'order', first: g.find('p1', 'hand', V.c1) });
    expect(hand(g, 'p1').sort()).toEqual([BLUE, V.c2].sort());
  });
});
