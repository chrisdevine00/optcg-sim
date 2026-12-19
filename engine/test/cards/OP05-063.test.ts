/** OP05-063 O-Robi. */
import { describe, expect, it } from 'vitest';
import { ca, canPick, dec, mk, pick, play, V } from './helpers-op05g3.ts';

const ID = 'OP05-063';
const start = (don: number) => mk({ hand: [ID], costArea: ca(don) }, { characters: [V.c3, V.c4] });

describe('OP05-063 O-Robi', () => {
  it('[On Play] with 8 or more DON!!: K.O.s up to 1 opponent Character with cost 3 or less', () => {
    const g = start(10);
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c4]);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([V.c3]);
  });
  it('boundary: exactly 8 DON!! works; the given ones count too', () => {
    const g = mk({ hand: [ID], costArea: ca(8) }, { characters: [V.c3] });
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
  });
  it('with 7 DON!! on the field nothing happens', () => {
    const g = start(7);
    play(g, ID);
    expect(dec(g)?.kind).toBe('main');
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });
  it('"up to 1": may K.O. nobody', () => {
    const g = start(10);
    play(g, ID);
    g.act({ type: 'done' });
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });
});
