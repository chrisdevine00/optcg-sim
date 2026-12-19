/**
 * OP01-105 Bao Huang (Purple Character, cost 2, 3000, Counter +1000, {Animal Kingdom Pirates}/{SMILE}).
 * Card text: "[On Play] Choose 2 cards from your opponent's hand; your opponent reveals those cards."
 * Q&A: the 2 cards are chosen at the same time (blind), then revealed at the same time.
 * Hidden information: the revealed cards are shown to both players; the rest of the hand stays hidden.
 */
import { describe, expect, it } from 'vitest';
import {
  atMain,
  hand,
  kind,
  pos,
  playFromHand,
  revealedTo,
  seenBy,
  VN,
} from './helpers-op01-ind-g3.ts';

const U = 'OP01-105';
const shown = (g: ReturnType<typeof pos>, viewer: 'p1' | 'p2') =>
  revealedTo(g, viewer).filter((c) => c !== U);
const HAND = [VN.c1, VN.c2, VN.c3, VN.c4];

describe('OP01-105 Bao Huang', () => {
  it('reveals exactly 2 cards of the opponent’s hand', () => {
    const g = pos({ hand: [U] }, { hand: HAND });
    playFromHand(g, U);
    const seen = shown(g, 'p1');
    expect(seen).toHaveLength(2);
    expect(new Set(seen).size).toBe(2);
    for (const c of seen) expect(HAND).toContain(c);
  });

  it('both players are shown the same 2 cards', () => {
    const g = pos({ hand: [U] }, { hand: HAND });
    playFromHand(g, U);
    expect(shown(g, 'p2')).toEqual(shown(g, 'p1'));
    expect(shown(g, 'p2')).toHaveLength(2);
  });

  it('the other cards of the opponent’s hand stay hidden from the activating player', () => {
    const g = pos({ hand: [U] }, { hand: HAND });
    expect(seenBy(g, 'p1', 'p2', 'hand')).toEqual([null, null, null, null]);
    playFromHand(g, U);
    const seen = new Set(shown(g, 'p1'));
    const hidden = HAND.filter((c) => !seen.has(c));
    expect(hidden).toHaveLength(2);
    for (const c of hidden) expect(revealedTo(g, 'p1')).not.toContain(c);
    expect(seenBy(g, 'p1', 'p2', 'hand').filter((c) => c !== null)).toEqual([]);
  });

  it('the revealed cards stay in the opponent’s hand', () => {
    const g = pos({ hand: [U] }, { hand: HAND });
    playFromHand(g, U);
    expect(hand(g, 'p2').sort()).toEqual([...HAND].sort());
  });

  it('with 2 cards in hand both are revealed', () => {
    const g = pos({ hand: [U] }, { hand: [VN.c5, VN.c6] });
    playFromHand(g, U);
    expect(shown(g, 'p1').sort()).toEqual([VN.c5, VN.c6].sort());
  });

  it('with only 1 card in hand that card is revealed', () => {
    const g = pos({ hand: [U] }, { hand: [VN.c5] });
    playFromHand(g, U);
    expect(shown(g, 'p1')).toEqual([VN.c5]);
    expect(shown(g, 'p2')).toEqual([VN.c5]);
  });

  it('with an empty hand nothing is revealed and the game goes on', () => {
    const g = pos({ hand: [U] }, { hand: [] });
    playFromHand(g, U);
    expect(shown(g, 'p1')).toEqual([]);
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('nothing is revealed from your own hand', () => {
    const g = pos({ hand: [U, VN.c7, VN.c8] }, { hand: HAND });
    playFromHand(g, U);
    expect(revealedTo(g, 'p2')).not.toContain(VN.c7);
    expect(revealedTo(g, 'p2')).not.toContain(VN.c8);
    expect(kind(g)).toBe('main');
  });

  it('the effect asks nothing of the opponent: the Main Phase decision stays with the activating player', () => {
    const g = pos({ hand: [U] }, { hand: HAND });
    playFromHand(g, U);
    expect(g.decider).toBe('p1');
  });
});
