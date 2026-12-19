/** OP07-069 Pickles. */
import { describe, expect, it } from 'vitest';
import { V } from './helpers.ts';
import { applyOp } from '../../src/testing.ts';
import { ids, KOMEI, mk } from './helpers-op07g3.ts';

const ID = 'OP07-069';
const start = (mine: number, theirs: number) =>
  mk(
    { characters: [ID, KOMEI, V.c3], costArea: { active: mine, rested: 0 } },
    { costArea: { active: theirs, rested: 0 } },
  );
const koBy = (g: ReturnType<typeof start>, card: string, by: 'p1' | 'p2') => {
  g.state = applyOp(g.state, { op: 'ko', card: g.find('p1', 'characters', card), by }).state;
};

describe('OP07-069 Pickles', () => {
  it("with DON!! on your field equal to or fewer than the opponent's, your other {Foxy Pirates} Characters cannot be K.O.'d by your opponent's effects", () => {
    const g = start(4, 4);
    koBy(g, KOMEI, 'p2');
    expect(ids(g, 'p1', 'characters')).toContain(KOMEI);
  });

  it('with more DON!! than the opponent the protection is off', () => {
    const g = start(5, 4);
    koBy(g, KOMEI, 'p2');
    expect(ids(g, 'p1', 'characters')).not.toContain(KOMEI);
  });

  it('given DON!! count toward the number on your field', () => {
    const g = mk(
      { characters: [ID, { card: KOMEI, don: 2 }], costArea: { active: 3, rested: 0 } },
      { costArea: { active: 4, rested: 0 } },
    );
    koBy(g, KOMEI, 'p2');
    expect(ids(g, 'p1', 'characters')).not.toContain(KOMEI);
  });

  it('Pickles does not protect himself, nor Characters of other types', () => {
    const g = start(3, 4);
    koBy(g, ID, 'p2');
    koBy(g, V.c3, 'p2');
    expect(ids(g, 'p1', 'characters')).toEqual([KOMEI]);
  });

  it('only your opponent\'s effects are stopped: your own effect can K.O. a protected Character', () => {
    const g = start(3, 4);
    koBy(g, KOMEI, 'p1');
    expect(ids(g, 'p1', 'characters')).not.toContain(KOMEI);
  });
});
