/** OP03-089 Brannew. */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, none, pick, play, trash } from './helpers.ts';
import { canPick, cardsIn, FORMER_NAVY, mk, NAVY, V } from './helpers-op03g4.ts';

const ID = 'OP03-089';
const start = (deck: string[]) => mk({ hand: [ID], deck });

describe('OP03-089 Brannew', () => {
  it('[On Play] looks at 3, adds up to 1 {Navy} card other than [Brannew] to hand, trashes the rest', () => {
    const g = start([FORMER_NAVY, ID, NAVY.c2, V.c1]);
    play(g, ID);
    expect(canPick(g, g.find('p1', 'deck', NAVY.c2))).toBe(true);
    expect(canPick(g, g.find('p1', 'deck', ID))).toBe(false); // another [Brannew]
    pick(g, [g.find('p1', 'deck', NAVY.c2)]);
    expect(hand(g, 'p1')).toEqual([NAVY.c2]);
    expect(trash(g, 'p1').sort()).toEqual([FORMER_NAVY, ID].sort());
    expect(cardsIn(g, 'p1', 'deck')).toEqual([V.c1]);
  });

  it('QA-OP03 Q35: the type must be exactly {Navy}: a {Former Navy} card cannot be added', () => {
    const g = start([FORMER_NAVY, V.c1, V.c2, NAVY.c1]);
    play(g, ID);
    const d = expectDecision(g, 'choose', 'p1');
    expect(d.max).toBe(0);
    expect(canPick(g, g.find('p1', 'deck', FORMER_NAVY))).toBe(false);
    g.act({ type: 'done' });
    expect(hand(g, 'p1')).toEqual([]);
    expect(trash(g, 'p1')).toHaveLength(3);
  });

  it('"up to 1": may take nothing; the 3 cards are trashed', () => {
    const g = start([NAVY.c1, NAVY.c2, V.c1, V.c2]);
    play(g, ID);
    none(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(trash(g, 'p1')).toHaveLength(3);
  });

  it('only 1 card may be taken even with two eligible, and only the top 3 are looked at', () => {
    const g = start([NAVY.c1, NAVY.c2, V.c1, NAVY.c3]);
    play(g, ID);
    expect(canPick(g, g.find('p1', 'deck', NAVY.c3))).toBe(false); // the 4th card
    pick(g, [g.find('p1', 'deck', NAVY.c1)]);
    expect(hand(g, 'p1')).toEqual([NAVY.c1]);
    expect(trash(g, 'p1')).toContain(NAVY.c2);
  });
});
