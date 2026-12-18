/** OP08-102 Charlotte Opera. */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, pick, play, trash } from './helpers.ts';
import { canPick, ids, mk, V } from './helpers-op08g4.ts';

const ID = 'OP08-102';
const start = (life: string[], p2: string[] = [V.c2, V.c3, V.c4]) =>
  mk({ hand: [ID, V.c1], life }, { characters: p2 });

describe('OP08-102 Charlotte Opera', () => {
  it('[On Play]: trash 1 card from your hand: K.O. an opponent Character with cost at most your Life count', () => {
    const g = start([V.c1, V.c1, V.c1]);
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false); // cost 4 > 3 Life
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c2, V.c4]);
    expect(trash(g, 'p1')).toEqual([V.c1]);
  });

  it('boundary: with 2 Life, cost 3 is too much and cost 2 is allowed', () => {
    const g = start([V.c1, V.c1]);
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(true);
  });

  it('with 0 Life no Character can be K.O.\'d (cost 0 or less only)', () => {
    const g = start([]);
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c2, V.c3, V.c4]);
  });

  it('the cost may be declined', () => {
    const g = start([V.c1, V.c1, V.c1]);
    play(g, ID);
    decline(g);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c2, V.c3, V.c4]);
    expect(dec(g)?.kind).toBe('main');
  });

  it('"up to 1": may K.O. nobody after the cost', () => {
    const g = start([V.c1, V.c1, V.c1]);
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    g.act({ type: 'done' });
    expect(ids(g, 'p2', 'characters')).toEqual([V.c2, V.c3, V.c4]);
  });
});
