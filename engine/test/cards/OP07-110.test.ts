/** OP07-110 York. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  decline,
  dec,
  expectDecision,
  hand,
  none,
  option,
  pick,
  play,
  trash,
  V,
} from './helpers.ts';
import { canPick, damageWith, ids, mk, VEGAPUNK_LEADER } from './helpers-op07g4.ts';

const ID = 'OP07-110';
const start = (p1: object = {}, p2: object = {}) => {
  const g = mk(
    { hand: [ID], life: [V.c1, V.c2, V.c3], ...p1 },
    { characters: [V.c2, V.c3], ...p2 },
  );
  play(g, ID);
  return g;
};

describe('OP07-110 York', () => {
  it("[On Play]: add 1 Life card (top) to your hand: K.O. up to 1 of the opponent's Characters with cost 2 or less", () => {
    const g = start();
    expectDecision(g, 'optional', 'p1');
    accept(g);
    option(g, 'top');
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(g.life('p1')).toBe(2);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false); // cost 3
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(ids(g, 'p2', 'trash')).toEqual([V.c2]);
  });

  it('the Life card may come from the bottom', () => {
    const g = start();
    accept(g);
    option(g, 'bottom');
    expect(hand(g, 'p1')).toEqual([V.c3]);
    expect(g.life('p1')).toBe(2);
  });

  it("may be declined: no Life card is taken and nothing is K.O.'d", () => {
    const g = start();
    decline(g);
    expect(g.life('p1')).toBe(3);
    expect(ids(g, 'p2', 'characters')).toHaveLength(2);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('"up to 1": the Life card stays in hand when you K.O. nothing', () => {
    const g = start();
    accept(g);
    option(g, 'top');
    none(g);
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(ids(g, 'p2', 'characters')).toHaveLength(2);
  });

  it('with no Life cards the cost cannot be paid', () => {
    const g = start({ life: [] });
    expect(dec(g)?.kind).toBe('main');
    expect(ids(g, 'p2', 'characters')).toHaveLength(2);
  });

  it('[Trigger] with [Vegapunk] as Leader: plays this card; with another Leader it is trashed', () => {
    const g = damageWith(ID, { leader: VEGAPUNK_LEADER });
    g.act({ type: 'trigger', activate: true });
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
    const h = damageWith(ID, {});
    h.act({ type: 'trigger', activate: true });
    expect(ids(h, 'p1', 'characters')).toEqual([]);
    expect(trash(h, 'p1')).toEqual([ID]);
  });
});
