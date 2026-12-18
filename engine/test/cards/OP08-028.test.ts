/** OP08-028 Nekomamushi. */
import { describe, expect, it } from 'vitest';
import { play, V } from './helpers.ts';
import { mk, RED, rested } from './helpers-op08g2.ts';
import { canHit } from './helpers-a09g1.ts';

const ID = 'OP08-028';
const board = (p2: Parameters<typeof mk>[2]) => {
  const g = mk(RED, { hand: [ID] }, p2);
  play(g, ID);
  return g;
};
const rush = (g: ReturnType<typeof board>) =>
  canHit(g, g.find('p1', 'characters', ID), g.leader('p2'));

describe('OP08-028 Nekomamushi', () => {
  it('[On Play]: with 7 or more rested cards on the opponent side, gains [Rush] this turn', () => {
    const g = board({ costArea: { active: 0, rested: 7 } });
    expect(rush(g)).toBe(true);
  });

  it('6 rested cards are not enough', () => {
    const g = board({ costArea: { active: 1, rested: 6 } });
    expect(rush(g)).toBe(false);
  });

  it('R3: rested Characters and rested DON!! are counted together', () => {
    const g = board({
      costArea: { active: 2, rested: 3 },
      characters: [rested(V.c1), rested(V.c2), rested(V.c3), rested(V.c4), V.c5],
    });
    expect(rush(g)).toBe(true); // 4 rested Characters + 3 rested DON!! = 7
  });

  it('active cards are not counted', () => {
    const g = board({ costArea: { active: 7, rested: 0 }, characters: [V.c1, V.c2] });
    expect(rush(g)).toBe(false);
  });

  it('the Rush lasts only this turn', () => {
    const g = board({ costArea: { active: 0, rested: 7 } });
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    expect(rush(g)).toBe(true); // it is no longer summoning sick on the next turn
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(false);
  });
});
