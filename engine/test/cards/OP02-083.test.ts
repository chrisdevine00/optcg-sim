/** OP02-083 Hannyabal. */
import { describe, expect, it } from 'vitest';
import { BLUE, hand, none, play, V } from './helpers.ts';
import { candidates, choose, finishOrder, mk } from './helpers-op08g2.ts';

const ID = 'OP02-083';
const ID_BLUE = 'OP02-053'; // blue {Impel Down}
const PURPLE_ID = V.c1; // OP02-084, purple {Impel Down}
const PURPLE_ID_2 = 'OP02-088';
const LEADER = 'ST04-001';
const board = (deck: string[]) => mk(LEADER, { hand: [ID], deck });

describe('OP02-083 Hannyabal', () => {
  it('[On Play]: looks at 5, takes a purple {Impel Down} card, the rest go to the bottom', () => {
    const g = board([BLUE, PURPLE_ID, ID_BLUE, PURPLE_ID_2, V.c2, V.c3, V.c4]);
    play(g, ID);
    expect(candidates(g).sort()).toEqual(
      [g.find('p1', 'deck', PURPLE_ID), g.find('p1', 'deck', PURPLE_ID_2)].sort(),
    );
    choose(g, g.find('p1', 'deck', PURPLE_ID_2));
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([PURPLE_ID_2]);
    expect(g.zone('p1', 'deck')[0]!.card).toBe(V.c3); // the 6th card was not looked at
    expect(g.zone('p1', 'deck')).toHaveLength(6);
  });

  it('a blue {Impel Down} card, a non-{Impel Down} purple card and another [Hannyabal] are not offered', () => {
    const g = board([ID_BLUE, V.c2, ID, BLUE, V.c3]);
    play(g, ID);
    expect(candidates(g)).toEqual([]);
  });

  it('the 5th card can be taken, the 6th cannot', () => {
    const g = board([BLUE, BLUE, BLUE, BLUE, PURPLE_ID, PURPLE_ID_2]);
    play(g, ID);
    expect(candidates(g)).toEqual([g.find('p1', 'deck', PURPLE_ID)]);
  });

  it('"up to 1": may add nothing', () => {
    const g = board([PURPLE_ID, BLUE, BLUE, BLUE, BLUE]);
    play(g, ID);
    none(g);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(g.zone('p1', 'deck')).toHaveLength(5);
  });
});
