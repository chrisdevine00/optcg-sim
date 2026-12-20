/** ST04-004 King. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  canPick,
  decline,
  don,
  mk,
  none,
  payDon,
  pick,
  play,
  V,
} from './helpers-st0109g3.ts';

const ID = 'ST04-004';
const start = (active = 10) =>
  mk({ hand: [ID], costArea: { active, rested: 0 } }, { characters: [V.c3, V.c4, V.c5] });
const opp = (g: ReturnType<typeof start>) => g.zone('p2', 'characters').map((c) => c.card);

describe('ST04-004 King', () => {
  it('[On Play] DON!! -1: K.O.s up to 1 opposing Character with a cost of 4 or less', () => {
    const g = start();
    play(g, ID);
    accept(g);
    payDon(g);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(true);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(opp(g)).toEqual([V.c3, V.c5]);
    expect(don(g, 'p1').deck).toBe(1);
  });

  it('a Character with a cost of 5 and the Leader cannot be picked', () => {
    const g = start();
    play(g, ID);
    accept(g);
    payDon(g);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false);
    expect(canPick(g, g.leader('p2'))).toBe(false);
  });

  it('"up to 1": may K.O. nothing, the DON!! is still returned', () => {
    const g = start();
    play(g, ID);
    accept(g);
    payDon(g);
    none(g);
    expect(opp(g)).toHaveLength(3);
    expect(don(g, 'p1').deck).toBe(1);
  });

  it('declining the DON!! -1 K.O.s nothing and returns nothing', () => {
    const g = start();
    play(g, ID);
    decline(g);
    expect(opp(g)).toHaveLength(3);
    expect(don(g, 'p1').deck).toBe(0);
  });
});
