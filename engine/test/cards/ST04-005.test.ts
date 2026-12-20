/** ST04-005 Queen. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  decline,
  don,
  hand,
  mk,
  payDon,
  pick,
  play,
  trash,
  V,
} from './helpers-st0109g3.ts';

const ID = 'ST04-005';
const start = () => mk({ hand: [ID, V.c1, V.c2] });

describe('ST04-005 Queen', () => {
  it('has [Blocker]', () => {
    const g = mk({ characters: [ID] });
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
  });

  it('[On Play] DON!! -1: draws 2 cards, then trashes 1 card from your hand', () => {
    const g = start();
    play(g, ID);
    accept(g);
    payDon(g);
    expect(don(g, 'p1').deck).toBe(1);
    expect(hand(g, 'p1')).toHaveLength(4);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(hand(g, 'p1')).toHaveLength(3);
    expect(trash(g, 'p1')).toEqual([V.c1]);
    expect(g.zone('p1', 'deck')).toHaveLength(8);
  });

  it('the trashed card may be one just drawn', () => {
    const g = start();
    play(g, ID);
    accept(g);
    payDon(g);
    pick(g, [g.find('p1', 'hand', 'OP02-060')]);
    expect(trash(g, 'p1')).toEqual(['OP02-060']);
  });

  it('declining the DON!! -1 draws and trashes nothing', () => {
    const g = start();
    play(g, ID);
    decline(g);
    expect(hand(g, 'p1')).toEqual([V.c1, V.c2]);
    expect(trash(g, 'p1')).toEqual([]);
    expect(don(g, 'p1').deck).toBe(0);
  });
});
