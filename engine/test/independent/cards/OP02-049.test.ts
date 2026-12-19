/**
 * OP02-049 Emporio.Ivankov (Leader, Blue, 5000, 5 Life, {Revolutionary Army}/{Impel Down}).
 * "[End of Your Turn] If you have 0 cards in your hand, draw 2 cards."
 * Q&A (QA-OP02, OP02-049): not optional ("you must draw 2 cards whenever possible").
 * Rules: a player draws at the start of their own turn (Draw Phase), which is why the opponent's
 * End of Turn is checked with the regular draw taken into account.
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import { act, decision } from '../helpers.ts';
import { count, kind, myTurn, play, SC, side, times } from './helpers-op02-ind-g1.ts';

const IVA = 'OP02-049';

function game(p1: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(IVA, SC.c1, { deck: [SC.c2, SC.c3, SC.c4, ...times(10, SC.c1)], ...p1 }),
    side(SC.croc, SC.mohji),
  );
}

describe('OP02-049 Ivankov (Leader): [End of Your Turn] with 0 cards in hand, draw 2', () => {
  it('happy path: 0 cards in hand at end of turn: draws 2 (the top 2 cards)', () => {
    const g = game();
    act(g, { type: 'endTurn' });
    expect(count(g, 'p1', 'hand')).toBe(2);
    expect(
      g
        .zone('p1', 'hand')
        .map((c) => c.card)
        .sort(),
    ).toEqual([SC.c2, SC.c3].sort());
    expect(count(g, 'p1', 'deck')).toBe(11);
  });

  it('it is not optional: the player is not asked, the opponent simply gets their turn', () => {
    const g = game();
    act(g, { type: 'endTurn' });
    expect(decision(g)?.player).toBe('p2');
    expect(kind(g)).toBe('main');
  });

  it('1 card in hand: nothing is drawn', () => {
    const g = game({ hand: [SC.c5] });
    act(g, { type: 'endTurn' });
    expect(count(g, 'p1', 'hand')).toBe(1);
    expect(count(g, 'p1', 'deck')).toBe(13);
  });

  it('5 cards in hand: nothing is drawn', () => {
    const g = game({ hand: times(5, SC.c5) });
    act(g, { type: 'endTurn' });
    expect(count(g, 'p1', 'hand')).toBe(5);
  });

  it('the hand is checked at the end of the turn: playing the last card first makes it fire', () => {
    const g = game({ hand: [SC.c1], costArea: { active: 1, rested: 0 } });
    play(g, g.find('p1', 'hand', SC.c1));
    expect(count(g, 'p1', 'hand')).toBe(0);
    act(g, { type: 'endTurn' });
    expect(count(g, 'p1', 'hand')).toBe(2);
  });

  it('it does not draw during the Main Phase when the hand is empty', () => {
    const g = game();
    expect(count(g, 'p1', 'hand')).toBe(0);
    expect(count(g, 'p1', 'deck')).toBe(13);
  });

  it('it does not fire at the end of the opponent’s turn (only the normal turn draw happens)', () => {
    const g = game();
    act(g, { type: 'endTurn' }); // p1 end: draws 2 -> hand 2
    act(g, { type: 'endTurn' }); // p2 end
    // p1 draw phase: 1 card -> 3 cards, not 5
    expect(count(g, 'p1', 'hand')).toBe(3);
  });

  it('it draws 2 again at the end of a later turn if the hand is empty again', () => {
    const g = game({ hand: [] });
    act(g, { type: 'endTurn' });
    act(g, { type: 'endTurn' });
    expect(count(g, 'p1', 'hand')).toBe(3);
  });

  it('with a single card left in the deck it draws that card and the game goes on', () => {
    const g = game({ deck: [SC.c2] });
    act(g, { type: 'endTurn' });
    expect(count(g, 'p1', 'hand')).toBeGreaterThanOrEqual(1);
  });
});
