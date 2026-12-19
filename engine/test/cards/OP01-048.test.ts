/** OP01-048 Nekomamushi. */
import { describe, expect, it } from 'vitest';
import { none, pick, play } from './helpers.ts';
import { canPick, mk, V } from './helpers-op01g3.ts';

const ID = 'OP01-048';
const start = () => mk({ hand: [ID] }, { characters: [V.c3, V.c4] });
const isRested = (g: ReturnType<typeof start>, c: string) =>
  g.card(g.find('p2', 'characters', c)).rested;

describe('OP01-048 Nekomamushi', () => {
  it('[On Play] rests up to 1 opposing Character with a cost of 3 or less', () => {
    const g = start();
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true); // cost 3: the boundary
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(isRested(g, V.c3)).toBe(true);
    expect(isRested(g, V.c4)).toBe(false);
  });

  it('Characters only: not the opposing Leader, not your own cards', () => {
    const g = mk({ hand: [ID], characters: [V.c1] }, { characters: [V.c3] });
    play(g, ID);
    expect(canPick(g, g.leader('p2'))).toBe(false);
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(false);
  });

  it('"up to 1": may choose nobody', () => {
    const g = start();
    play(g, ID);
    none(g);
    expect(isRested(g, V.c3)).toBe(false);
  });
});
