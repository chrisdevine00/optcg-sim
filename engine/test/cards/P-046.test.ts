/** P-046 Yamato. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  BLUE,
  dec,
  decline,
  expectDecision,
  game,
  hand,
  PLAIN_BLUE,
  play,
  PURPLE,
  times,
  V,
} from './helpers.ts';

const ID = 'P-046';

describe('P-046 Yamato: [On Play] you may place all cards in hand at the bottom of your deck in any order; if you do, draw that many', () => {
  const DECK = [V.c1, V.c2, V.c3, V.c4, ...times(6, BLUE)];
  const start = (rest: string[]) =>
    game(
      { leader: PLAIN_BLUE, hand: [ID, ...rest], deck: DECK, costArea: { active: 3, rested: 0 } },
      { leader: PLAIN_BLUE },
    );
  /** Answer every ordering question with the first legal order action. */
  const orderAll = (g: ReturnType<typeof start>) => {
    while (dec(g)?.kind === 'order') g.act(g.legal().find((a) => a.type === 'order')!);
  };

  it('places the whole hand at the bottom (owner orders it) and draws as many cards', () => {
    const g = start([PURPLE, V.c5, V.c6]);
    const [c6, c5] = [g.find('p1', 'hand', V.c6), g.find('p1', 'hand', V.c5)];
    play(g, ID);
    accept(g);
    expectDecision(g, 'order', 'p1');
    // Choose the order: V.c6 first, then V.c5, then PURPLE.
    for (const first of [c6, c5]) g.act({ type: 'order', first });
    orderAll(g);
    // Drew the 3 cards that were on top of the deck.
    expect(hand(g, 'p1')).toEqual([V.c1, V.c2, V.c3]);
    expect(g.zone('p1', 'deck').map((c) => c.card)).toEqual([
      V.c4,
      ...times(6, BLUE),
      V.c6,
      V.c5,
      PURPLE,
    ]);
    // Yamato stays on the field.
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
  });

  it('declining keeps the hand and draws nothing', () => {
    const g = start([PURPLE, V.c5]);
    play(g, ID);
    decline(g);
    expect(hand(g, 'p1')).toHaveLength(2);
    expect(g.zone('p1', 'deck')).toHaveLength(10);
  });

  it('with an empty hand (Yamato was the only card) nothing is placed and 0 are drawn', () => {
    const g = start([]);
    play(g, ID);
    if (dec(g)?.kind === 'optional') accept(g);
    orderAll(g);
    expect(hand(g, 'p1')).toHaveLength(0);
    expect(g.zone('p1', 'deck')).toHaveLength(10);
  });

  it('all or nothing: with a single card in hand it is placed and 1 is drawn', () => {
    const g = start([PURPLE]);
    play(g, ID);
    accept(g);
    orderAll(g);
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(
      g
        .zone('p1', 'deck')
        .slice(-1)
        .map((c) => c.card),
    ).toEqual([PURPLE]);
    expect(g.zone('p1', 'deck')).toHaveLength(10);
  });

  it('the opponent hand and deck are untouched', () => {
    const g = start([PURPLE, V.c5]);
    play(g, ID);
    accept(g);
    orderAll(g);
    expect(hand(g, 'p2')).toHaveLength(0);
    expect(g.zone('p2', 'deck')).toHaveLength(10);
  });
});
