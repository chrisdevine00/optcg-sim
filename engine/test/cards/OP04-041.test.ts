/** OP04-041 Apis. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  canPick,
  dec,
  decline,
  EB1,
  EB3,
  expectDecision,
  finishOrder,
  hand,
  mk,
  none,
  pick,
  play,
  trash,
  V,
} from './helpers-op04g2.ts';

const ID = 'OP04-041';
const DECK = [V.c4, EB1, V.c5, EB3, V.c6, V.c7, V.c1];

describe('OP04-041 Apis', () => {
  const start = (handCards: string[] = [V.c1, V.c2, V.c3], deck: string[] = DECK) =>
    mk({ hand: [ID, ...handCards], deck });

  it('[On Play] you may trash 2 cards from your hand: looks at 5, adds an {East Blue} card, the rest go to the bottom', () => {
    const g = start();
    play(g, ID);
    expectDecision(g, 'optional', 'p1');
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1), g.find('p1', 'hand', V.c2)]);
    expect(trash(g, 'p1').sort()).toEqual([V.c1, V.c2].sort());
    expect(canPick(g, g.find('p1', 'deck', EB1))).toBe(true);
    expect(canPick(g, g.find('p1', 'deck', EB3))).toBe(true);
    expect(canPick(g, g.find('p1', 'deck', V.c4))).toBe(false);
    pick(g, [g.find('p1', 'deck', EB3)]);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([V.c3, EB3]);
    const deck = g.zone('p1', 'deck').map((c) => c.card);
    expect(deck).toHaveLength(6);
    expect(deck.slice(0, 2)).toEqual([V.c7, V.c1]); // the 6th and 7th cards were not looked at
  });

  it('may be declined: nothing is trashed and the deck is not looked at', () => {
    const g = start();
    play(g, ID);
    decline(g);
    expect(hand(g, 'p1')).toEqual([V.c1, V.c2, V.c3]);
    expect(trash(g, 'p1')).toEqual([]);
    expect(dec(g)?.kind).toBe('main');
  });

  it('"up to 1": may add nothing; the cost stays paid and all 5 go to the bottom', () => {
    const g = start();
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1), g.find('p1', 'hand', V.c2)]);
    none(g);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([V.c3]);
    expect(g.zone('p1', 'deck')[0]!.card).toBe(V.c7);
  });

  it('with no {East Blue} card in the top 5 nothing is added', () => {
    const g = start([V.c1, V.c2], [V.c4, V.c5, V.c6, V.c7, V.c3, EB1]);
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1), g.find('p1', 'hand', V.c2)]);
    if (dec(g)?.kind === 'choose') none(g);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(g.zone('p1', 'deck')[0]!.card).toBe(EB1); // the 6th card was never looked at
  });

  it('must not be payable with fewer than 2 other cards in hand', () => {
    const g = start([V.c1]);
    play(g, ID);
    if (dec(g)?.kind === 'optional') {
      expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
      decline(g);
    }
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(trash(g, 'p1')).toEqual([]);
  });
});
