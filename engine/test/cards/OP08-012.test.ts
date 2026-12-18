/** OP08-012 Lapins. */
import { describe, expect, it } from 'vitest';
import { none, pick, V } from './helpers.ts';
import { attackLeader, canPick, ids, L, mk } from './helpers-op08g1.ts';

const ID = 'OP08-012';
const start = (leader: string, don = 2) =>
  mk(
    { leader, characters: [{ card: ID, don }], costArea: { active: 7, rested: 0 } },
    { characters: [V.c1, V.c2, V.c3] },
  );

describe('OP08-012 Lapins', () => {
  it('[DON!! x2] [When Attacking]: with a {Drum Kingdom} Leader, K.O.s up to 1 opposing Character with 4000 power or less', () => {
    const g = start(L.drum);
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(true); // 4000
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false); // 5000
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c1, V.c3]);
  });

  it('"up to 1": may K.O. nothing', () => {
    const g = start(L.drum);
    attackLeader(g, g.find('p1', 'characters', ID));
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(3);
  });

  it('must not K.O. with a Leader of another type', () => {
    const g = start('ST01-001');
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(g.zone('p2', 'characters')).toHaveLength(3);
  });

  it('needs 2 DON!! given: with 1 the effect does not fire', () => {
    const g = start(L.drum, 1);
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(g.zone('p2', 'characters')).toHaveLength(3);
  });
});
