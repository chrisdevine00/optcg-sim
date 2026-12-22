/** OP05-059 Let Us Begin the World of Violence!!! */
import { describe, expect, it } from 'vitest';
import { dec } from './helpers.ts';
import { canPick, damageWithP2, hand, mk, pick, play, V } from './helpers-op05g3.ts';

const ID = 'OP05-059';
/** A multicolored Leader and a single-color one. */
const MULTI = 'OP05-041';
const MONO = 'ST01-001';
const deck = [V.c1, V.c2, V.c3];

describe('OP05-059 Let Us Begin the World of Violence!!!', () => {
  it('[Main] with a multicolored Leader: draws 1, then returns up to 1 Character (cost 5 or less) to hand', () => {
    const g = mk({ leader: MULTI, hand: [ID], deck }, { characters: [V.c5, V.c6] });
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(hand(g, 'p2')).toEqual([V.c5]);
  });
  it('can return your own Character', () => {
    const g = mk({ leader: MULTI, hand: [ID], deck, characters: [V.c3] });
    play(g, ID);
    pick(g, [g.find('p1', 'characters', V.c3)]);
    expect(hand(g, 'p1')).toContain(V.c3);
  });
  it('owner (2026-12-21): with a single-color Leader nothing happens: no draw and no return (CR 4-10-2)', () => {
    const g = mk({ leader: MONO, hand: [ID], deck }, { characters: [V.c5] });
    play(g, ID);
    expect(dec(g)?.kind).toBe('main');
    expect(hand(g, 'p1')).toEqual([]);
    expect(hand(g, 'p2')).toEqual([]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c5]);
  });
  it('[Trigger] with a multicolored Leader: draws 2', () => {
    const g = damageWithP2(ID, { leader: MULTI, deck });
    g.act({ type: 'trigger', activate: true });
    expect(hand(g, 'p1').filter((c) => c !== ID)).toHaveLength(2);
  });
  it('[Trigger] with a single-color Leader: draws nothing', () => {
    const g = damageWithP2(ID, { leader: MONO, deck });
    g.act({ type: 'trigger', activate: true });
    expect(hand(g, 'p1')).toEqual([]);
  });
});
