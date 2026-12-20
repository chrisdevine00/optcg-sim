/** OP07-047 Trafalgar Law. */
import { describe, expect, it } from 'vitest';
import { withAbilities } from '../../src/testing.ts';
import { expectDecision, hand, pick, V } from './helpers.ts';
import { activate, ids, mk, offeredAb } from './helpers-op07g3.ts';

const ID = 'OP07-047';
const SIX = [V.c1, V.c2, V.c3, V.c4, V.c5, V.c6];

describe('OP07-047 Trafalgar Law', () => {
  it('returns itself to hand; if the opponent has 6 or more cards, they place 1 of their choice at the bottom of their deck', () => {
    const g = mk({ characters: [ID] }, { hand: SIX });
    activate(g, g.find('p1', 'characters', ID), 'activate');
    expect(hand(g, 'p1')).toEqual([ID]);
    expectDecision(g, 'choose', 'p2');
    pick(g, [g.find('p2', 'hand', V.c4)]);
    expect(hand(g, 'p2')).toHaveLength(5);
    expect(g.zone('p2', 'deck').at(-1)!.card).toBe(V.c4);
    expectDecision(g, 'main', 'p1');
  });

  it('with 5 cards in the opponent hand the Character is still returned (a cost), and nothing is placed', () => {
    const g = mk({ characters: [ID] }, { hand: SIX.slice(0, 5) });
    activate(g, g.find('p1', 'characters', ID), 'activate');
    expect(hand(g, 'p1')).toEqual([ID]);
    expect(hand(g, 'p2')).toHaveLength(5);
    expectDecision(g, 'main', 'p1');
  });

  it('is an [Activate: Main] of the Character on the field, not offered from the hand', () => {
    const g = mk({ hand: [ID] }, { hand: SIX });
    g.state = withAbilities(g.state, 'ST03-001', []); // the default Leader's own [Activate: Main] is not under test
    expect(g.legal().some((a) => a.type === 'activate')).toBe(false);
  });

  it('can be used again after it is replayed (no Once Per Turn on the text)', () => {
    const g = mk({ characters: [ID] }, { hand: SIX });
    expect(offeredAb(g, g.find('p1', 'characters', ID), 'activate')).toBe(true);
    activate(g, g.find('p1', 'characters', ID), 'activate');
    pick(g, [g.find('p2', 'hand', V.c1)]);
    expect(ids(g, 'p1', 'characters')).toEqual([]);
  });
});
