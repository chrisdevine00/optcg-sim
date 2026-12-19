/** OP07-046 Sengoku. */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, none, pick, play, V } from './helpers.ts';
import { BLUE_LEADER, canPick, cardsOf, finishOrder, mk } from './helpers-op07g1.ts';

const ID = 'OP07-046';
const WEEVIL = 'ST03-002';
const MIHAWK = 'OP02-055';
const deck = [V.c1, WEEVIL, V.c2, MIHAWK, V.c3, V.c4];

const start = (d = deck) => mk({ leader: BLUE_LEADER, hand: [ID], deck: d });

describe('OP07-046 Sengoku', () => {
  it('[On Play]: look at 5, reveal up to 1 {The Seven Warlords of the Sea} card and add it to your hand, the rest go to the bottom', () => {
    const g = start();
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p1', 'deck', WEEVIL))).toBe(true);
    expect(canPick(g, g.find('p1', 'deck', MIHAWK))).toBe(true);
    expect(canPick(g, g.find('p1', 'deck', V.c1))).toBe(false);
    pick(g, [g.find('p1', 'deck', MIHAWK)]);
    expect(hand(g, 'p1')).toEqual([MIHAWK]);
    expect(g.eventsOfType('CardRevealed').at(-1)!.card).toBe(MIHAWK);
    finishOrder(g);
    const after = cardsOf(g, 'p1', 'deck');
    expect(after).toHaveLength(deck.length - 1);
    expect(after[0]).toBe(V.c4);
  });

  it('may take nothing even with a match among the 5', () => {
    const g = start();
    play(g, ID);
    none(g);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(cardsOf(g, 'p1', 'deck')).toHaveLength(deck.length);
  });

  it('only the top 5 are looked at', () => {
    const g = start([V.c1, V.c2, V.c3, V.c4, V.c5, WEEVIL]);
    play(g, ID);
    expect(canPick(g, g.find('p1', 'deck', WEEVIL))).toBe(false);
    none(g);
    finishOrder(g);
    expect(cardsOf(g, 'p1', 'deck')[0]).toBe(WEEVIL);
  });

  it('takes at most 1 card although several match', () => {
    const g = start();
    play(g, ID);
    pick(g, [g.find('p1', 'deck', WEEVIL)]);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([WEEVIL]);
  });
});
