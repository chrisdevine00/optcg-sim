/** OP07-004 Curly.Dadan. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  BLUE,
  decline,
  dec,
  expectDecision,
  finishOrder,
  hand,
  mk,
  none,
  pick,
  play,
  P2000,
  trash,
  V,
} from './helpers-op07g2.ts';
import { candidates } from './helpers-a10g1.ts';

const ID = 'OP07-004';
const start = (deck: string[], handCards: string[] = [ID, V.c1, V.c2]) => {
  const g = mk({ hand: handCards, deck });
  play(g, ID);
  return g;
};

describe('OP07-004 Curly.Dadan', () => {
  it('[On Play]: trash 1 card from hand: look at 5, reveal a Character with 2000 power or less, add it, rest to the bottom', () => {
    const g = start([BLUE, P2000, V.c3, BLUE, BLUE, V.c4]);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(trash(g, 'p1')).toEqual([V.c1]);
    // Only the 2000-power Character among the top 5 qualifies (3000 power ones do not).
    expect(candidates(g)).toEqual([g.find('p1', 'deck', P2000)]);
    pick(g, [g.find('p1', 'deck', P2000)]);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([V.c2, P2000]);
    // The rest went to the bottom, the 6th card was not looked at and is now on top.
    expect(g.zone('p1', 'deck')[0]!.card).toBe(V.c4);
  });

  it('only the top 5 are looked at', () => {
    const g = start([BLUE, BLUE, BLUE, BLUE, BLUE, P2000]);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(candidates(g)).toEqual([]);
  });

  it('"up to 1": may take nothing', () => {
    const g = start([P2000, BLUE, BLUE, BLUE, BLUE]);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    none(g);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([V.c2]);
  });

  it('"you may": declining trashes nothing and looks at nothing', () => {
    const g = start([P2000, BLUE, BLUE, BLUE, BLUE]);
    decline(g);
    expect(trash(g, 'p1')).toEqual([]);
    expect(hand(g, 'p1')).toEqual([V.c1, V.c2]);
    expectDecision(g, 'main', 'p1');
  });

  it('with an empty hand the cost cannot be paid and nothing is looked at', () => {
    const g = start([P2000, BLUE, BLUE, BLUE, BLUE], [ID]);
    if (dec(g)?.kind === 'optional')
      expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
    expect(hand(g, 'p1')).toEqual([]);
  });
});
