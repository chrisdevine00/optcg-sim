/** OP05-082 Shirahoshi. */
import { describe, expect, it } from 'vitest';
import {
  activate,
  BLUE,
  dec,
  expectDecision,
  hand,
  mk,
  offeredAb,
  orderAll,
  pick,
  times,
  V,
} from './helpers-op05g3.ts';

const ID = 'OP05-082';
const start = (oppHand: number, trash = [V.c1, V.c2, V.c3]) =>
  mk({ characters: [ID], trash }, { hand: times(oppHand, BLUE) });

describe('OP05-082 Shirahoshi', () => {
  it('[Activate: Main]: rests, places 2 trash cards at the bottom; the opponent with 6 or more cards trashes 1', () => {
    const g = start(6);
    activate(g, g.find('p1', 'characters', ID), 'activate');
    pick(g, [g.find('p1', 'trash', V.c1), g.find('p1', 'trash', V.c2)]);
    orderAll(g);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
    expect(g.zone('p1', 'trash')).toHaveLength(1);
    expectDecision(g, 'choose', 'p2');
    pick(g, [g.find('p2', 'hand', BLUE)]);
    expect(hand(g, 'p2')).toHaveLength(5);
  });
  it('Q29: with 5 or fewer cards in their hand the cost is still paid and nothing is trashed', () => {
    const g = start(5);
    activate(g, g.find('p1', 'characters', ID), 'activate');
    pick(g, [g.find('p1', 'trash', V.c1), g.find('p1', 'trash', V.c2)]);
    orderAll(g);
    expect(hand(g, 'p2')).toHaveLength(5);
    expect(g.zone('p1', 'trash')).toHaveLength(1);
    expect(dec(g)?.kind).toBe('main');
  });
  it('not offered with fewer than 2 cards in your trash', () => {
    const g = start(6, [V.c1]);
    expect(offeredAb(g, g.find('p1', 'characters', ID), 'activate')).toBe(false);
  });
  it('not offered when Shirahoshi is already rested', () => {
    const g = mk(
      { characters: [{ card: ID, rested: true }], trash: [V.c1, V.c2] },
      { hand: times(6, BLUE) },
    );
    expect(offeredAb(g, g.find('p1', 'characters', ID), 'activate')).toBe(false);
  });
});
