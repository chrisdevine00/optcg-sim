/**
 * P-103 Portgas.D.Ace (Blue Character, cost 4, 6000, {Whitebeard Pirates}).
 * "[On Play] Draw 2 cards and place 2 cards from your hand at the top or bottom of your deck in
 * any order. Then, give up to 1 rested DON!! card to your Leader."
 */
import { describe, expect, it } from 'vitest';
import type { TestGame } from '../../fixtures/index.ts';
import {
  act,
  atMain,
  choose,
  chooseNone,
  deck,
  hand,
  kind,
  playFromHand,
  pos,
  restedDon,
  VN,
} from './helpers-prest-ind-g1.ts';

const A = 'P-103';
const DECK = [VN.c2, VN.c3, VN.c4, VN.c5, VN.c6];

function start() {
  const g = pos({ hand: [A, VN.c1], deck: [...DECK] });
  playFromHand(g, A);
  return g;
}

/** Choose 2 hand cards, then top/bottom, then the order (first = the card named first). */
function place(g: TestGame, cards: string[], where: 'top' | 'bottom', first?: string) {
  choose(
    g,
    cards.map((c) => g.find('p1', 'hand', c)),
  );
  expect(kind(g)).toBe('choose');
  act(g, { type: 'pick', choice: { option: where } });
  if (kind(g) === 'order') {
    const want = first ?? cards[0]!;
    const a = g.legal().find((x) => x.type === 'order' && g.card(x.first).card === want);
    g.act(a!);
  }
}

describe('P-103 Portgas.D.Ace', () => {
  it('draws 2 cards first, then asks for 2 cards of the (now 3-card) hand', () => {
    const g = start();
    expect(kind(g)).toBe('choose');
    expect(hand(g)).toHaveLength(3);
    expect(hand(g)).toContain(VN.c2);
    expect(hand(g)).toContain(VN.c3);
    expect(deck(g)).toEqual([VN.c4, VN.c5, VN.c6]);
  });

  it('places the 2 chosen cards on the top of the deck in the chosen order', () => {
    const g = start();
    place(g, [VN.c1, VN.c2], 'top', VN.c2);
    expect(deck(g)).toEqual([VN.c2, VN.c1, VN.c4, VN.c5, VN.c6]);
    expect(hand(g)).toEqual([VN.c3]);
  });

  it('the other order puts the other card on top', () => {
    const g = start();
    place(g, [VN.c1, VN.c2], 'top', VN.c1);
    expect(deck(g).slice(0, 2)).toEqual([VN.c1, VN.c2]);
  });

  it('places the 2 chosen cards at the bottom of the deck', () => {
    const g = start();
    place(g, [VN.c1, VN.c3], 'bottom');
    const d = deck(g);
    expect(d).toHaveLength(5);
    expect(d.slice(0, 3)).toEqual([VN.c4, VN.c5, VN.c6]);
    expect([...d.slice(3)].sort()).toEqual([VN.c1, VN.c3].sort());
    expect(hand(g)).toEqual([VN.c2]);
  });

  it('the cards placed are the hand cards the player chose (a drawn card may be placed)', () => {
    const g = start();
    place(g, [VN.c2, VN.c3], 'top', VN.c3);
    expect(deck(g).slice(0, 2)).toEqual([VN.c3, VN.c2]);
    expect(hand(g)).toEqual([VN.c1]);
  });

  it('then gives 1 rested DON!! card to the Leader', () => {
    const g = start();
    place(g, [VN.c1, VN.c2], 'top');
    expect(kind(g)).toBe('choose');
    choose(g, [g.leader('p1')]);
    expect(g.card(g.leader('p1')).don).toBe(1);
    expect(restedDon(g, 'p1')).toBe(3);
    expect(atMain(g)).toBe(true);
  });

  it('"up to 1": the DON!! may be left unspent', () => {
    const g = start();
    place(g, [VN.c1, VN.c2], 'top');
    chooseNone(g);
    expect(g.card(g.leader('p1')).don).toBe(0);
    expect(restedDon(g, 'p1')).toBe(4);
  });

  it('exactly 2 cards must be placed: the choice cannot be finished with 1', () => {
    const g = start();
    act(g, { type: 'pick', choice: g.find('p1', 'hand', VN.c1) });
    expect(g.legal().some((a) => a.type === 'done')).toBe(false);
  });
});
