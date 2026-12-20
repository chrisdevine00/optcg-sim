/** P-002 I Smell Adventure!!! */
import { describe, expect, it } from 'vitest';
import { acceptTrigger, dn, mk, trigGame, V } from './helpers-st0109g6.ts';
import { dec, expectDecision, hand, payDon, play, times, trash } from './helpers.ts';

const ID = 'P-002';
const start = (others: string[], deck = 10) =>
  mk({ hand: [ID, ...others], deck: times(deck, V.c7), costArea: dn(3) });

describe('P-002 I Smell Adventure!!!', () => {
  it('[Main] the rest of the hand goes into the deck, the deck is shuffled, and as many cards are drawn', () => {
    const g = start([V.c1, V.c2, V.c3]);
    const before = g.events.length;
    play(g, ID);
    payDon(g);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
    expect(hand(g, 'p1')).toHaveLength(3);
    expect(g.zone('p1', 'deck')).toHaveLength(10);
    const ev = g.events.slice(before);
    const into = ev.filter((e) => e.type === 'CardMoved' && e.from === 'hand' && e.to === 'deck');
    expect(into).toHaveLength(3);
    const shuffled = ev.findIndex((e) => e.type === 'Shuffled' && e.player === 'p1');
    const firstDraw = ev.findIndex(
      (e) => e.type === 'CardMoved' && e.from === 'deck' && e.to === 'hand',
    );
    expect(shuffled).toBeGreaterThan(ev.lastIndexOf(into[2]!));
    expect(firstDraw).toBeGreaterThan(shuffled);
    expect(trash(g, 'p1')).toEqual([ID]);
  });

  it('QA-PROMO Q2: with no other card in hand none is returned and none is drawn', () => {
    const g = start([]);
    play(g, ID);
    payDon(g);
    expect(hand(g, 'p1')).toHaveLength(0);
    expect(g.zone('p1', 'deck')).toHaveLength(10);
  });

  it('draws exactly the number returned, not more (one card: one drawn)', () => {
    const g = start([V.c1]);
    play(g, ID);
    payDon(g);
    expect(hand(g, 'p1')).toHaveLength(1);
    expect(g.zone('p1', 'deck')).toHaveLength(10);
  });

  it("[Trigger] activate this card's [Main]: the hand (without it) is returned and redrawn", () => {
    const g = trigGame(ID, { hand: [V.c1, V.c2], deck: times(10, V.c7) });
    acceptTrigger(g);
    expect(hand(g, 'p1')).toHaveLength(2);
    expect(g.zone('p1', 'deck')).toHaveLength(10);
    expect(trash(g, 'p1')).toEqual([ID]);
  });

  it('the [Trigger] may be declined: the card goes to the hand and nothing is returned', () => {
    const g = trigGame(ID, { hand: [V.c1, V.c2], deck: times(10, V.c7) });
    g.act({ type: 'trigger', activate: false });
    expect(hand(g, 'p1').sort()).toEqual([ID, V.c1, V.c2].sort());
    expectDecision(g, 'main', 'p2');
  });
});
