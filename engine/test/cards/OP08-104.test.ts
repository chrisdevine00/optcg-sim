/** OP08-104 Charlotte Poire (only a [Trigger]). */
import { describe, expect, it } from 'vitest';
import { hand, pick, trash } from './helpers.ts';
import { ids, triggerGame, V } from './helpers-op08g4.ts';

const ID = 'OP08-104';

describe('OP08-104 Charlotte Poire', () => {
  it('[Trigger]: trash 1 card from your hand: play this card, then draw 1 card', () => {
    const g = triggerGame(ID, { hand: [V.c2], deck: [V.c4, V.c5] });
    g.act({ type: 'trigger', activate: true });
    pick(g, [g.find('p1', 'hand', V.c2)]);
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
    expect(trash(g, 'p1')).toEqual([V.c2]);
    expect(hand(g, 'p1')).toEqual([V.c4]);
  });

  it('may be declined: the card goes to your hand', () => {
    const g = triggerGame(ID, { hand: [V.c2] });
    g.act({ type: 'trigger', activate: false });
    expect(ids(g, 'p1', 'characters')).toEqual([]);
    expect(hand(g, 'p1').sort()).toEqual([ID, V.c2].sort());
  });

  it('with an empty hand the cost cannot be paid, so it cannot be activated', () => {
    const g = triggerGame(ID, { hand: [] });
    expect(g.isLegal({ type: 'trigger', activate: true, player: 'p1' })).toBe(false);
  });

  it('you choose which card is trashed: the other one stays in the hand (and a card is drawn)', () => {
    const g = triggerGame(ID, { hand: [V.c2, V.c3], deck: [V.c4] });
    g.act({ type: 'trigger', activate: true });
    pick(g, [g.find('p1', 'hand', V.c3)]);
    expect(trash(g, 'p1')).toEqual([V.c3]);
    expect(hand(g, 'p1').sort()).toEqual([V.c2, V.c4].sort());
  });

  it('with an empty deck, the draw loses nothing here: the card is still played', () => {
    const g = triggerGame(ID, { hand: [V.c2], deck: [] });
    g.act({ type: 'trigger', activate: true });
    pick(g, [g.find('p1', 'hand', V.c2)]);
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
  });
});
