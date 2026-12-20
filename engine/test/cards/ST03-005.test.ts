/** ST03-005 Dracule Mihawk. */
import { queries } from '@optcg/engine';
import { describe, expect, it } from 'vitest';
import { attackLeader, dec, hand, mk, pick, V, withDon } from './helpers-st0109g2.ts';

const ID = 'ST03-005';
const start = (chars: unknown[], deck = [V.c1, V.c2, V.c3, V.c4]) =>
  mk({ characters: chars as never, hand: [V.c5, V.c6], deck, costArea: { active: 5, rested: 0 } });

describe('ST03-005 Dracule Mihawk', () => {
  it('[DON!! x1][When Attacking]: draws 2 and trashes 2 cards from your hand', () => {
    const g = start([withDon(ID, 1)]);
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(hand(g, 'p1')).toHaveLength(4);
    pick(g, [g.find('p1', 'hand', V.c5), g.find('p1', 'hand', V.c1)]);
    expect(hand(g, 'p1').sort()).toEqual([V.c2, V.c6].sort());
    expect(g.zone('p1', 'trash')).toHaveLength(2);
  });

  it('the trashed cards may be the drawn ones', () => {
    const g = start([withDon(ID, 1)]);
    attackLeader(g, g.find('p1', 'characters', ID));
    pick(g, [g.find('p1', 'hand', V.c1), g.find('p1', 'hand', V.c2)]);
    expect(hand(g, 'p1').sort()).toEqual([V.c5, V.c6].sort());
  });

  it('without a DON!! given, nothing happens when attacking', () => {
    const g = start([ID]);
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(hand(g, 'p1')).toHaveLength(2);
    expect(dec(g)?.kind).not.toBe('choose');
  });

  it('Q44: mandatory; a deck reduced to 0 by the draw loses the game', () => {
    const g = start([withDon(ID, 1)], [V.c1, V.c2]);
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(queries.result(g.state)).toEqual({ winner: 'p2', reason: 'deck out' });
    const h = start([withDon(ID, 1)], [V.c1, V.c2, V.c3]);
    attackLeader(h, h.find('p1', 'characters', ID));
    expect(queries.result(h.state)).toBe(null);
  });
});
