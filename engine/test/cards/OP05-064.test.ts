/** OP05-064 Killer. */
import { describe, expect, it } from 'vitest';
import { BLUE, canPick, hand, mk, pick, play, V } from './helpers-op05g3.ts';

const ID = 'OP05-064';
/** {Kid Pirates}: OP05-074 (Kid), and another [Killer]. */
const KID = 'OP05-074';
const deck = [V.c1, KID, ID, V.c2, V.c3, V.c4, V.c5];

describe('OP05-064 Killer', () => {
  it('[On Play]: looks at 5, takes a {Kid Pirates} card to hand and bottoms the rest', () => {
    const g = mk({ hand: [ID], deck });
    play(g, ID);
    expect(canPick(g, g.find('p1', 'deck', KID))).toBe(true);
    pick(g, [g.find('p1', 'deck', KID)]);
    expect(hand(g, 'p1')).toEqual([KID]);
  });
  it('another [Killer] is not a candidate', () => {
    const g = mk({ hand: [ID], deck });
    play(g, ID);
    expect(canPick(g, g.find('p1', 'deck', ID))).toBe(false);
  });
  it('only the top 5 are looked at: a {Kid Pirates} card at position 6 is not reachable', () => {
    const g = mk({ hand: [ID], deck: [V.c1, V.c2, V.c3, V.c4, V.c5, KID] });
    play(g, ID);
    g.act({ type: 'done' });
    expect(hand(g, 'p1')).toEqual([]);
  });
  it('"up to 1": may take nothing, then the 5 go to the bottom', () => {
    const g = mk({ hand: [ID], deck });
    play(g, ID);
    g.act({ type: 'done' });
    expect(hand(g, 'p1')).toEqual([]);
    expect(g.zone('p1', 'deck')).toHaveLength(7);
  });
  it('a non-{Kid Pirates} card cannot be taken', () => {
    const g = mk({ hand: [ID], deck: [BLUE, BLUE, V.c1, V.c2, V.c3] });
    play(g, ID);
    expect(g.legal().some((a) => a.type === 'pick')).toBe(false);
  });
});
