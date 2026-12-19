/**
 * OP04-040 Queen (Leader, Blue/Yellow, 5000, 4 Life, {Animal Kingdom Pirates}).
 * "[DON!! x1] [When Attacking] If you have a total of 4 or less cards in your Life area and hand,
 * draw 1 card. If you have a Character with a cost of 8 or more, you may add up to 1 card from the
 * top of your deck to the top of your Life cards instead of drawing 1 card."
 * Q&A (QA-OP04): with 4 or less and a cost 8+ Character, I may draw 1 without adding a Life card (Yes).
 * Scenery: OP12-005 Shiki (Red, cost 8, 10000, vanilla), OP02-020 LittleOars Jr. (cost 7, vanilla).
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import {
  accept,
  act,
  count,
  deckOf,
  decision,
  kind,
  myTurn,
  optionLabels,
  pickLabel,
  placed,
  SC,
  side,
  times,
  trash,
} from './helpers-op04-ind-g1.ts';

const QUEEN = 'OP04-040';

/** Queen with 1 DON!! given attacks the opponent's Leader. Total of Life + hand is 3 by default. */
function game(p1: Partial<PlayerSpec> = {}, withDon = 1) {
  const g = myTurn(
    side(withDon ? (placed(QUEEN, { don: withDon }) as never) : QUEEN, SC.c1, {
      hand: [SC.gordon],
      life: times(2, SC.c2),
      deck: [SC.c3, SC.c4, SC.c5, SC.c6],
      costArea: { active: 3, rested: 0 },
      ...p1,
    }),
    side(SC.croc, SC.mohji),
  );
  act(g, { type: 'attack', attacker: g.leader('p1'), target: g.leader('p2') });
  return g;
}
const life = (g: ReturnType<typeof game>) => g.zone('p1', 'life').map((c) => c.card);

describe('OP04-040 Queen: [DON!! x1][When Attacking] draw 1 if Life + hand <= 4, or add to Life with a cost 8+ Character', () => {
  it('happy path: with 3 cards in Life and hand and no cost 8 Character, it draws 1', () => {
    const g = game();
    expect(count(g, 'p1', 'hand')).toBe(2);
    expect(deckOf(g, 'p1')[0]).toBe(SC.c4);
    expect(life(g)).toHaveLength(2);
    expect(kind(g)).toBe('block');
  });

  it('the boundary: exactly 4 in Life and hand (1 hand + 3 Life) still draws', () => {
    const g = game({ life: times(3, SC.c2) });
    expect(count(g, 'p1', 'hand')).toBe(2);
  });

  it('5 cards in Life and hand: nothing is drawn', () => {
    const g = game({ hand: times(2, SC.gordon), life: times(3, SC.c2) });
    expect(count(g, 'p1', 'hand')).toBe(2);
    expect(life(g)).toHaveLength(3);
    expect(deckOf(g, 'p1')[0]).toBe(SC.c3);
  });

  it('[DON!! x1]: with no DON!! given to the Leader nothing happens', () => {
    const g = game({}, 0);
    expect(count(g, 'p1', 'hand')).toBe(1);
    expect(deckOf(g, 'p1')[0]).toBe(SC.c3);
  });

  it('with a cost 8 Character the player is offered a choice between drawing and adding to Life', () => {
    const g = game({ characters: [SC.c8] });
    expect(kind(g)).toBe('choose');
    const labels = optionLabels(g).join(' | ');
    expect(labels).toMatch(/Draw/i);
    expect(labels).toMatch(/Life/i);
  });

  it('cost 8 Character, add to Life: the top card of the deck goes on top of Life and no card is drawn', () => {
    const g = game({ characters: [SC.c8] });
    pickLabel(g, /Life/i);
    if (kind(g) === 'optional') accept(g); // the engine then asks to confirm the add
    expect(life(g)).toEqual([SC.c3, SC.c2, SC.c2]);
    expect(count(g, 'p1', 'hand')).toBe(1);
    expect(deckOf(g, 'p1')[0]).toBe(SC.c4);
    expect(kind(g)).toBe('block');
  });

  it('Q&A: with a cost 8 Character I may still draw 1 without adding to Life', () => {
    const g = game({ characters: [SC.c8] });
    pickLabel(g, /Draw/i);
    expect(count(g, 'p1', 'hand')).toBe(2);
    expect(life(g)).toEqual([SC.c2, SC.c2]);
    expect(deckOf(g, 'p1')[0]).toBe(SC.c4);
  });

  it('a cost 7 Character is not enough: it only draws (no choice)', () => {
    const g = game({ characters: [SC.c7] });
    expect(kind(g)).toBe('block');
    expect(count(g, 'p1', 'hand')).toBe(2);
    expect(life(g)).toHaveLength(2);
  });

  it('with a cost 8 Character but 5 in Life and hand, neither draw nor add happens', () => {
    const g = game({ characters: [SC.c8], hand: times(2, SC.gordon), life: times(3, SC.c2) });
    expect(kind(g)).toBe('block');
    expect(count(g, 'p1', 'hand')).toBe(2);
    expect(life(g)).toHaveLength(3);
    expect(deckOf(g, 'p1')[0]).toBe(SC.c3);
    expect(trash(g, 'p1')).toEqual([]);
    void decision;
  });
});
