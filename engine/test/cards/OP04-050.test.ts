/** OP04-050 Hanger. */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, pick, trash, V } from './helpers.ts';
import { activate, offeredAb } from './helpers-w3s.ts';
import { mk, WS_LEADER } from './helpers-op04g3.ts';

const ID = 'OP04-050';
const start = (h: string[] = [V.c1], rested = false) =>
  mk({ leader: WS_LEADER, characters: [{ card: ID, rested }], hand: h });

describe('OP04-050 Hanger', () => {
  it('[Activate: Main] trash 1 card from your hand and rest this Character: draw 1 card', () => {
    const g = start([V.c1, V.c2]);
    activate(g, g.find('p1', 'characters', ID), 'activate');
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'hand', V.c2)]);
    expect(trash(g, 'p1')).toEqual([V.c2]);
    expect(hand(g, 'p1')).toHaveLength(2);
    expect(hand(g, 'p1')).toContain(V.c1);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
  });

  it('the trashed card is exactly 1 (not 2) and the draw is exactly 1', () => {
    const g = start([V.c1, V.c2, V.c3]);
    activate(g, g.find('p1', 'characters', ID), 'activate');
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(trash(g, 'p1')).toHaveLength(1);
    expect(hand(g, 'p1')).toHaveLength(3);
    expect(g.zone('p1', 'deck')).toHaveLength(9);
  });

  it('a lone card in hand can be trashed and the replacement drawn', () => {
    const g = start([V.c1]);
    activate(g, g.find('p1', 'characters', ID), 'activate');
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(hand(g, 'p1')).toHaveLength(1);
    expect(trash(g, 'p1')).toEqual([V.c1]);
  });

  it('is not offered with an empty hand', () => {
    const g = start([]);
    expect(offeredAb(g, g.find('p1', 'characters', ID), 'activate')).toBe(false);
  });

  it('is not offered while Hanger is rested (it cannot pay the rest cost)', () => {
    const g = start([V.c1], true);
    expect(offeredAb(g, g.find('p1', 'characters', ID), 'activate')).toBe(false);
  });
});
