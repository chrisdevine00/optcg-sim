/** OP08-080 Queen. */
import { describe, expect, it } from 'vitest';
import { dec, hand, none, pick, play } from './helpers.ts';
import { canPick } from './helpers-w3s.ts';
import { finishOrder } from './helpers-luffyace.ts';
import { AKP3, AKP5, deckOf, idsOf, mk, V } from './helpers-op08g3.ts';

const ID = 'OP08-080';
const DECK = [V.c1, AKP3, ID, AKP5, V.c2, V.c3]; // the sixth card is not looked at
const start = () => mk({ hand: [ID], deck: deckOf(DECK) });

describe('OP08-080 Queen', () => {
  it('[On Play] looks at 5, adds an {Animal Kingdom Pirates} card to your hand, the rest go to the bottom in any order', () => {
    const g = start();
    play(g, ID);
    pick(g, [g.find('p1', 'deck', AKP3)]);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([AKP3]);
    expect(g.eventsOfType('CardRevealed').length).toBeGreaterThan(0);
    const deck = idsOf(g, 'p1', 'deck');
    expect(deck[0]).toBe(V.c3); // beyond the fifth card: untouched
    expect(deck.slice(-4).sort()).toEqual([V.c1, ID, AKP5, V.c2].sort());
    expect(dec(g)?.kind).toBe('main');
  });

  it('another [Queen] cannot be taken, a card of another type cannot, the sixth card is not seen', () => {
    const g = start();
    play(g, ID);
    expect(canPick(g, g.find('p1', 'deck', ID))).toBe(false);
    expect(canPick(g, g.find('p1', 'deck', V.c1))).toBe(false);
    expect(canPick(g, g.find('p1', 'deck', AKP5))).toBe(true);
    expect(canPick(g, g.find('p1', 'deck', V.c3))).toBe(false);
  });

  it('"up to 1": may take nothing; all 5 go to the bottom', () => {
    const g = start();
    play(g, ID);
    none(g);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(idsOf(g, 'p1', 'deck')[0]).toBe(V.c3);
    expect(idsOf(g, 'p1', 'deck')).toHaveLength(16);
  });

  it('with no {Animal Kingdom Pirates} card among the 5 nothing can be taken', () => {
    const g = mk({ hand: [ID], deck: deckOf([V.c1, V.c2, V.c3, V.c4, V.c5, AKP3]) });
    play(g, ID);
    expect(canPick(g, g.find('p1', 'deck', AKP3))).toBe(false);
  });
});
