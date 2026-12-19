/** OP07-118 Sabo. */
import { describe, expect, it } from 'vitest';
import { accept, dec, decline, expectDecision, none, pick, play, trash, V } from './helpers.ts';
import { canPick, ids, mk } from './helpers-op07g4.ts';

const ID = 'OP07-118';
const start = (p1: object = {}, p2: object = {}) => {
  const g = mk(
    { hand: [ID, V.c6, V.c7], costArea: { active: 10, rested: 0 }, ...p1 },
    { characters: [V.c5, V.c3, V.c2], ...p2 },
  );
  play(g, ID);
  return g;
};

describe('OP07-118 Sabo', () => {
  it("[On Play]: trash 1 card from your hand: K.O. up to 1 of the opponent's Characters with cost 5 or less and up to 1 with cost 3 or less", () => {
    const g = start();
    expectDecision(g, 'optional', 'p1');
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c6)]);
    expect(trash(g, 'p1')).toEqual([V.c6]);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(true);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c2]);
    expect(ids(g, 'p2', 'trash').sort()).toEqual([V.c3, V.c5].sort());
  });

  it('the second K.O. is of a different Character and has the lower limit (cost 3 or less)', () => {
    const g = start({}, { characters: [V.c5, V.c4] });
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c6)]);
    pick(g, [g.find('p2', 'characters', V.c5)]);
    // the cost-4 Character is above the second limit, and the first one is gone: nothing to choose
    expect(dec(g)?.kind).toBe('main');
    expect(ids(g, 'p2', 'characters')).toEqual([V.c4]);
  });

  it("a lone Character with cost 3 or less is K.O.'d once, not twice (R16)", () => {
    const g = start({}, { characters: [V.c3] });
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c6)]);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(dec(g)?.kind).toBe('main');
    expect(ids(g, 'p2', 'trash')).toEqual([V.c3]);
  });

  it('"up to 1" each: may K.O. nothing', () => {
    const g = start();
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c6)]);
    none(g);
    none(g);
    expect(ids(g, 'p2', 'characters')).toHaveLength(3);
    expect(trash(g, 'p1')).toEqual([V.c6]);
  });

  it("may be declined: nothing is trashed or K.O.'d", () => {
    const g = start();
    decline(g);
    expect(trash(g, 'p1')).toEqual([]);
    expect(ids(g, 'p2', 'characters')).toHaveLength(3);
  });

  it('with no other card in hand the cost cannot be paid: only declining is legal', () => {
    const g = start({ hand: [ID] });
    expectDecision(g, 'optional', 'p1');
    expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
    decline(g);
    expect(dec(g)?.kind).toBe('main');
    expect(ids(g, 'p2', 'characters')).toHaveLength(3);
  });
});
