/** OP01-088 Desert Spada. */
import { describe, expect, it } from 'vitest';
import { BLUE, dec, expectDecision, hand, none, option, pick, times, trash } from './helpers.ts';
import {
  cardsOf,
  choose,
  counterVs,
  finishOrder,
  triggerVs,
  useCounter,
  V,
} from './helpers-op01g4.ts';

const ID = 'OP01-088';
const top3 = [V.c1, V.c2, V.c3];
const DECK = [...top3, ...times(7, BLUE)];
const start = (deck: string[] = DECK) => counterVs({ hand: [ID], deck }, V.c5);
const deckOf = (g: ReturnType<typeof start>) => cardsOf(g, 'p1', 'deck');

describe('OP01-088 Desert Spada', () => {
  it('[Counter]: +2000 to a Leader for the battle, then looks at 3 and puts them back on top in an order you choose', () => {
    const g = start();
    useCounter(g, ID);
    choose(g, g.leader('p1'));
    expect(g.power(g.leader('p1'))).toBe(7000);
    const d = expectDecision(g, 'choose', 'p1');
    expect(d.options?.map((o) => o.id)).toEqual(['top', 'bottom']);
    option(g, 'top');
    finishOrder(g);
    expect(deckOf(g).slice(0, 3).sort()).toEqual([...top3].sort());
    expect(deckOf(g)).toHaveLength(10);
    expect(trash(g, 'p1')).toEqual([ID]);
  });

  it('QA-OP01 Q70: all 3 go to one end (no 1 on top and 2 below): or all to the bottom', () => {
    const g = start();
    useCounter(g, ID);
    choose(g, g.leader('p1'));
    option(g, 'bottom');
    finishOrder(g);
    expect(deckOf(g).slice(0, 7)).toEqual(times(7, BLUE));
    expect(deckOf(g).slice(7).sort()).toEqual([...top3].sort());
  });

  it('QA-OP01 Q71: usable with 2 or fewer cards in the deck', () => {
    const g = start([V.c1, V.c2]);
    useCounter(g, ID);
    choose(g, g.leader('p1'));
    option(g, 'top');
    finishOrder(g);
    expect(deckOf(g)).toHaveLength(2);
    expect(dec(g)?.kind).toBe('counter');
  });

  it('"up to 1": the +2000 may be declined; the look still happens', () => {
    const g = start();
    useCounter(g, ID);
    none(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expectDecision(g, 'choose', 'p1');
    option(g, 'top');
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('[Trigger]: draws 2 cards, then trashes 1 card from your hand', () => {
    const g = triggerVs(ID, { hand: [V.c4], deck: [V.c1, V.c2, ...times(8, BLUE)] });
    g.act({ type: 'trigger', activate: true });
    expect(hand(g, 'p1')).toHaveLength(3); // V.c4 and the two drawn
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'hand', V.c4)]);
    expect(hand(g, 'p1')).toHaveLength(2);
    expect(trash(g, 'p1')).toContain(V.c4);
  });
});
