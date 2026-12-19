/** OP03-081 Kalifa. */
import { describe, expect, it } from 'vitest';
import { hand, none, pick, play, trash } from './helpers.ts';
import { mk, V } from './helpers-op03g4.ts';

const ID = 'OP03-081';
const start = () =>
  mk({ hand: [ID, V.c3], deck: [V.c1, V.c2, V.c4, V.c5] }, { characters: [V.c5, V.c6] });
const cost = (g: ReturnType<typeof start>, card: string) =>
  g.card(g.find('p2', 'characters', card)).cost;

describe('OP03-081 Kalifa', () => {
  it('[On Play] draws 2, trashes 2 from hand, then gives up to 1 opponent Character -2 cost this turn', () => {
    const g = start();
    play(g, ID);
    expect(hand(g, 'p1').sort()).toEqual([V.c3, V.c1, V.c2].sort()); // the draw is done
    pick(g, [g.find('p1', 'hand', V.c3), g.find('p1', 'hand', V.c1)]);
    expect(trash(g, 'p1').sort()).toEqual([V.c3, V.c1].sort());
    expect(hand(g, 'p1')).toEqual([V.c2]);
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(cost(g, V.c5)).toBe(3);
    expect(cost(g, V.c6)).toBe(6);
  });

  it('the trash may take the cards just drawn', () => {
    const g = start();
    play(g, ID);
    pick(g, [g.find('p1', 'hand', V.c1), g.find('p1', 'hand', V.c2)]);
    expect(hand(g, 'p1')).toEqual([V.c3]);
  });

  it('"up to 1": the draw and trash still happen when no Character is lowered', () => {
    const g = start();
    play(g, ID);
    pick(g, [g.find('p1', 'hand', V.c3), g.find('p1', 'hand', V.c1)]);
    none(g);
    expect(cost(g, V.c5)).toBe(5);
    expect(hand(g, 'p1')).toHaveLength(1);
  });

  it('the -2 cost lasts only this turn', () => {
    const g = start();
    play(g, ID);
    pick(g, [g.find('p1', 'hand', V.c3), g.find('p1', 'hand', V.c1)]);
    pick(g, [g.find('p2', 'characters', V.c5)]);
    g.act({ type: 'endTurn' });
    expect(cost(g, V.c5)).toBe(5);
  });

  it('only opponent Characters are candidates (your own Characters are not)', () => {
    const g = mk(
      { hand: [ID, V.c3], deck: [V.c1, V.c2, V.c6], characters: [V.c4] },
      { characters: [V.c5] },
    );
    play(g, ID);
    pick(g, [g.find('p1', 'hand', V.c3), g.find('p1', 'hand', V.c1)]);
    const legal = g.legal().filter((a) => a.type === 'pick');
    expect(legal).toHaveLength(1);
    expect(g.card(g.find('p1', 'characters', V.c4)).cost).toBe(4);
  });
});
