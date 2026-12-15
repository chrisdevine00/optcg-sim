/** ST37-010 Koza. */
import { describe, expect, it } from 'vitest';
import { BLUE, expectDecision, hand, pick, PLAIN_BLUE, play, times, trash, V } from './helpers.ts';
import { CHOPPER, koByBattle, mine } from './helpers-st37.ts';

const ID = 'ST37-010';

describe('ST37-010 Koza', () => {
  it('[On Play] draws 1 card, then trashes 1 from your hand', () => {
    const g = mine({ leader: PLAIN_BLUE, hand: [ID, CHOPPER], deck: times(3, BLUE) });
    play(g, ID);
    expect(hand(g, 'p1').sort()).toEqual([BLUE, CHOPPER].sort());
    pick(g, [g.find('p1', 'hand', CHOPPER)]);
    expect(hand(g, 'p1')).toEqual([BLUE]);
    expect(trash(g, 'p1')).toEqual([CHOPPER]);
  });
  it('QA: [On K.O.] the opponent chooses and trashes 1 card from their hand', () => {
    const g = koByBattle({ leader: PLAIN_BLUE }, ID, { hand: [V.c1, V.c2] });
    expectDecision(g, 'choose', 'p2');
    pick(g, [g.find('p2', 'hand', V.c2)]);
    expect(hand(g, 'p2')).toEqual([V.c1]);
    expect(trash(g, 'p2')).toEqual([V.c2]);
  });
  it('[On K.O.] with an empty hand does nothing', () => {
    const g = koByBattle({ leader: PLAIN_BLUE }, ID);
    expectDecision(g, 'main', 'p2');
  });
});
