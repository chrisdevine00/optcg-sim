/** OP05-054 Monkey.D.Garp. */
import { describe, expect, it } from 'vitest';
import { project } from '../../src/index.ts';
import { cardsOf, finishOrder } from './helpers-a09g1.ts';
import { BLUE, cardsIn, dec, expectDecision, hand, mk, pick, play, V } from './helpers-op05g2.ts';

const ID = 'OP05-054';

describe('OP05-054 Monkey.D.Garp', () => {
  it('[On Play]: draws 2 cards, then places 2 cards from your hand at the bottom of your deck in any order', () => {
    const g = mk({ hand: [ID, V.c7, V.c6], deck: [V.c1, V.c2, V.c3, V.c4] });
    play(g, ID);
    expect(hand(g, 'p1')).toHaveLength(4); // 2 + 2 drawn
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'hand', V.c7), g.find('p1', 'hand', V.c1)]);
    finishOrder(g);
    expect(hand(g, 'p1').sort()).toEqual([V.c2, V.c6].sort());
    const deck = cardsOf(g, 'p1', 'deck');
    expect(deck.slice(0, 2)).toEqual([V.c3, V.c4]);
    expect(deck.slice(2).sort()).toEqual([V.c1, V.c7].sort());
    expect(cardsIn(g, 'p1', 'trash')).toEqual([]);
  });

  it('exactly 2 are placed: a single pick cannot be finished early', () => {
    const g = mk({ hand: [ID, BLUE], deck: [V.c1, V.c2, V.c3] });
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    const first = g.legal().find((a) => a.type === 'pick')!;
    g.act(first);
    expect(dec(g)?.kind).toBe('choose');
    expect(g.legal().some((a) => a.type === 'done')).toBe(false);
  });

  it('a view says that every hand card can be placed, not only those that can be picked first', () => {
    const g = mk({ hand: [ID, V.c7, V.c6], deck: [V.c1, V.c2, V.c3, V.c4] });
    play(g, ID);
    const view = project(g.state, 'p1');
    expect(view.zones.p1.hand).toHaveLength(4);
    expect(view.actions.filter((a) => a.type === 'pick')).toHaveLength(3);
    const all = view.picks!.map((a) => (a.type === 'pick' ? a.choice : null));
    expect([...all].sort()).toEqual(view.zones.p1.hand.map((c) => c.handle).sort());
    expect(project(g.state, 'p2').picks).toBeUndefined();
  });

  it('the drawn cards may be the ones placed', () => {
    const g = mk({ hand: [ID, V.c7], deck: [V.c1, V.c2, V.c3] });
    play(g, ID);
    pick(g, [g.find('p1', 'hand', V.c1), g.find('p1', 'hand', V.c2)]);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([V.c7]);
    expect(cardsOf(g, 'p1', 'deck')).toHaveLength(3);
  });
});
