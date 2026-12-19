/** OP01-033 Izo. */
import { describe, expect, it } from 'vitest';
import { dec, none, pick, play } from './helpers.ts';
import { canPick, mk, V } from './helpers-op01g2.ts';

const ID = 'OP01-033';
const start = () => mk({ hand: [ID], characters: [V.c2] }, { characters: [V.c4, V.c5, V.c1] });
const rested = (g: ReturnType<typeof start>, c: string) =>
  g.card(g.find('p2', 'characters', c)).rested;

describe('OP01-033 Izo', () => {
  it('[On Play]: rests up to 1 opposing Character with a cost of 4 or less', () => {
    const g = start();
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(true); // cost 4: the boundary
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false); // cost 5
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(rested(g, V.c4)).toBe(true);
    expect(rested(g, V.c5)).toBe(false);
  });

  it('only opposing Characters: not the Leader, not your own Characters', () => {
    const g = start();
    play(g, ID);
    expect(canPick(g, g.leader('p2'))).toBe(false);
    expect(canPick(g, g.find('p1', 'characters', V.c2))).toBe(false);
  });

  it('"up to 1": may choose nobody', () => {
    const g = start();
    play(g, ID);
    none(g);
    expect(rested(g, V.c4)).toBe(false);
    expect(dec(g)?.kind).toBe('main');
  });

  it('only one Character is rested', () => {
    const g = start();
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(g.zone('p2', 'characters').filter((c) => c.rested)).toHaveLength(1);
  });
});
