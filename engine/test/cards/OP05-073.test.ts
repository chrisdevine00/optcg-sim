/** OP05-073 Miss Doublefinger(Zala). */
import { describe, expect, it } from 'vitest';
import {
  accept,
  addMost,
  BLUE,
  ca,
  damageWith,
  dec,
  decline,
  don,
  hand,
  mk,
  pick,
  play,
  trash,
  V,
} from './helpers-op05g3.ts';

const ID = 'OP05-073';

describe('OP05-073 Miss Doublefinger(Zala)', () => {
  it('[On Play] trash 1 card from your hand: adds 1 DON!! from the deck, rested', () => {
    const g = mk({ hand: [ID, BLUE, V.c1], costArea: ca(4) });
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', BLUE)]);
    addMost(g);
    expect(trash(g, 'p1')).toEqual([BLUE]);
    expect(don(g, 'p1')).toMatchObject({ rested: 5, active: 0 }); // 4 rested to play + 1 added rested
  });
  it('"you may": declining trashes nothing and adds nothing', () => {
    const g = mk({ hand: [ID, BLUE], costArea: ca(4) });
    play(g, ID);
    decline(g);
    expect(hand(g, 'p1')).toEqual([BLUE]);
    expect(don(g, 'p1')).toMatchObject({ rested: 4 });
  });
  it('with an empty hand the cost cannot be paid', () => {
    const g = mk({ hand: [ID], costArea: ca(4) });
    play(g, ID);
    if (dec(g)?.kind === 'optional')
      expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
    expect(don(g, 'p1')).toMatchObject({ rested: 4 });
  });
  it('[Trigger] DON!! -1: plays this card; not offered with no DON!!', () => {
    const g = damageWith(ID, { costArea: ca(1) });
    g.act({ type: 'trigger', activate: true });
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
    expect(don(g, 'p1').deck).toBe(10);
    const h = damageWith(ID);
    expect(h.isLegal({ type: 'trigger', activate: true, player: 'p1' })).toBe(false);
  });
});
