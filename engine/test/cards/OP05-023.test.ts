/** OP05-023 Vergo. */
import { describe, expect, it } from 'vitest';
import { dec, none, pick, V } from './helpers.ts';
import { attackLeader, canPick, mk, rested } from './helpers-a09g1.ts';

const ID = 'OP05-023';
const start = (don: number) =>
  mk(
    { characters: [{ card: ID, don }], costArea: { active: 2, rested: 0 } },
    { characters: [rested(V.c3), rested(V.c4), V.c1] },
  );
const left = (g: ReturnType<typeof start>) => g.zone('p2', 'characters').map((c) => c.card);

describe('OP05-023 Vergo', () => {
  it('[DON!! x1] [When Attacking]: K.O.s up to 1 opposing rested Character with a cost of 3 or less', () => {
    const g = start(1);
    attackLeader(g, g.find('p1', 'characters', ID));
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(left(g)).toEqual([V.c4, V.c1]);
  });

  it('boundary: a rested cost-4 Character and an active cost-1 Character are not offered', () => {
    const g = start(1);
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false);
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(false);
  });

  it('without a DON!! card given nothing happens', () => {
    const g = start(0);
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(dec(g)?.kind).toBe('block');
    expect(left(g)).toHaveLength(3);
  });

  it('"up to 1": may K.O. nothing', () => {
    const g = start(1);
    attackLeader(g, g.find('p1', 'characters', ID));
    none(g);
    expect(left(g)).toHaveLength(3);
  });
});
