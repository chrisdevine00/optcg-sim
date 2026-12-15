/** ST38-011 Mr.3(Galdino). */
import { describe, expect, it } from 'vitest';
import { BLUE, hand, pick, PLAIN_BLUE, play, trash, V } from './helpers.ts';
import { char, CHOPPER, koByBattle, mine, offered } from './helpers-st37.ts';

const ID = 'ST38-011';

describe('ST38-011 Mr.3(Galdino)', () => {
  it('[On Play] draws 1 card and trashes 1', () => {
    const g = mine({ leader: PLAIN_BLUE, hand: [ID, CHOPPER] });
    play(g, ID);
    pick(g, [g.find('p1', 'hand', CHOPPER)]);
    expect(hand(g, 'p1')).toEqual([BLUE]);
    expect(trash(g, 'p1')).toEqual([CHOPPER]);
  });
  it("[On K.O.] K.O.s up to 1 opponent's Character with a cost of 2 or less", () => {
    const g = koByBattle({ leader: PLAIN_BLUE }, ID, { characters: [V.c2, V.c3] });
    expect(offered(g)).toEqual([V.c2]);
    pick(g, [char(g, 'p2', V.c2)]);
    expect(trash(g, 'p2')).toEqual([V.c2]);
  });
});
