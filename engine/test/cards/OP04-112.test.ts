/** OP04-112 Yamato. */
import { describe, expect, it } from 'vitest';
import { accept, decline, pick, play, V } from './helpers.ts';
import { canPick, mk } from './helpers-a09g1.ts';

const ID = 'OP04-112';
const life = (n: number) => Array.from({ length: n }, () => V.c1);
const start = (p1life: number, p2life: number) => {
  const g = mk(
    { hand: [ID], life: life(p1life), deck: [V.c5, V.c2] },
    { life: life(p2life), characters: [V.c4, V.c6, V.c7] },
  );
  play(g, ID);
  return g;
};

describe('OP04-112 Yamato', () => {
  it("[On Play]: K.O.s an opposing Character with cost up to both players' Life total", () => {
    const g = start(3, 3);
    expect(canPick(g, g.find('p2', 'characters', V.c7))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c6)]);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([V.c6]);
    expect(g.life('p1')).toBe(3);
  });

  it('boundary: a total of 5 reaches cost 5 but not 6', () => {
    const g = start(2, 3);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(false);
  });

  it('then, with 1 or less Life, adds the top card of the deck to the top of your Life', () => {
    const g = start(1, 3);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    accept(g);
    expect(g.life('p1')).toBe(2);
    expect(g.zone('p1', 'life')[0]!.card).toBe(V.c5);
  });

  it('with 2 Life nothing is added; with nothing K.O.ed the Life part still applies', () => {
    const g = start(2, 3);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(g.life('p1')).toBe(2);
    const h = start(0, 3);
    // no Character is in range (total 3), so the Life part is asked at once
    accept(h);
    expect(h.life('p1')).toBe(1);
    const d = start(1, 3);
    pick(d, [d.find('p2', 'characters', V.c4)]);
    decline(d);
    expect(d.life('p1')).toBe(1);
  });
});
