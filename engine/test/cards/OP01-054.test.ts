/** OP01-054 X.Drake. */
import { describe, expect, it } from 'vitest';
import { none, pick, play } from './helpers.ts';
import { canPick, mk, restedCard, V } from './helpers-op01g3.ts';

const ID = 'OP01-054';
const start = () => mk({ hand: [ID] }, { characters: [restedCard(V.c4), restedCard(V.c6), V.c1] });
const gone = (g: ReturnType<typeof start>, c: string) =>
  !g.zone('p2', 'characters').some((x) => x.card === c);

describe('OP01-054 X.Drake', () => {
  it('[On Play] K.O.s up to 1 rested opposing Character with a cost of 4 or less', () => {
    const g = start();
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(true); // cost 4: the boundary
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(false); // rested, cost 6
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(false); // active
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(gone(g, V.c4)).toBe(true);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });

  it('"up to 1": may choose nobody', () => {
    const g = start();
    play(g, ID);
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(3);
  });

  it('only rested Characters: with none the effect does nothing', () => {
    const g = mk({ hand: [ID] }, { characters: [V.c1] });
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(false);
  });
});
