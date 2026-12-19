/** OP05-105 Satori: [Trigger] you may trash 1 card from your hand: play this card. (No other text.) */
import { describe, expect, it } from 'vitest';
import { BLUE, hand, pick, V } from './helpers.ts';
import { damageWith } from './helpers-kalgara.ts';

const ID = 'OP05-105';

describe('OP05-105 Satori', () => {
  it('[Trigger] trash 1 card from the hand: plays this card', () => {
    const g = damageWith(ID, { hand: [V.c1, BLUE] });
    g.act({ type: 'trigger', activate: true });
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([V.c1]);
    expect(hand(g, 'p1')).toEqual([BLUE]);
  });

  it('declining the [Trigger] adds it to the hand', () => {
    const g = damageWith(ID, { hand: [V.c1] });
    g.act({ type: 'trigger', activate: false });
    expect(hand(g, 'p1').sort()).toEqual([ID, V.c1].sort());
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });

  it('cannot be activated with an empty hand (the cost cannot be paid)', () => {
    const g = damageWith(ID, { hand: [] });
    expect(g.isLegal({ type: 'trigger', activate: true, player: 'p1' })).toBe(false);
    g.act({ type: 'trigger', activate: false });
    expect(hand(g, 'p1')).toEqual([ID]);
  });

  it('exactly 1 card is trashed', () => {
    const g = damageWith(ID, { hand: [V.c1, V.c2, BLUE] });
    g.act({ type: 'trigger', activate: true });
    pick(g, [g.find('p1', 'hand', V.c2)]);
    expect(hand(g, 'p1').sort()).toEqual([BLUE, V.c1].sort());
  });

  it('has no [On Play] or other effect once on the field', () => {
    const g = damageWith(ID, { hand: [V.c1], deck: [V.c2] });
    g.act({ type: 'trigger', activate: true });
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(hand(g, 'p1')).toEqual([]);
    expect(g.zone('p1', 'deck').map((c) => c.card)).toEqual([V.c2]);
  });
});
