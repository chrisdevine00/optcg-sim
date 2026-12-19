/** OP05-079 Viola. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, mk, orderAll, pick, play, V } from './helpers-op05g3.ts';

const ID = 'OP05-079';
const start = (p2trash: string[]) => mk({ hand: [ID] }, { trash: p2trash });

describe('OP05-079 Viola', () => {
  it('[On Play]: the opponent places 3 cards from their trash at the bottom of their deck (Q28: they choose)', () => {
    const g = start([V.c1, V.c2, V.c3, V.c4]);
    play(g, ID);
    expectDecision(g, 'choose', 'p2');
    pick(g, [
      g.find('p2', 'trash', V.c1),
      g.find('p2', 'trash', V.c2),
      g.find('p2', 'trash', V.c3),
    ]);
    orderAll(g);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([V.c4]);
    expect(g.zone('p2', 'deck')).toHaveLength(13);
    expect(dec(g)?.kind).toBe('main');
  });
  it('Q28: with fewer than 3 cards they place all of them', () => {
    const g = start([V.c1, V.c2]);
    play(g, ID);
    if (dec(g)?.kind === 'choose')
      pick(g, [g.find('p2', 'trash', V.c1), g.find('p2', 'trash', V.c2)]);
    orderAll(g);
    expect(g.zone('p2', 'trash')).toHaveLength(0);
  });
  it('an empty trash: nothing happens', () => {
    const g = start([]);
    play(g, ID);
    expect(dec(g)?.kind).toBe('main');
  });
  it('your own trash is untouched', () => {
    const g = mk({ hand: [ID], trash: [V.c1, V.c2, V.c3] }, { trash: [V.c4, V.c5, V.c6] });
    play(g, ID);
    orderAll(g); // exactly 3 in the trash: no choice, only the order
    expect(g.zone('p1', 'trash')).toHaveLength(3);
  });
});
