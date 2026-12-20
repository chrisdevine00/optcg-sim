/** ST08-008 Higuma. */
import { describe, expect, it } from 'vitest';
import { dec, ids, mk, none, pick, play, V } from './helpers-st0109g5.ts';

const ID = 'ST08-008';
const start = (p2: object = {}) => mk({ hand: [ID] }, { characters: [V.c4, V.c5], ...p2 });
const cost = (g: ReturnType<typeof start>, c: string) => g.card(g.find('p2', 'characters', c)).cost;

describe('ST08-008 Higuma', () => {
  it('[On Play]: gives up to 1 opponent Character -2 cost during this turn', () => {
    const g = start();
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(cost(g, V.c5)).toBe(3);
    expect(cost(g, V.c4)).toBe(4);
  });

  it('the reduction ends with the turn', () => {
    const g = start();
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c5)]);
    g.act({ type: 'endTurn' });
    expect(cost(g, V.c5)).toBe(5);
  });

  it('the cost cannot go below 0', () => {
    const g = start({ characters: [V.c1] });
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(cost(g, V.c1)).toBe(0);
  });

  it('"up to 1": may choose none', () => {
    const g = start();
    play(g, ID);
    none(g);
    expect(cost(g, V.c5)).toBe(5);
    expect(dec(g)?.kind).toBe('main');
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
  });
});
