/** OP01-117 Sheep's Horn. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  decline,
  don,
  expectDecision,
  none,
  payDon,
  pick,
  play,
  trash,
  V,
} from './helpers.ts';
import { canPick, dn, mk } from './helpers-op06g3.ts';

const ID = 'OP01-117';
const start = (active = 10) =>
  mk({ hand: [ID], costArea: dn(active) }, { characters: [V.c6, V.c7, V.c1] });
const isRested = (g: ReturnType<typeof start>, c: string) =>
  g.card(g.find('p2', 'characters', c)).rested;

describe("OP01-117 Sheep's Horn", () => {
  it('[Main] DON!! -1: rests up to 1 opposing Character with a cost of 6 or less', () => {
    const g = start();
    play(g, ID);
    accept(g);
    payDon(g);
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c7))).toBe(false);
    expect(canPick(g, g.leader('p2'))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c6)]);
    expect(isRested(g, V.c6)).toBe(true);
    expect(isRested(g, V.c1)).toBe(false);
    expect(don(g, 'p1').deck).toBe(1);
    expect(trash(g, 'p1')).toEqual([ID]);
  });

  it('"up to 1": may rest nobody (the DON!! is still returned)', () => {
    const g = start();
    play(g, ID);
    accept(g);
    payDon(g);
    none(g);
    expect(isRested(g, V.c6)).toBe(false);
    expect(don(g, 'p1').deck).toBe(1);
  });

  it('the cost may be declined: nothing is rested and no DON!! returns', () => {
    const g = start();
    play(g, ID);
    decline(g);
    expect(isRested(g, V.c6)).toBe(false);
    expect(don(g, 'p1').deck).toBe(0);
    expectDecision(g, 'main', 'p1');
  });

  it('an already rested Character may be picked and stays rested', () => {
    const g = mk({ hand: [ID], costArea: dn(10) }, { characters: [{ card: V.c2, rested: true }] });
    play(g, ID);
    accept(g);
    payDon(g);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(isRested(g, V.c2)).toBe(true);
  });
});
