/** OP01-071 Jinbe. */
import { describe, expect, it } from 'vitest';
import { none, pick, play } from './helpers.ts';
import { canPick, mk, trigVs, V } from './helpers-op01g3.ts';

const ID = 'OP01-071';

describe('OP01-071 Jinbe', () => {
  it("[On Play] places up to 1 Character with a cost of 3 or less at the bottom of its owner's deck", () => {
    const g = mk({ hand: [ID], characters: [V.c1] }, { characters: [V.c3, V.c4] });
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true); // cost 3: the boundary
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    const deck = g.zone('p2', 'deck');
    expect(deck[deck.length - 1]!.card).toBe(V.c3);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c4]);
  });

  it('QA-OP01 Q56: it can place your own Character', () => {
    const g = mk({ hand: [ID], characters: [V.c1] });
    play(g, ID);
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(true);
    pick(g, [g.find('p1', 'characters', V.c1)]);
    const deck = g.zone('p1', 'deck');
    expect(deck[deck.length - 1]!.card).toBe(V.c1);
  });

  it('"up to 1": may choose nobody', () => {
    const g = mk({ hand: [ID] }, { characters: [V.c3] });
    play(g, ID);
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });

  it('[Trigger] plays this card, and its [On Play] then runs', () => {
    const g = trigVs(ID, {}, { characters: [V.c2] });
    g.act({ type: 'trigger', activate: true });
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(true);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(g.zone('p2', 'characters').some((c) => c.card === V.c2)).toBe(false);
  });
});
