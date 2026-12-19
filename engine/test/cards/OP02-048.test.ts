/** OP02-048 Land of Wano. */
import { describe, expect, it } from 'vitest';
import { don, hand, option, trash, V } from './helpers.ts';
import { activate, canPick, choose, mk, offeredAb, RED } from './helpers-op08g2.ts';

const ID = 'OP02-048';
const WANO = V.c7; // OP01-092 Urashima, {Land of Wano}
const board = (handCards: string[], costArea = { active: 4, rested: 6 }) =>
  mk(RED, { stage: ID, hand: handCards, costArea });

describe('OP02-048 Land of Wano', () => {
  it('[Activate: Main]: trash a {Land of Wano} card from the hand and rest this Stage: sets 1 DON!! active', () => {
    const g = board([WANO, V.c1]);
    activate(g, g.find('p1', 'stage', ID), 'activate');
    expect(canPick(g, g.find('p1', 'hand', WANO))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', V.c1))).toBe(false); // not {Land of Wano}
    choose(g, g.find('p1', 'hand', WANO));
    option(g, '1');
    expect(trash(g, 'p1')).toEqual([WANO]);
    expect(g.card(g.find('p1', 'stage', ID)).rested).toBe(true);
    expect(don(g, 'p1')).toMatchObject({ active: 5, rested: 5 });
  });

  it('is not offered without a {Land of Wano} card in the hand', () => {
    const g = board([V.c1]);
    expect(offeredAb(g, g.find('p1', 'stage', ID), 'activate')).toBe(false);
  });

  it('"up to 1": the DON!! may be left rested', () => {
    const g = board([WANO]);
    activate(g, g.find('p1', 'stage', ID), 'activate');
    choose(g, g.find('p1', 'hand', WANO));
    option(g, '0');
    expect(don(g, 'p1')).toMatchObject({ active: 4, rested: 6 });
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('a rested Stage cannot be activated again', () => {
    const g = mk(RED, { stage: { card: ID, rested: true }, hand: [WANO] });
    expect(offeredAb(g, g.find('p1', 'stage', ID), 'activate')).toBe(false);
  });
});
