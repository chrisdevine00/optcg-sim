/** ST38-003 Ms. All Sunday. */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, none, pick, PLAIN_BLUE, play, V } from './helpers.ts';
import { char, field, koByBattle, mine, offered, WEDNESDAY } from './helpers-st37.ts';

const ID = 'ST38-003';

describe('ST38-003 Ms. All Sunday', () => {
  it('[On Play] the opponent trashes 1 card of their choice', () => {
    const g = mine({ leader: PLAIN_BLUE, hand: [ID] }, { hand: [V.c1, V.c2] });
    play(g, ID);
    expectDecision(g, 'choose', 'p2');
    pick(g, [g.find('p2', 'hand', V.c1)]);
    expect(hand(g, 'p2')).toEqual([V.c2]);
  });
  it('[On K.O.] plays a Baroque Works Character with a cost of 5 or less other than [Ms. All Sunday], then -2000', () => {
    const g = koByBattle({ leader: PLAIN_BLUE, hand: [ID, WEDNESDAY, 'ST38-013', V.c1] }, ID);
    expect(offered(g)).toEqual([WEDNESDAY]);
    pick(g, [g.find('p1', 'hand', WEDNESDAY)]);
    expect(field(g, 'p1')).toEqual([WEDNESDAY]);
    pick(g, [char(g, 'p2', V.c7)]);
    expect(g.power(char(g, 'p2', V.c7))).toBe(7000);
  });
  it('QA: the -2000 may be given without playing a Character', () => {
    const g = koByBattle({ leader: PLAIN_BLUE, hand: [WEDNESDAY] }, ID);
    none(g);
    expect(field(g, 'p1')).toEqual([]);
    pick(g, [char(g, 'p2', V.c7)]);
    expect(g.power(char(g, 'p2', V.c7))).toBe(7000);
  });
});
