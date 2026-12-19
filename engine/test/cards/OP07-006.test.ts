/** OP07-006 Sterry. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  BLUE,
  decline,
  dec,
  expectDecision,
  hand,
  isRested,
  mk,
  pick,
  play,
  trash,
  V,
} from './helpers-op07g2.ts';

const ID = 'OP07-006';
const start = (p1: Record<string, unknown> = {}) => {
  const g = mk({ hand: [ID, V.c1], deck: [BLUE, V.c2], ...p1 });
  play(g, ID);
  return g;
};

describe('OP07-006 Sterry', () => {
  it('[On Play]: give your active Leader -5000 power: draw 1 and trash 1 from your hand', () => {
    const g = start();
    accept(g);
    expect(g.power(g.leader('p1'))).toBe(0);
    expectDecision(g, 'choose', 'p1');
    // Hand: [V.c1 and the drawn BLUE]. Trash the drawn one.
    expect(hand(g, 'p1').sort()).toEqual([BLUE, V.c1].sort());
    pick(g, [g.find('p1', 'hand', BLUE)]);
    expect(trash(g, 'p1')).toEqual([BLUE]);
    expect(hand(g, 'p1')).toEqual([V.c1]);
  });

  it('the Leader power lasts this turn only', () => {
    const g = start();
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    g.act({ type: 'endTurn' });
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('"you may": declining draws and trashes nothing and leaves the Leader alone', () => {
    const g = start();
    decline(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expectDecision(g, 'main', 'p1');
  });

  it('a rested Leader cannot pay: nothing is drawn', () => {
    const g = start({ leader: { card: 'ST01-001', rested: true } });
    if (dec(g)?.kind === 'optional')
      expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
    expect(isRested(g, g.leader('p1'))).toBe(true);
    expect(hand(g, 'p1')).toEqual([V.c1]);
  });
});
