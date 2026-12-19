/** OP01-114 X.Drake. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  BLUE,
  decline,
  don,
  expectDecision,
  hand,
  payDon,
  pick,
  play,
  PURPLE,
  trash,
  V,
} from './helpers.ts';
import { dn, mk } from './helpers-op06g3.ts';

const ID = 'OP01-114';
const start = (p2hand: string[] = [BLUE, PURPLE, V.c2]) =>
  mk({ hand: [ID], costArea: dn(8) }, { hand: p2hand });

describe('OP01-114 X.Drake', () => {
  it('[On Play] DON!! -1: the opponent trashes 1 card from their hand, their choice (QA-OP01 Q93)', () => {
    const g = start();
    play(g, ID);
    accept(g);
    payDon(g);
    expectDecision(g, 'choose', 'p2');
    pick(g, [g.find('p2', 'hand', V.c2)]);
    expect(trash(g, 'p2')).toEqual([V.c2]);
    expect(hand(g, 'p2')).toEqual([BLUE, PURPLE]);
    expect(don(g, 'p1').deck).toBe(3);
    expectDecision(g, 'main', 'p1');
  });

  it('the cost may be declined: nothing is trashed and no DON!! returns', () => {
    const g = start();
    play(g, ID);
    decline(g);
    expect(hand(g, 'p2')).toHaveLength(3);
    expect(don(g, 'p1').deck).toBe(2);
  });

  it("QA-OP01 Q92: playable with the opponent's hand empty; the cost may be paid, nothing happens", () => {
    const g = start([]);
    play(g, ID);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
    accept(g);
    payDon(g);
    expect(trash(g, 'p2')).toEqual([]);
    expect(don(g, 'p1').deck).toBe(3);
    expectDecision(g, 'main', 'p1');
  });

  it('only 1 card is trashed however big the hand', () => {
    const g = start([BLUE, BLUE, BLUE, BLUE]);
    play(g, ID);
    accept(g);
    payDon(g);
    pick(g, [g.find('p2', 'hand', BLUE)]);
    expect(trash(g, 'p2')).toHaveLength(1);
    expect(hand(g, 'p2')).toHaveLength(3);
  });
});
