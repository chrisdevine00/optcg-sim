/** ST38-010 Mr.2.Bon.Kurei(Bentham). */
import { describe, expect, it } from 'vitest';
import { none, pick, PLAIN_BLUE, V } from './helpers.ts';
import { field, koByBattle, offered, WEDNESDAY } from './helpers-st37.ts';

const ID = 'ST38-010';

describe('ST38-010 Mr.2.Bon.Kurei(Bentham)', () => {
  it('[On K.O.] plays up to 1 Baroque Works Character with a cost of 5 or less from your hand', () => {
    const g = koByBattle({ leader: PLAIN_BLUE, hand: [WEDNESDAY, 'ST38-013', V.c1] }, ID);
    expect(offered(g)).toEqual([WEDNESDAY]);
    pick(g, [g.find('p1', 'hand', WEDNESDAY)]);
    expect(field(g, 'p1')).toEqual([WEDNESDAY]);
  });
  it('may play another copy of itself, or nothing', () => {
    const g = koByBattle({ leader: PLAIN_BLUE, hand: [ID] }, ID);
    expect(offered(g)).toEqual([ID]);
    none(g);
    expect(field(g, 'p1')).toEqual([]);
  });
});
