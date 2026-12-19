/** OP06-025 Camie. */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, none, pick, play, V } from './helpers.ts';
import { canPick, cardsOf, finishOrder, mk } from './helpers-a09g1.ts';

const ID = 'OP06-025';
const FISH = 'ST03-006';
const MER = 'OP03-111'; // {Merfolk}; the vanilla OP03-101 is another [Camie]
const deck = [V.c1, FISH, MER, ID, V.c2, V.c3];

describe('OP06-025 Camie', () => {
  it('[On Play]: look at 4, reveal up to 1 {Fish-Man} or {Merfolk} card other than [Camie] to hand, the rest to the bottom', () => {
    const g = mk({ hand: [ID], deck });
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p1', 'deck', FISH))).toBe(true);
    expect(canPick(g, g.find('p1', 'deck', MER))).toBe(true);
    expect(canPick(g, g.find('p1', 'deck', V.c1))).toBe(false);
    pick(g, [g.find('p1', 'deck', MER)]);
    expect(hand(g, 'p1')).toEqual([MER]);
    expect(g.eventsOfType('CardRevealed').at(-1)!.card).toBe(MER);
    finishOrder(g);
    const after = cardsOf(g, 'p1', 'deck');
    expect(after[0]).toBe(V.c2);
    expect(after).toHaveLength(deck.length - 1);
  });

  it('another [Camie] is not offered (other than [Camie])', () => {
    const g = mk({ hand: [ID], deck });
    play(g, ID);
    expect(canPick(g, g.find('p1', 'deck', ID))).toBe(false);
  });

  it('may take nothing', () => {
    const g = mk({ hand: [ID], deck });
    play(g, ID);
    none(g);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(cardsOf(g, 'p1', 'deck')[0]).toBe(V.c2);
  });

  it('only the top 4 are looked at', () => {
    const g = mk({ hand: [ID], deck: [V.c1, V.c2, V.c3, V.c4, FISH] });
    play(g, ID);
    expect(canPick(g, g.find('p1', 'deck', FISH))).toBe(false);
    none(g);
    finishOrder(g);
  });

  it('takes at most 1 of the two matches', () => {
    const g = mk({ hand: [ID], deck });
    play(g, ID);
    pick(g, [g.find('p1', 'deck', FISH)]);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([FISH]);
  });
});
