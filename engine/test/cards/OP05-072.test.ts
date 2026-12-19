/** OP05-072 Hone-Kichi. */
import { describe, expect, it } from 'vitest';
import { ca, dec, mk, pick, play, V } from './helpers-op05g3.ts';

const ID = 'OP05-072';
const start = (don: number) =>
  mk({ hand: [ID], costArea: ca(don) }, { characters: [V.c4, V.c5, V.c6] });

describe('OP05-072 Hone-Kichi', () => {
  it('[On Play] with 8 or more DON!!: -2000 power to up to 2 opponent Characters this turn', () => {
    const g = start(10);
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c4), g.find('p2', 'characters', V.c5)]);
    expect(g.power(g.find('p2', 'characters', V.c4))).toBe(4000);
    expect(g.power(g.find('p2', 'characters', V.c5))).toBe(5000);
    expect(g.power(g.find('p2', 'characters', V.c6))).toBe(8000);
  });
  it('lasts only this turn', () => {
    const g = start(10);
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    expect(g.power(g.find('p2', 'characters', V.c4))).toBe(6000);
  });
  it('boundary: 7 DON!! does nothing', () => {
    const g = start(7);
    play(g, ID);
    expect(dec(g)?.kind).toBe('main');
    expect(g.power(g.find('p2', 'characters', V.c4))).toBe(6000);
  });
  it('"up to 2": may choose none', () => {
    const g = start(10);
    play(g, ID);
    g.act({ type: 'done' });
    expect(g.power(g.find('p2', 'characters', V.c4))).toBe(6000);
  });
});
