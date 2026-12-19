/** OP06-050 Tashigi. */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, none, pick, play, V } from './helpers.ts';
import { canPick, mk, NAVY, TASHIGI5 } from './helpers-op06g2.ts';
import { finishOrder } from './helpers-luffyace.ts';

const ID = 'OP06-050';
const top5 = (a: string, b: string) => [a, b, V.c1, V.c2, V.c3, V.c4, V.c5];

describe('OP06-050 Tashigi', () => {
  it('[On Play] looks at 5, reveals up to 1 {Navy} card and adds it to your hand; the rest go to the bottom in any order', () => {
    const g = mk({ hand: [ID], deck: top5(NAVY.c2, V.c6) });
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    expect(g.legal().filter((a) => a.type === 'pick')).toHaveLength(1);
    pick(g, [g.zone('p1', 'deck')[0]!.instance]);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([NAVY.c2]);
    expect(g.eventsOfType('CardRevealed').at(-1)!.card).toBe(NAVY.c2);
    // 7 cards in the deck, 1 taken, 4 of the 5 looked at are at the bottom; the 2 unseen stay on top.
    expect(g.zone('p1', 'deck')).toHaveLength(6);
    expect(
      g
        .zone('p1', 'deck')
        .slice(0, 2)
        .map((c) => c.card),
    ).toEqual([V.c4, V.c5]);
  });

  it('another card named [Tashigi] is not a candidate, even though it is {Navy}', () => {
    const g = mk({ hand: [ID], deck: top5(TASHIGI5, NAVY.c1) });
    play(g, ID);
    expect(canPick(g, g.zone('p1', 'deck')[0]!.instance)).toBe(false);
    expect(canPick(g, g.zone('p1', 'deck')[1]!.instance)).toBe(true);
  });

  it('"up to 1": may take nothing even with a {Navy} card in the top 5', () => {
    const g = mk({ hand: [ID], deck: top5(NAVY.c2, V.c6) });
    play(g, ID);
    none(g);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(
      g
        .zone('p1', 'deck')
        .slice(-5)
        .map((c) => c.card),
    ).toContain(NAVY.c2);
  });

  it('with no {Navy} card in the top 5 nothing can be taken', () => {
    const g = mk({ hand: [ID], deck: top5(V.c6, V.c7) });
    play(g, ID);
    if (g.legal().some((a) => a.type === 'done')) none(g);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([]);
  });
});
