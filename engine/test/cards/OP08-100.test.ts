/** OP08-100 South Bird. */
import { describe, expect, it } from 'vitest';
import { dec, none, pick, play } from './helpers.ts';
import { canPick, ids, mk, V } from './helpers-op08g4.ts';

const ID = 'OP08-100';
const YARD = 'OP05-117'; // [Upper Yard], a Stage

describe('OP08-100 South Bird', () => {
  it('[On Play]: look at 7, play up to 1 [Upper Yard]; the rest go to the bottom', () => {
    const deck = [V.c1, V.c2, YARD, V.c3, V.c4, V.c5, V.c6, V.c7];
    const g = mk({ hand: [ID], deck });
    play(g, ID);
    expect(canPick(g, g.find('p1', 'deck', V.c1))).toBe(false); // only the named card is offered
    pick(g, [g.find('p1', 'deck', YARD)]);
    expect(ids(g, 'p1', 'stage')).toEqual([YARD]);
    // 6 of the 7 looked at go to the bottom in an order; the 8th card stays on top
    while (dec(g)?.kind === 'order') g.act(g.legal().find((a) => a.type === 'order')!);
    const d = g.zone('p1', 'deck').map((c) => c.card);
    expect(d).toHaveLength(7);
    expect(d[0]).toBe(V.c7);
  });

  it('"up to 1": may play nothing, all 7 go to the bottom', () => {
    const deck = [V.c1, V.c2, YARD, V.c3, V.c4, V.c5, V.c6, V.c7];
    const g = mk({ hand: [ID], deck });
    play(g, ID);
    none(g);
    while (dec(g)?.kind === 'order') g.act(g.legal().find((a) => a.type === 'order')!);
    expect(ids(g, 'p1', 'stage')).toEqual([]);
    const d = g.zone('p1', 'deck').map((c) => c.card);
    expect(d).toHaveLength(8);
    expect(d[0]).toBe(V.c7);
  });

  it('an [Upper Yard] beyond the 7th card is not offered', () => {
    const deck = [V.c1, V.c2, V.c3, V.c4, V.c5, V.c6, V.c7, YARD];
    const g = mk({ hand: [ID], deck });
    play(g, ID);
    if (dec(g)?.kind === 'choose') none(g);
    while (dec(g)?.kind === 'order') g.act(g.legal().find((a) => a.type === 'order')!);
    expect(ids(g, 'p1', 'stage')).toEqual([]);
  });

  it('a different Stage is not offered (the name must be [Upper Yard])', () => {
    const deck = [V.c1, 'OP04-096', V.c2, V.c3, V.c4, V.c5, V.c6];
    const g = mk({ hand: [ID], deck });
    play(g, ID);
    expect(canPick(g, g.find('p1', 'deck', 'OP04-096'))).toBe(false);
  });
});
