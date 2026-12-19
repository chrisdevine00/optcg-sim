/**
 * OP02-001 Edward.Newgate (Leader, Red, 6000, 6 Life, {The Four Emperors}/{Whitebeard Pirates}).
 * "[End of Your Turn] Add 1 card from the top of your Life cards to your hand."
 * Rules: the effect is not optional (QA-OP02 card OP02-049 gives the same answer for "must draw
 * whenever possible"); it fires at the end of its controller's turn only; adding Life to hand is
 * not damage, so no [Trigger] is asked.
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import { act, decision } from '../helpers.ts';
import { count, hand, kind, myTurn, SC, SX, side, trash } from './helpers-op02-ind-g1.ts';

function game(p1: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(SX.newgateLeader, SC.c1, { life: [SC.c2, SC.c3, SC.c4, SC.c5], ...p1 }),
    side(SC.croc, SC.mohji),
  );
}

describe('OP02-001 Newgate (Leader): [End of Your Turn] add 1 Life card to hand', () => {
  it('nothing happens before the turn ends', () => {
    const g = game();
    expect(count(g, 'p1', 'life')).toBe(4);
    expect(count(g, 'p1', 'hand')).toBe(0);
  });

  it('happy path: ending the turn moves the top Life card to hand (the card is the top one)', () => {
    const g = game();
    act(g, { type: 'endTurn' });
    expect(count(g, 'p1', 'life')).toBe(3);
    expect(hand(g, 'p1')).toEqual([SC.c2]);
    expect(trash(g, 'p1')).toEqual([]);
  });

  it('it is not optional: no question is put to the player', () => {
    const g = game();
    act(g, { type: 'endTurn' });
    expect(decision(g)?.player).toBe('p2');
    expect(kind(g)).toBe('main');
  });

  it('adds only 1 card, not more, even with 6 Life', () => {
    const g = game({ life: [SC.c1, SC.c1, SC.c1, SC.c1, SC.c1, SC.c1] });
    act(g, { type: 'endTurn' });
    expect(count(g, 'p1', 'life')).toBe(5);
    expect(count(g, 'p1', 'hand')).toBe(1);
  });

  it('existing hand cards are kept (hand grows by exactly 1)', () => {
    const g = game({ hand: [SC.c6, SC.c7] });
    act(g, { type: 'endTurn' });
    expect(hand(g, 'p1').sort()).toEqual([SC.c2, SC.c6, SC.c7].sort());
  });

  it('with 0 Life cards nothing is added and the game goes on', () => {
    const g = game({ life: [] });
    act(g, { type: 'endTurn' });
    expect(count(g, 'p1', 'hand')).toBe(0);
    expect(decision(g)?.player).toBe('p2');
  });

  it('with 1 Life card it takes the last one (0 Life left, not a loss)', () => {
    const g = game({ life: [SC.c3] });
    act(g, { type: 'endTurn' });
    expect(count(g, 'p1', 'life')).toBe(0);
    expect(hand(g, 'p1')).toEqual([SC.c3]);
    expect(decision(g)?.player).toBe('p2');
  });

  it('it does not fire at the end of the opponent’s turn', () => {
    const g = game();
    act(g, { type: 'endTurn' }); // p1's own end: 4 -> 3
    act(g, { type: 'endTurn' }); // p2 ends their turn
    expect(count(g, 'p1', 'life')).toBe(3);
  });

  it('it fires again at the end of each of my turns', () => {
    const g = game();
    act(g, { type: 'endTurn' });
    act(g, { type: 'endTurn' });
    act(g, { type: 'endTurn' }); // p1 turn 5 ends
    expect(count(g, 'p1', 'life')).toBe(2);
  });

  it('a Life card added to hand is not damage: no [Trigger] decision is asked', () => {
    const g = game({ life: ['OP02-021', SC.c2] });
    act(g, { type: 'endTurn' });
    expect(kind(g)).toBe('main');
    expect(hand(g, 'p1')).toEqual(['OP02-021']);
  });
});
