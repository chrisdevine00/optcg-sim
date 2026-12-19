/** OP02-051 Emporio.Ivankov. */
import { describe, expect, it } from 'vitest';
import { BLUE, expectDecision, hand, none, play, trash, V } from './helpers.ts';
import { canPick, choose, mk, RED } from './helpers-op08g2.ts';

const ID = 'OP02-051';
const CROC = 'OP02-053'; // blue {Impel Down}, cost 5, vanilla
const SPHINX = 'OP02-088'; // purple {Impel Down}, cost 4, vanilla
const JINBE7 = 'OP17-051'; // blue {Impel Down}, cost 7, vanilla
const start = (handCards: string[]) => mk(RED, { hand: [ID, ...handCards] });

describe('OP02-051 Emporio.Ivankov', () => {
  it('[On Play]: draws until you have 3 cards, then plays a blue {Impel Down} Character with a cost of 6 or less (Q35)', () => {
    const g = start([CROC, V.c1]);
    play(g, ID);
    expect(hand(g, 'p1')).toHaveLength(3); // 2 in hand, drew 1
    expect(canPick(g, g.find('p1', 'hand', CROC))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', V.c1))).toBe(false);
    choose(g, g.find('p1', 'hand', CROC));
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID, CROC]);
    expect(hand(g, 'p1')).toHaveLength(2);
  });

  it('with 0 cards in hand it draws 3 (the draw is mandatory, Q37)', () => {
    const g = start([]);
    play(g, ID);
    expect(hand(g, 'p1')).toEqual([BLUE, BLUE, BLUE]);
    none(g);
  });

  it('with 4 or more cards in hand nothing is drawn and nothing is trashed (Q36)', () => {
    const g = start([CROC, V.c1, V.c2, V.c3]);
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    expect(hand(g, 'p1')).toHaveLength(4);
    choose(g, g.find('p1', 'hand', CROC));
    expect(trash(g, 'p1')).toEqual([]);
    expect(hand(g, 'p1')).toHaveLength(3);
  });

  it('only blue {Impel Down} Characters with a cost of 6 or less are candidates; "up to 1" may play nothing', () => {
    const g = start([SPHINX, JINBE7, V.c1]);
    play(g, ID);
    expect(canPick(g, g.find('p1', 'hand', SPHINX))).toBe(false); // purple
    expect(canPick(g, g.find('p1', 'hand', JINBE7))).toBe(false); // cost 7
    none(g);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
  });
});
