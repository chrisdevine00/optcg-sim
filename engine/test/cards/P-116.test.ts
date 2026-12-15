/** P-116 Nico Robin. */
import { describe, expect, it } from 'vitest';
import { BLUE, expectDecision, hand, pick, PLAIN_BLUE, times, trash } from './helpers.ts';
import { attacked, char, CHOPPER, koByBattle } from './helpers-st37.ts';

const ID = 'P-116';

describe('P-116 Nico Robin', () => {
  const ko = (pile: number) =>
    koByBattle({ leader: PLAIN_BLUE, trash: times(pile, BLUE), hand: [CHOPPER] }, ID);
  it('is a [Blocker]', () => {
    const g = attacked({ leader: PLAIN_BLUE, characters: [ID] });
    expect(g.isLegal({ type: 'block', blocker: char(g, 'p1', ID), player: 'p1' })).toBe(true);
  });
  it('[On K.O.] with 7 cards in the trash (itself included) draws 1 and trashes 1', () => {
    const g = ko(6);
    pick(g, [g.find('p1', 'hand', CHOPPER)]);
    expect(hand(g, 'p1')).toEqual([BLUE]);
    expect(trash(g, 'p1')).toHaveLength(8);
  });
  it('with 6 it does nothing', () => {
    const g = ko(5);
    expectDecision(g, 'main', 'p2');
    expect(hand(g, 'p1')).toEqual([CHOPPER]);
  });
});
