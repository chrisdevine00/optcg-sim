/**
 * OP06-065 Vinsmoke Niji (Character, Purple, cost 5, 6000, Counter +1000, {The Vinsmoke Family}/
 * {GERMA 66}).
 *
 * Card text: "[On Play] If the number of DON!! cards on your field is equal to or less than the
 * number on your opponent's field, choose one:
 * - K.O. up to 1 of your opponent's Characters with a cost of 2 or less.
 * - Return up to 1 of your opponent's Characters with a cost of 4 or less to the owner's hand."
 *
 * Rules: the condition is checked on resolution; exactly one mode is chosen; each mode's target is
 * "up to 1". Q&A (OP06-065): the second mode may return a Character with a cost of 2 or less.
 */
import { describe, expect, it } from 'vitest';
import {
  chars,
  choiceCards,
  drive,
  hand,
  kind,
  pickMode,
  playCard,
  start,
  trash,
  V,
} from './helpers-op06-ind-g3.ts';

const ID = 'OP06-065';

function game(opp?: { active: number; rested: number }) {
  return start({
    p1: { hand: [ID] },
    p2: { characters: [V.c1, V.c2, V.c3, V.c4, V.c5] },
    oppDon: opp,
  });
}

describe('OP06-065 Vinsmoke Niji: [On Play] condition, then K.O. (cost 2 or less) or bounce (cost 4 or less)', () => {
  it("K.O. mode: a cost-2 Character is K.O.'d (to the opponent's trash)", () => {
    const g = game();
    playCard(g, ID);
    pickMode(g, /K\.?O/i);
    drive(g, { targets: [V.c2] });
    expect(trash(g, 'p2')).toEqual([V.c2]);
    expect(chars(g, 'p2')).toHaveLength(4);
  });

  it('K.O. mode offers only cost 2 or less (cost 1 and 2), not cost 3, 4 or 5', () => {
    const g = game();
    playCard(g, ID);
    pickMode(g, /K\.?O/i);
    expect(kind(g)).toBe('choose');
    expect(choiceCards(g).sort()).toEqual([V.c1, V.c2].sort());
  });

  it('bounce mode offers only cost 4 or less, not cost 5', () => {
    const g = game();
    playCard(g, ID);
    pickMode(g, /hand/i);
    expect(choiceCards(g).sort()).toEqual([V.c1, V.c2, V.c3, V.c4].sort());
  });

  it("bounce mode returns a cost-4 Character to its owner's hand", () => {
    const g = game();
    playCard(g, ID);
    pickMode(g, /hand/i);
    drive(g, { targets: [V.c4] });
    expect(hand(g, 'p2')).toEqual([V.c4]);
    expect(chars(g, 'p2')).not.toContain(V.c4);
    expect(trash(g, 'p2')).toEqual([]);
  });

  it('Q&A: the bounce mode may return a Character with a cost of 2 or less', () => {
    const g = game();
    playCard(g, ID);
    pickMode(g, /hand/i);
    drive(g, { targets: [V.c2] });
    expect(hand(g, 'p2')).toEqual([V.c2]);
  });

  it('only one mode is used: after the K.O. nothing is also returned to hand', () => {
    const g = game();
    playCard(g, ID);
    pickMode(g, /K\.?O/i);
    drive(g, { targets: [V.c1, V.c4] });
    expect(trash(g, 'p2')).toEqual([V.c1]);
    expect(hand(g, 'p2')).toEqual([]);
    expect(kind(g)).toBe('main');
  });

  it('"up to 1": a mode may be chosen and its target left empty', () => {
    const g = game();
    playCard(g, ID);
    pickMode(g, /K\.?O/i);
    drive(g, { targets: [] });
    expect(chars(g, 'p2')).toHaveLength(5);
  });

  it('only opponent Characters are targets: my own cost-1 Character is not offered', () => {
    const g = start({ p1: { hand: [ID], characters: [V.c1] }, p2: { characters: [V.c2] } });
    playCard(g, ID);
    pickMode(g, /K\.?O/i);
    expect(choiceCards(g)).toEqual([V.c2]);
  });

  it('more DON!! than the opponent (10 v 5): no mode is offered and nothing happens', () => {
    const g = game({ active: 5, rested: 0 });
    playCard(g, ID);
    expect(kind(g)).toBe('main');
    expect(chars(g, 'p2')).toHaveLength(5);
  });

  it('fewer DON!! than the opponent (9 v 10) still satisfies the condition', () => {
    const g = start({
      p1: { hand: [ID] },
      p2: { characters: [V.c1] },
      mineDon: { active: 9, rested: 0 },
    });
    playCard(g, ID);
    pickMode(g, /K\.?O/i);
    drive(g, { targets: [V.c1] });
    expect(trash(g, 'p2')).toEqual([V.c1]);
  });
});
