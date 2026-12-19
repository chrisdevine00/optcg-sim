/** OP08-113 S-Bear (only a [Trigger]). */
import { describe, expect, it } from 'vitest';
import { hand, none, pick, trash } from './helpers.ts';
import { canPick, ids, triggerGame, V } from './helpers-op08g4.ts';

const ID = 'OP08-113';

describe('OP08-113 S-Bear', () => {
  it('[Trigger]: trash 1 card from hand: with 2 or less Life, play this card and K.O. up to 1 opponent Character with cost 3 or less', () => {
    const g = triggerGame(ID, { hand: [V.c2] }, [V.c3, V.c4]);
    g.act({ type: 'trigger', activate: true });
    pick(g, [g.find('p1', 'hand', V.c2)]);
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c7, V.c4]);
    expect(trash(g, 'p1')).toEqual([V.c2]);
  });

  it('with 3 or more Life the cost is paid but nothing else happens', () => {
    const g = triggerGame(ID, { hand: [V.c2], life: [ID, V.c1, V.c1, V.c1] }, [V.c3]);
    g.act({ type: 'trigger', activate: true });
    pick(g, [g.find('p1', 'hand', V.c2)]);
    expect(ids(g, 'p1', 'characters')).toEqual([]);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c7, V.c3]);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('"up to 1": the card is played and nobody need be K.O.\'d', () => {
    const g = triggerGame(ID, { hand: [V.c2] }, [V.c3]);
    g.act({ type: 'trigger', activate: true });
    pick(g, [g.find('p1', 'hand', V.c2)]);
    none(g);
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c7, V.c3]);
  });

  it('may be declined (the card goes to the hand); an empty hand cannot pay', () => {
    const g = triggerGame(ID, { hand: [V.c2] }, [V.c3]);
    g.act({ type: 'trigger', activate: false });
    expect(hand(g, 'p1').sort()).toEqual([ID, V.c2].sort());
    const h = triggerGame(ID, { hand: [] });
    expect(h.isLegal({ type: 'trigger', activate: true, player: 'p1' })).toBe(false);
  });
});
