/** OP01-031 Kouzuki Oden (Leader). */
import { describe, expect, it } from 'vitest';
import { dec, hand, pick, setMost, V, don } from './helpers.ts';
import { activate, mk, offeredAb } from './helpers-a09g1.ts';

const ID = 'OP01-031';
const AB = 'activate';
const WANO = 'OP01-010'; // {Land of Wano}
const start = (handCards: string[], rested = 5) =>
  mk({ leader: ID, hand: handCards, costArea: { active: 10 - rested, rested } });

describe('OP01-031 Kouzuki Oden', () => {
  it('trash 1 {Land of Wano} card from your hand: set up to 2 of your DON!! as active', () => {
    const g = start([WANO, V.c1]);
    activate(g, g.leader('p1'), AB);
    pick(g, [g.find('p1', 'hand', WANO)]);
    setMost(g);
    expect(don(g, 'p1').rested).toBe(3);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([WANO]);
    expect(hand(g, 'p1')).toEqual([V.c1]);
  });

  it('is Once Per Turn', () => {
    const g = start([WANO, WANO]);
    activate(g, g.leader('p1'), AB);
    pick(g, [g.find('p1', 'hand', WANO)]);
    setMost(g);
    expect(offeredAb(g, g.leader('p1'), AB)).toBe(false);
  });

  it('with no {Land of Wano} card in hand the cost cannot be paid', () => {
    const g = start([V.c1, V.c2]);
    expect(offeredAb(g, g.leader('p1'), AB)).toBe(false);
    expect(dec(g)?.kind).toBe('main');
  });

  it('sets as active only as many as are rested ("up to 2" with 1 rested)', () => {
    const g = start([WANO], 1);
    activate(g, g.leader('p1'), AB);
    pick(g, [g.find('p1', 'hand', WANO)]);
    if (dec(g)?.kind === 'choose') setMost(g);
    expect(don(g, 'p1').rested).toBe(0);
  });

  it('a Land of Wano Character in play does not pay the cost (it must come from the hand)', () => {
    const g = mk({ leader: ID, characters: [WANO], hand: [V.c1] });
    expect(offeredAb(g, g.leader('p1'), AB)).toBe(false);
  });
});
