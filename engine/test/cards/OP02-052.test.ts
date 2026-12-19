/** OP02-052 Cabaji. */
import { describe, expect, it } from 'vitest';
import { BLUE, expectDecision, hand, pick, play, trash, V } from './helpers.ts';
import { mk, RED } from './helpers-op08g2.ts';

const ID = 'OP02-052';
const MOHJI = 'OP02-060'; // blue [Mohji], vanilla

describe('OP02-052 Cabaji', () => {
  it('[On Play]: with [Mohji] draws 2 cards, then trashes 1 card from the hand', () => {
    const g = mk(RED, { hand: [ID, V.c1], characters: [MOHJI] });
    play(g, ID);
    expect(hand(g, 'p1')).toEqual([V.c1, BLUE, BLUE]);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(hand(g, 'p1')).toEqual([BLUE, BLUE]);
    expect(trash(g, 'p1')).toEqual([V.c1]);
  });

  it('the trash may be one of the drawn cards', () => {
    const g = mk(RED, { hand: [ID], characters: [MOHJI] });
    play(g, ID);
    pick(g, [g.find('p1', 'hand', BLUE, 0)]);
    expect(hand(g, 'p1')).toHaveLength(1);
    expect(trash(g, 'p1')).toEqual([BLUE]);
  });

  it('without [Mohji] nothing is drawn or trashed', () => {
    const g = mk(RED, { hand: [ID, V.c1], characters: [V.c2] });
    play(g, ID);
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(trash(g, 'p1')).toEqual([]);
    expectDecision(g, 'main', 'p1');
  });
});
