/** OP08-092 Page One. */
import { describe, expect, it } from 'vitest';
import { none, pick, play } from './helpers.ts';
import { canPick, ids, mk, V } from './helpers-op08g4.ts';

const ID = 'OP08-092';
const ULTI2 = 'OP01-093';
const ULTI4 = 'EB05-032';
const ULTI6 = 'EB03-039';

describe('OP08-092 Page One', () => {
  it('[On Play]: plays [Ulti] with cost 4 or less from the trash', () => {
    const g = mk({ hand: [ID], trash: [ULTI4] });
    play(g, ID);
    pick(g, [g.find('p1', 'trash', ULTI4)]);
    expect(ids(g, 'p1', 'characters')).toEqual([ID, ULTI4]);
  });

  it('cost 2 is offered, cost 6 and other names are not', () => {
    const g = mk({ hand: [ID], trash: [ULTI2, ULTI6, V.c2] });
    play(g, ID);
    expect(canPick(g, g.find('p1', 'trash', ULTI2))).toBe(true);
    expect(canPick(g, g.find('p1', 'trash', ULTI6))).toBe(false);
    expect(canPick(g, g.find('p1', 'trash', V.c2))).toBe(false);
  });

  it('"up to 1": may play nothing', () => {
    const g = mk({ hand: [ID], trash: [ULTI4] });
    play(g, ID);
    none(g);
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
    expect(ids(g, 'p1', 'trash')).toEqual([ULTI4]);
  });

  it('only from the trash: an [Ulti] in the hand is not played', () => {
    const g = mk({ hand: [ID, ULTI2] });
    play(g, ID);
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
  });
});
