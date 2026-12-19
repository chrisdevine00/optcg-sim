/** OP07-022 Otama. */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, none, pick, play, V } from './helpers.ts';
import { canPick, cardsOf, finishOrder, mk } from './helpers-op07g1.ts';

const ID = 'OP07-022';
const WANO_G = 'OP01-043'; // green {Land of Wano}, cost 3
const WANO_G2 = 'OP01-036'; // green {Land of Wano}, cost 1
const deck = [V.c1, WANO_G, 'OP02-084', WANO_G2, V.c2, V.c4];

describe('OP07-022 Otama', () => {
  it('[On Play]: look at 5, reveal up to 1 green {Land of Wano} card other than [Otama] and add it to your hand, the rest go to the bottom', () => {
    const g = mk({ hand: [ID], deck });
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p1', 'deck', WANO_G))).toBe(true);
    expect(canPick(g, g.find('p1', 'deck', WANO_G2))).toBe(true);
    expect(canPick(g, g.find('p1', 'deck', V.c1))).toBe(false);
    pick(g, [g.find('p1', 'deck', WANO_G)]);
    expect(hand(g, 'p1')).toEqual([WANO_G]);
    expect(g.eventsOfType('CardRevealed').at(-1)!.card).toBe(WANO_G);
    finishOrder(g);
    const after = cardsOf(g, 'p1', 'deck');
    expect(after).toHaveLength(deck.length - 1);
    expect(after[0]).toBe(V.c4); // the 6th card was not looked at
  });

  it('[Otama] herself is not a legal pick, and a non-green or non-{Land of Wano} card is not either', () => {
    const g = mk({ hand: [ID], deck: [ID, 'ST03-006', 'EB01-018', V.c1, V.c2, V.c3] });
    // [Otama] (green {Land of Wano}) is excluded by name; [Jinbe] is not green; EB01-018 is green {Land of Wano}
    play(g, ID);
    expect(canPick(g, g.find('p1', 'deck', ID))).toBe(false);
    expect(canPick(g, g.find('p1', 'deck', 'ST03-006'))).toBe(false);
    expect(canPick(g, g.find('p1', 'deck', 'EB01-018'))).toBe(true);
    none(g);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('may take nothing even with a match in the 5 cards', () => {
    const g = mk({ hand: [ID], deck });
    play(g, ID);
    none(g);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(cardsOf(g, 'p1', 'deck')).toHaveLength(deck.length);
  });

  it('only the top 5 are looked at: a match in 6th place is not offered', () => {
    const g = mk({ hand: [ID], deck: [V.c1, V.c2, V.c3, V.c4, V.c5, WANO_G] });
    play(g, ID);
    expect(canPick(g, g.find('p1', 'deck', WANO_G))).toBe(false);
    none(g);
    finishOrder(g);
    expect(cardsOf(g, 'p1', 'deck')[0]).toBe(WANO_G);
  });
});
