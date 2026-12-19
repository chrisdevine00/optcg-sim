/** OP06-075 Count Battler. */
import { describe, expect, it } from 'vitest';
import { accept, decline, don, none, payDon, pick, play } from './helpers.ts';
import { canPick, dn, mk, V } from './helpers-op06g3.ts';

const ID = 'OP06-075';
const start = () =>
  mk({ hand: [ID], costArea: dn(8) }, { characters: [V.c1, V.c1, V.c2, V.c3] });
const rested = (g: ReturnType<typeof start>, c: string, n = 0) =>
  g.card(g.find('p2', 'characters', c, n)).rested;

describe('OP06-075 Count Battler', () => {
  it('[On Play] DON!! -1: rests up to 2 opposing Characters with a cost of 2 or less', () => {
    const g = start();
    play(g, ID);
    accept(g);
    payDon(g);
    expect(don(g, 'p1').deck).toBe(3);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c1, 0), g.find('p2', 'characters', V.c2)]);
    expect(rested(g, V.c1, 0)).toBe(true);
    expect(rested(g, V.c2)).toBe(true);
    expect(rested(g, V.c1, 1)).toBe(false);
    expect(rested(g, V.c3)).toBe(false);
  });

  it('"up to 2": may rest just 1, or none', () => {
    const g = start();
    play(g, ID);
    accept(g);
    payDon(g);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(rested(g, V.c2)).toBe(true);
    expect(rested(g, V.c1, 0)).toBe(false);
    const h = start();
    play(h, ID);
    accept(h);
    payDon(h);
    none(h);
    expect(rested(h, V.c1, 0)).toBe(false);
  });

  it('"DON!! -1" is optional: declining returns nothing and rests nothing', () => {
    const g = start();
    play(g, ID);
    decline(g);
    expect(don(g, 'p1').deck).toBe(2);
    expect(rested(g, V.c1, 0)).toBe(false);
  });

  it("only Characters are candidates (not the opposing Leader)", () => {
    const g = start();
    play(g, ID);
    accept(g);
    payDon(g);
    expect(canPick(g, g.leader('p2'))).toBe(false);
  });
});
