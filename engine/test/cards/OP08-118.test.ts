/** OP08-118 Silvers Rayleigh. */
import { describe, expect, it } from 'vitest';
import { expectDecision, none, pick, play, V } from './helpers.ts';
import { canPick, ids, mk } from './helpers-op08g1.ts';

const ID = 'OP08-118';
const start = (opp: string[]) => mk({ hand: [ID] }, { characters: opp });

describe('OP08-118 Silvers Rayleigh', () => {
  it('[On Play]: -3000 on one Character, -2000 on another, then K.O. up to 1 with 3000 power or less', () => {
    const g = start([V.c6, V.c4, V.c1]);
    play(g, ID);
    const big = g.find('p2', 'characters', V.c6);
    const mid = g.find('p2', 'characters', V.c4);
    pick(g, [big]);
    expect(canPick(g, big)).toBe(false); // a different card gets the -2000
    pick(g, [mid]);
    expect(g.power(big)).toBe(8000 - 3000);
    expect(g.power(mid)).toBe(6000 - 2000);
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c6, V.c4]);
  });

  it('the K.O. may take a third card or one of the lowered ones (QA-OP08 Q25: three different cards allowed)', () => {
    const g = start([V.c3, V.c2, V.c1]); // 5000, 4000, 3000
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c3)]); // 5000 -> 2000
    pick(g, [g.find('p2', 'characters', V.c2)]); // 4000 -> 2000
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c2, V.c1]);
  });

  it('the power lowering lasts until the end of the opponent next turn', () => {
    const g = start([V.c6, V.c4]);
    play(g, ID);
    const big = g.find('p2', 'characters', V.c6);
    pick(g, [big]);
    pick(g, [g.find('p2', 'characters', V.c4)]); // nothing is left at 3000 or less: no K.O. prompt
    g.act({ type: 'endTurn' });
    expect(g.power(big)).toBe(5000); // still lowered during the opponent's turn
  });

  it('"up to": every part may be declined; a Character above 3000 is not K.O.\'d', () => {
    const g = start([V.c6]);
    play(g, ID);
    none(g);
    none(g);
    // no Character is at 3000 or less, so there is nothing to K.O.
    expectDecision(g, 'main', 'p1');
    expect(ids(g, 'p2', 'characters')).toEqual([V.c6]);
  });
});
