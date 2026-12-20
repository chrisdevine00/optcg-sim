/** ST04-002 Ulti. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  canPick,
  don,
  mk,
  none,
  PAGE_ONE,
  payDon,
  pick,
  play,
  V,
  zoneIds,
} from './helpers-st0109g2.ts';

const ID = 'ST04-002';
const start = (hand: string[], costArea = { active: 5, rested: 0 }) =>
  mk({ hand: [ID, ...hand], costArea });

describe('ST04-002 Ulti', () => {
  it('[On Play] DON!! -1: plays up to 1 [Page One] with a cost of 4 or less from your hand', () => {
    const g = start([PAGE_ONE, V.c2]);
    play(g, ID);
    accept(g);
    payDon(g);
    expect(canPick(g, g.find('p1', 'hand', PAGE_ONE))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', V.c2))).toBe(false);
    pick(g, [g.find('p1', 'hand', PAGE_ONE)]);
    expect(zoneIds(g, 'p1', 'characters').sort()).toEqual([ID, PAGE_ONE].sort());
  });

  it('the DON!! -1 is paid: one DON!! returns to the DON!! deck', () => {
    const g = start([PAGE_ONE], { active: 6, rested: 0 });
    const before = don(g, 'p1');
    play(g, ID);
    accept(g);
    payDon(g);
    const after = don(g, 'p1');
    expect(after.deck).toBe(before.deck + 1);
  });

  it('Q56: can be played with no [Page One] in hand (nothing is played)', () => {
    const g = start([V.c2]);
    play(g, ID);
    accept(g);
    payDon(g);
    none(g);
    expect(zoneIds(g, 'p1', 'characters')).toEqual([ID]);
  });

  it('"up to 1": may decline the pick after paying', () => {
    const g = start([PAGE_ONE]);
    play(g, ID);
    accept(g);
    payDon(g);
    none(g);
    expect(zoneIds(g, 'p1', 'hand')).toEqual([PAGE_ONE]);
  });
});
