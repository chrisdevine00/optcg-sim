/** OP04-034 Lao.G. */
import { describe, expect, it } from 'vitest';
import {
  at,
  canPick,
  dec,
  expectDecision,
  mk,
  none,
  option,
  pick,
  rested,
  trash,
  V,
  type Chars,
} from './helpers-op04g2.ts';

const ID = 'OP04-034';
const DELLINGER = 'OP04-029'; // [End of Your Turn] Set up to 1 of your DON!! cards as active.

describe('OP04-034 Lao.G', () => {
  const start = (active: number, p2chars: Chars) =>
    mk({ characters: [ID], costArea: { active, rested: 10 - active } }, { characters: p2chars });

  it('[End of Your Turn] with 3 or more active DON!!: K.O.s a rested opposing Character with a cost of 3 or less (3 yes, 4 no, active no)', () => {
    const g = start(3, [rested(V.c3), rested(V.c4), V.c1, rested(V.c1)]);
    g.act({ type: 'endTurn' });
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, at(g, 'p2', 'characters', V.c3))).toBe(true);
    expect(canPick(g, at(g, 'p2', 'characters', V.c4))).toBe(false); // cost 4
    expect(canPick(g, g.zone('p2', 'characters').find((c) => !c.rested)!.instance)).toBe(false);
    pick(g, [at(g, 'p2', 'characters', V.c3)]);
    expect(trash(g, 'p2')).toEqual([V.c3]);
  });

  it('"up to 1": may K.O. nothing', () => {
    const g = start(5, [rested(V.c3)]);
    g.act({ type: 'endTurn' });
    none(g);
    expect(trash(g, 'p2')).toEqual([]);
  });

  it('must not fire with only 2 active DON!!', () => {
    const g = start(2, [rested(V.c3)]);
    g.act({ type: 'endTurn' });
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p2' });
    expect(trash(g, 'p2')).toEqual([]);
  });

  it('Q25: DON!! set active by another [End of Your Turn] effect count (2 active + Dellinger = 3)', () => {
    const mkBoth = () =>
      mk(
        { characters: [ID, DELLINGER], costArea: { active: 2, rested: 8 } },
        { characters: [rested(V.c3)] },
      );
    const g = mkBoth();
    g.act({ type: 'endTurn' });
    expectDecision(g, 'order', 'p1');
    g.act({ type: 'order', first: `${at(g, 'p1', 'characters', DELLINGER)}#end-of-turn` });
    option(g, '1');
    expectDecision(g, 'choose', 'p1');
    pick(g, [at(g, 'p2', 'characters', V.c3)]);
    expect(trash(g, 'p2')).toEqual([V.c3]);
    // Lao.G first: only 2 active DON!! when it resolves, so nothing is K.O.'d.
    const h = mkBoth();
    h.act({ type: 'endTurn' });
    h.act({ type: 'order', first: `${at(h, 'p1', 'characters', ID)}#end-of-turn` });
    if (dec(h)?.kind === 'choose' && !canPick(h, at(h, 'p2', 'characters', V.c3))) option(h, '1');
    expect(trash(h, 'p2')).toEqual([]);
  });
});
