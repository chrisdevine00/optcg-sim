/** OP02-070 New Kama Land. */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, none, pick, trash, V } from './helpers.ts';
import { activate, choose, mk, offeredAb, RED } from './helpers-op08g2.ts';

const ID = 'OP02-070';
const IVANKOV = 'OP02-049'; // [Emporio.Ivankov] Leader, no script of its own
const board = (leader: string, handCards: string[] = [V.c1, V.c2, V.c3, V.c4]) =>
  mk(leader, { stage: ID, hand: handCards });

describe('OP02-070 New Kama Land', () => {
  it('[Activate: Main]: rest this Stage: with [Emporio.Ivankov], draws 1, trashes 1, then trashes up to 3 cards', () => {
    const g = board(IVANKOV);
    activate(g, g.find('p1', 'stage', ID), 'activate');
    expect(g.card(g.find('p1', 'stage', ID)).rested).toBe(true);
    expect(hand(g, 'p1')).toHaveLength(5);
    expectDecision(g, 'choose', 'p1');
    choose(g, g.find('p1', 'hand', V.c1));
    pick(g, [g.find('p1', 'hand', V.c2), g.find('p1', 'hand', V.c3), g.find('p1', 'hand', V.c4)]);
    expect(trash(g, 'p1').sort()).toEqual([V.c1, V.c2, V.c3, V.c4].sort());
    expect(hand(g, 'p1')).toHaveLength(1);
  });

  it('"up to 3": may trash 0 cards (Q55)', () => {
    const g = board(IVANKOV);
    activate(g, g.find('p1', 'stage', ID), 'activate');
    choose(g, g.find('p1', 'hand', V.c1));
    none(g);
    expect(trash(g, 'p1')).toEqual([V.c1]);
    expect(hand(g, 'p1')).toHaveLength(4);
  });

  it('with another Leader the Stage is rested but nothing is drawn or trashed (Q56)', () => {
    const g = board(RED);
    activate(g, g.find('p1', 'stage', ID), 'activate');
    expect(g.card(g.find('p1', 'stage', ID)).rested).toBe(true);
    expect(hand(g, 'p1')).toHaveLength(4);
    expect(trash(g, 'p1')).toEqual([]);
    expectDecision(g, 'main', 'p1');
  });

  it('a rested Stage cannot be activated again', () => {
    const g = mk(IVANKOV, { stage: { card: ID, rested: true }, hand: [V.c1] });
    expect(offeredAb(g, g.find('p1', 'stage', ID), 'activate')).toBe(false);
  });
});
