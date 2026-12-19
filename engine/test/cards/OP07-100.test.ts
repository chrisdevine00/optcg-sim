/** OP07-100 Edison. */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, pick, play, trash, V } from './helpers.ts';
import { damageWith, ids, mk, times, VEGAPUNK_LEADER } from './helpers-op07g4.ts';

const ID = 'OP07-100';
const deck = [V.c2, V.c3, V.c4, V.c5];

describe('OP07-100 Edison', () => {
  it('[On Play]: with 2 or less Life cards, draws 2 and trashes 2 cards from your hand', () => {
    const g = mk({ hand: [ID, V.c6, V.c7], life: times(2, V.c1), deck });
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    expect(g.zone('p1', 'hand')).toHaveLength(4); // 2 held + 2 drawn
    pick(g, [g.find('p1', 'hand', V.c2), g.find('p1', 'hand', V.c6)]); // a drawn card may be trashed
    expect(hand(g, 'p1').sort()).toEqual([V.c3, V.c7].sort());
    expect(trash(g, 'p1').sort()).toEqual([V.c2, V.c6].sort());
  });

  it('boundary: with 3 Life cards nothing is drawn or trashed', () => {
    const g = mk({ hand: [ID, V.c6], life: times(3, V.c1), deck });
    play(g, ID);
    expectDecision(g, 'main', 'p1');
    expect(hand(g, 'p1')).toEqual([V.c6]);
    expect(trash(g, 'p1')).toEqual([]);
  });

  it('with 0 Life cards the effect applies', () => {
    const g = mk({ hand: [ID, V.c6, V.c7], life: [], deck });
    play(g, ID);
    pick(g, [g.find('p1', 'hand', V.c2), g.find('p1', 'hand', V.c3)]);
    expect(hand(g, 'p1').sort()).toEqual([V.c6, V.c7].sort());
    expect(trash(g, 'p1')).toHaveLength(2);
  });

  it('exactly 2 cards are trashed, not up to 2', () => {
    const g = mk({ hand: [ID, V.c6, V.c7], life: times(1, V.c1), deck });
    play(g, ID);
    const d = expectDecision(g, 'choose', 'p1');
    expect(d.min).toBe(2);
    expect(d.max).toBe(2);
  });

  it('[Trigger] with [Vegapunk] as Leader: plays this card', () => {
    const g = damageWith(ID, { leader: VEGAPUNK_LEADER, deck });
    g.act({ type: 'trigger', activate: true });
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
  });

  it('[Trigger] with another Leader: the card is trashed', () => {
    const g = damageWith(ID, { deck });
    g.act({ type: 'trigger', activate: true });
    expect(ids(g, 'p1', 'characters')).toEqual([]);
    expect(trash(g, 'p1')).toEqual([ID]);
  });
});
