/** OP07-104 Nico Robin. */
import { describe, expect, it } from 'vitest';
import { BLUE, hand, times } from './helpers.ts';
import { damageWithP2, PURPLE_LEADER } from './helpers-op07g1.ts';

const ID = 'OP07-104';
const EGG_LEADER = 'OP07-097'; // {Scientist}{Egghead}; only an [Activate: Main], inert here
const deck = [BLUE, 'OP02-084', ...times(4, BLUE)];

describe('OP07-104 Nico Robin', () => {
  it('[Trigger]: with an {Egghead} Leader, draws 2 cards', () => {
    const g = damageWithP2(ID, { deck }, undefined, EGG_LEADER);
    g.act({ type: 'trigger', activate: true });
    expect(hand(g, 'p1')).toEqual([BLUE, 'OP02-084']);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([ID]);
  });

  it('with a Leader that is not {Egghead} the [Trigger] draws nothing (the card is trashed)', () => {
    const g = damageWithP2(ID, { deck }, undefined, PURPLE_LEADER);
    g.act({ type: 'trigger', activate: true });
    expect(hand(g, 'p1')).toEqual([]);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([ID]);
  });

  it('declining the [Trigger] adds Nico Robin to the hand and draws nothing', () => {
    const g = damageWithP2(ID, { deck }, undefined, EGG_LEADER);
    g.act({ type: 'trigger', activate: false });
    expect(hand(g, 'p1')).toEqual([ID]);
  });

  it('draws exactly 2 even with a long deck', () => {
    const g = damageWithP2(ID, { deck: times(10, BLUE) }, undefined, EGG_LEADER);
    g.act({ type: 'trigger', activate: true });
    expect(hand(g, 'p1')).toHaveLength(2);
    expect(g.zone('p1', 'deck')).toHaveLength(8);
  });
});
