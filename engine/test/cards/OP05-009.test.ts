/** OP05-009 Toh-Toh. */
import { describe, expect, it } from 'vitest';
import { hand, play, V } from './helpers.ts';
import { mk, shrinkLeader } from './helpers-a09g1.ts';

const ID = 'OP05-009';
const start = (shrink: number) => {
  const g = mk({ hand: [ID], deck: [V.c2, V.c3] });
  if (shrink) shrinkLeader(g, 'p1', shrink);
  play(g, ID);
  return g;
};

describe('OP05-009 Toh-Toh', () => {
  it('[On Play]: draws 1 card when your Leader has exactly 0 power', () => {
    const g = start(5000);
    expect(hand(g, 'p1')).toEqual([V.c2]);
  });

  it('draws when the Leader is below 0 (current power, not floored)', () => {
    expect(hand(start(6000), 'p1')).toEqual([V.c2]);
  });

  it('boundary: a Leader at 1000 power draws nothing', () => {
    expect(hand(start(4000), 'p1')).toEqual([]);
  });

  it('a Leader at full power draws nothing', () => {
    const g = start(0);
    expect(hand(g, 'p1')).toEqual([]);
    expect(g.zone('p1', 'deck')).toHaveLength(2);
  });

  it("only your own Leader counts: the opponent's Leader at 0 does not", () => {
    const g = mk({ hand: [ID], deck: [V.c2] });
    shrinkLeader(g, 'p2', 5000);
    play(g, ID);
    expect(hand(g, 'p1')).toEqual([]);
  });
});
