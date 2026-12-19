/** OP05-074 Eustass"Captain"Kid. */
import { describe, expect, it } from 'vitest';
import {
  addMost,
  BLUE,
  ca,
  canBlockWith,
  don,
  game,
  p2Attacks,
  PLAIN_PURPLE,
  returnNow,
  V,
} from './helpers-op05g3.ts';

const ID = 'OP05-074';
const turn = (extra = {}) =>
  game(
    { leader: PLAIN_PURPLE, characters: [ID, BLUE], costArea: ca(4) },
    { leader: PLAIN_PURPLE, characters: [V.c3] },
    extra,
  );

describe('OP05-074 Eustass"Captain"Kid', () => {
  it('[Blocker]: may block', () => {
    const g = p2Attacks({ leader: 'ST01-001', characters: [ID] }, V.c4, [V.c4]);
    expect(canBlockWith(g, g.find('p1', 'characters', ID))).toBe(true);
  });
  it('[Your Turn] a DON!! returned to the DON!! deck: adds 1 DON!! active', () => {
    const g = turn();
    returnNow(g, BLUE, 1);
    addMost(g);
    expect(don(g, 'p1')).toMatchObject({ active: 4, rested: 0, deck: 6 }); // 4 - 1 + 1
  });
  it('"up to 1": may add none', () => {
    const g = turn();
    returnNow(g, BLUE, 1);
    g.act({ type: 'pick', choice: { option: '0' } });
    expect(don(g, 'p1')).toMatchObject({ active: 3, deck: 7 });
  });
  it('once per turn: a second return adds nothing more', () => {
    const g = turn();
    returnNow(g, BLUE, 1);
    addMost(g);
    returnNow(g, BLUE, 1);
    expect(don(g, 'p1')).toMatchObject({ active: 3, deck: 7 });
  });
});
