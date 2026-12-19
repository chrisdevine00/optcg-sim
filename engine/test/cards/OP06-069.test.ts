/** OP06-069 Vinsmoke Reiju (cost 4). */
import { describe, expect, it } from 'vitest';
import { dec, play, times } from './helpers.ts';
import { dn, mk, V } from './helpers-op06g3.ts';

const ID = 'OP06-069';
const start = (mine: number, theirs: number, others: number) =>
  mk({ hand: [ID, ...times(others, V.c1)], costArea: dn(mine) }, { costArea: dn(theirs) });
const handSize = (g: ReturnType<typeof start>) => g.zone('p1', 'hand').length;

describe('OP06-069 Vinsmoke Reiju', () => {
  it('[On Play] with no more DON!! than the opponent and 5 or less cards in hand: draws 2', () => {
    const g = start(5, 5, 5);
    play(g, ID);
    expect(handSize(g)).toBe(7);
  });

  it('4 cards left in hand also draws 2', () => {
    const g = start(4, 5, 4);
    play(g, ID);
    expect(handSize(g)).toBe(6);
  });

  it('with 6 cards left in hand it draws nothing', () => {
    const g = start(5, 5, 6);
    play(g, ID);
    expect(handSize(g)).toBe(6);
    expect(dec(g)?.kind).toBe('main');
  });

  it('with more DON!! than the opponent it draws nothing', () => {
    const g = start(6, 5, 2);
    play(g, ID);
    expect(handSize(g)).toBe(2);
  });

  it('the hand size is read after this card has left the hand (5 others in hand: 5 qualifies)', () => {
    const g = start(5, 5, 5);
    expect(handSize(g)).toBe(6);
    play(g, ID);
    expect(handSize(g)).toBe(7);
  });
});
