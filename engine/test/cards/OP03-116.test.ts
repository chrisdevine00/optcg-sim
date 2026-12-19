/** OP03-116 Shirahoshi. */
import { describe, expect, it } from 'vitest';
import { BLUE, expectDecision, hand, pick, play, V } from './helpers.ts';
import { ca, mk, triggerGame, zoneIds } from './helpers-op03g5.ts';

const ID = 'OP03-116';
const start = () => {
  const g = mk({ hand: [ID, V.c1], costArea: ca(5), deck: [V.c2, V.c3, V.c4, V.c5, BLUE] });
  play(g, ID);
  return g;
};

describe('OP03-116 Shirahoshi', () => {
  it('[On Play] draws 3 cards, then trashes 2 cards from your hand', () => {
    const g = start();
    expect(hand(g, 'p1')).toEqual([V.c1, V.c2, V.c3, V.c4]);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'hand', V.c1), g.find('p1', 'hand', V.c2)]);
    expect(hand(g, 'p1')).toEqual([V.c3, V.c4]);
    expect(zoneIds(g, 'p1', 'trash').sort()).toEqual([V.c1, V.c2].sort());
    expect(zoneIds(g, 'p1', 'deck')).toEqual([V.c5, BLUE]);
    expectDecision(g, 'main', 'p1');
  });

  it('the 2 cards trashed may be cards just drawn', () => {
    const g = start();
    pick(g, [g.find('p1', 'hand', V.c3), g.find('p1', 'hand', V.c4)]);
    expect(hand(g, 'p1')).toEqual([V.c1, V.c2]);
  });

  it('exactly 2 are trashed: after one pick the choice cannot be finished', () => {
    const g = start();
    g.act({ type: 'pick', choice: g.find('p1', 'hand', V.c1) });
    expect(g.isLegal({ type: 'done', player: 'p1' })).toBe(false);
    expectDecision(g, 'choose', 'p1');
    expect(hand(g, 'p1')).toHaveLength(4); // nothing is trashed yet
  });

  it('[Trigger]: play this card (the [On Play] then resolves)', () => {
    const g = triggerGame(ID, { hand: [V.c1], deck: [V.c2, V.c3, V.c4, V.c5] });
    g.act({ type: 'trigger', activate: true });
    expect(zoneIds(g, 'p1', 'characters')).toEqual([ID]);
    expectDecision(g, 'choose', 'p1');
    expect(hand(g, 'p1')).toHaveLength(4);
  });

  it('[Trigger] may be declined: the card goes to the hand', () => {
    const g = triggerGame(ID, { hand: [] });
    g.act({ type: 'trigger', activate: false });
    expect(hand(g, 'p1')).toEqual([ID]);
  });
});
