/** OP04-052 Black Maria. */
import { describe, expect, it } from 'vitest';
import { don, hand } from './helpers.ts';
import { activate, offeredAb } from './helpers-w3s.ts';
import { damageWith, ids, mk, WS_LEADER } from './helpers-op04g3.ts';

const ID = 'OP04-052';
const start = (active = 2, rested = false) =>
  mk({ leader: WS_LEADER, characters: [{ card: ID, rested }] }, undefined, active);

describe('OP04-052 Black Maria', () => {
  it('[Activate: Main] (2) rest this Character: draw 1 card', () => {
    const g = start(3);
    activate(g, g.find('p1', 'characters', ID), 'activate');
    expect(hand(g, 'p1')).toHaveLength(1);
    expect(don(g, 'p1')).toMatchObject({ active: 1, rested: 2 });
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
  });

  it('is not offered with only 1 active DON!!', () => {
    const g = start(1);
    expect(offeredAb(g, g.find('p1', 'characters', ID), 'activate')).toBe(false);
  });

  it('is not offered while Black Maria is rested', () => {
    const g = start(2, true);
    expect(offeredAb(g, g.find('p1', 'characters', ID), 'activate')).toBe(false);
  });

  it('[Trigger] play this card', () => {
    const g = damageWith(ID, { leader: WS_LEADER });
    g.act({ type: 'trigger', activate: true });
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
  });

  it('[Trigger] not activated: the card goes to the hand', () => {
    const g = damageWith(ID, { leader: WS_LEADER });
    g.act({ type: 'trigger', activate: false });
    expect(ids(g, 'p1', 'hand')).toContain(ID);
    expect(ids(g, 'p1', 'characters')).toEqual([]);
  });
});
