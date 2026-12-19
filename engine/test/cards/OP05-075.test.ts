/** OP05-075 Mr.1(Daz.Bonez). */
import { describe, expect, it } from 'vitest';
import {
  accept,
  ca,
  dec,
  decline,
  don,
  expectDecision,
  finishBattle,
  hand,
  p2Attacks,
  pick,
  canPick,
  V,
} from './helpers-op05g3.ts';

const ID = 'OP05-075';
const BW3 = 'OP01-079'; // Ms. All Sunday, {Baroque Works}, cost 3 ([Blocker] only)
const BW4 = 'EB01-036'; // Minochihuahua, {Baroque Works}, cost 4
const atk = (hand: string[], active = 3) =>
  p2Attacks({ leader: 'ST01-001', characters: [ID], hand, costArea: ca(active) }, V.c4, [V.c4]);

describe('OP05-075 Mr.1(Daz.Bonez)', () => {
  it("[On Your Opponent's Attack] DON!! -1: plays up to 1 {Baroque Works} Character with cost 3 or less from hand", () => {
    const g = atk([BW3, BW4, V.c1]);
    accept(g);
    expect(canPick(g, g.find('p1', 'hand', BW4))).toBe(false);
    expect(canPick(g, g.find('p1', 'hand', V.c1))).toBe(false);
    pick(g, [g.find('p1', 'hand', BW3)]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toContain(BW3);
    expect(don(g, 'p1').deck).toBe(8);
  });
  it('"you may": declining pays no DON!!', () => {
    const g = atk([BW3]);
    decline(g);
    expect(don(g, 'p1').deck).toBe(7);
    expectDecision(g, 'block', 'p1');
  });
  it('"up to 1": may play nothing (the DON!! stays returned)', () => {
    const g = atk([BW3]);
    accept(g);
    g.act({ type: 'done' });
    expect(hand(g, 'p1')).toEqual([BW3]);
  });
  it('Q27: a second Mr.1 played by this effect cannot use its own ability against the same attack', () => {
    const g = atk([ID], 3);
    accept(g);
    pick(g, [g.find('p1', 'hand', ID)]);
    expect(dec(g)?.kind).toBe('block');
    expect(g.zone('p1', 'characters')).toHaveLength(2);
    finishBattle(g);
  });
  it('not offered with no DON!! on the field', () => {
    const g = atk([BW3], 0);
    expect(dec(g)?.kind).toBe('block');
  });
});
