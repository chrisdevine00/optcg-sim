/**
 * P-049 Usopp (Blue Character, cost 2, 3000, Counter +1000).
 * Card text: "[On Play] Look at 5 cards from the top of your deck and place them at the top or bottom
 * of the deck in any order."
 * Reading (project convention, as OP17-050 Streusen / EB03-023 Kaya): one end for all 5 cards,
 * then the order is picked.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  C,
  decision,
  kind,
  LD,
  myTurn,
  optionChoices,
  playFromHand,
  side,
  times,
} from './helpers-p2-ind-g1.ts';

const ME = 'P-049';
const TOP5 = [C.c2, C.c3, C.c4, C.c5, C.c6];
const REST = times(8, C.sunny);

function play() {
  const g = myTurn(
    side(LD.luffy, C.gordon, {
      hand: [ME, C.mohji],
      deck: [...TOP5, ...REST],
      costArea: { active: 5, rested: 0 },
    }),
    side(LD.kaido, C.mohji),
  );
  playFromHand(g, ME);
  return g;
}
type G = ReturnType<typeof play>;
const deck = (g: G) => g.zone('p1', 'deck').map((c) => c.card);

/** Choose an end, then pick the cards in `order` (card ids) while the engine asks for an order. */
function arrange(g: G, end: 'top' | 'bottom', order: string[]) {
  act(g, { type: 'pick', choice: { option: end } });
  const left = [...order];
  for (let i = 0; i < 10 && decision(g)?.kind === 'order'; i++) {
    const want = left.shift();
    const a = g.legal().find((x) => x.type === 'order' && want && g.card(x.first).card === want);
    act(g, (a ?? g.legal().find((x) => x.type === 'order')!) as never);
  }
}

describe('P-049 Usopp [On Play]: look at 5, place them at the top or bottom in any order', () => {
  it('asks top or bottom, offering both', () => {
    const g = play();
    expect(kind(g)).toBe('choose');
    expect(optionChoices(g).sort()).toEqual(['bottom', 'top']);
  });

  it('top, in the picked order: the first picked card ends up on top', () => {
    const g = play();
    arrange(g, 'top', [C.c6, C.c5, C.c4, C.c3, C.c2]);
    expect(deck(g).slice(0, 5)).toEqual([C.c6, C.c5, C.c4, C.c3, C.c2]);
    expect(deck(g).slice(5)).toEqual(REST);
  });

  it('top, leaving the original order', () => {
    const g = play();
    arrange(g, 'top', TOP5);
    expect(deck(g).slice(0, 5)).toEqual(TOP5);
  });

  it('bottom: the 5 cards leave the top; the 6th card becomes the top card', () => {
    const g = play();
    arrange(g, 'bottom', TOP5);
    expect(deck(g)[0]).toBe(C.sunny);
    expect(deck(g).slice(0, 8)).toEqual(REST);
  });

  it('bottom: the 5 looked-at cards are the last 5 of the deck, in the picked order', () => {
    const g = play();
    arrange(g, 'bottom', [C.c4, C.c2, C.c6, C.c3, C.c5]);
    expect(deck(g).slice(-5)).toEqual([C.c4, C.c2, C.c6, C.c3, C.c5]);
  });

  it('the deck keeps all 13 cards either way', () => {
    const g = play();
    arrange(g, 'bottom', TOP5);
    expect(deck(g)).toHaveLength(13);
  });

  it('nothing goes to hand or trash; the hand keeps the other card', () => {
    const g = play();
    arrange(g, 'top', TOP5);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([C.mohji]);
    expect(g.zone('p1', 'trash')).toHaveLength(0);
  });

  it('exactly 5 cards are ordered: the order decision offers all 5 first', () => {
    const g = play();
    act(g, { type: 'pick', choice: { option: 'top' } });
    expect(decision(g)?.kind).toBe('order');
    expect(g.legal().filter((a) => a.type === 'order')).toHaveLength(5);
  });

  it('cards below the 5th are untouched when placing at the top', () => {
    const g = play();
    arrange(g, 'top', TOP5);
    expect(deck(g)[5]).toBe(C.sunny);
    expect(kind(g)).toBe('main');
  });
});
