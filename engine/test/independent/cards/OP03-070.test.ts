/**
 * OP03-070 Monkey.D.Luffy (Purple Character, cost 6, 7000, {Straw Hat Crew}{Water Seven}).
 * "[On Play] DON!! −1 (You may return the specified number of DON!! cards from your field to your
 * DON!! deck.) You may trash 1 Character card with a cost of 5 from your hand: This Character gains
 * [Rush] during this turn."
 * Q&A (QA-OP03): the trashed Character must have a cost of exactly 5 (a cost 4 or less is not allowed).
 * Scenery (vanilla): OP01-107 Babanuki (Purple, cost 5), OP01-103 Apoo (cost 4), OP01-110 Fukurokuju
 * (cost 6), OP02-077 Solitaire (cost 3), EB01-039 (Event, cost 5).
 */
import { describe, expect, it } from 'vitest';
import { canAttack, play } from '../helpers.ts';
import {
  chars,
  donOf,
  drive,
  hand,
  kind,
  mine,
  SC3,
  strike,
  trash,
} from './helpers-op03-ind-g4.ts';

const LUFFY = 'OP03-070';

function game(handExtra: string[], p2: object = {}) {
  const g = mine({ hand: [LUFFY, ...handExtra] }, p2);
  play(g, g.find('p1', 'hand', LUFFY));
  return g;
}
const luffyCanAttack = (g: ReturnType<typeof game>) =>
  canAttack(g, g.find('p1', 'characters', LUFFY), g.leader('p2'));

describe('OP03-070 Monkey.D.Luffy: [On Play] DON!! −1, trash a cost-5 Character: gains [Rush]', () => {
  it('without the effect it has no [Rush]: it cannot attack the turn it is played', () => {
    const g = game([SC3.babanuki5]);
    drive(g, 'p1', { yes: false });
    expect(luffyCanAttack(g)).toBe(false);
  });

  it('trashing a cost-5 Character from hand gives [Rush]: it can attack the Leader this turn', () => {
    const g = game([SC3.babanuki5]);
    drive(g, 'p1');
    expect(kind(g)).toBe('main');
    expect(trash(g)).toEqual([SC3.babanuki5]);
    expect(hand(g)).toEqual([]);
    expect(luffyCanAttack(g)).toBe(true);
  });

  it('DON!! −1 is paid: one DON!! goes back to the DON!! deck', () => {
    const g = game([SC3.babanuki5]);
    const before = donOf(g, 'p1');
    drive(g, 'p1');
    const after = donOf(g, 'p1');
    expect(after.deck).toBe(before.deck + 1);
    expect(after.active + after.rested + after.given).toBe(
      before.active + before.rested + before.given - 1,
    );
  });

  it('QA-OP03: a Character with a cost of 4 (Apoo) cannot be trashed for it: no [Rush]', () => {
    const g = game([SC3.apoo4]);
    drive(g, 'p1');
    expect(trash(g)).toEqual([]);
    expect(hand(g)).toEqual([SC3.apoo4]);
    expect(luffyCanAttack(g)).toBe(false);
  });

  it('a Character with a cost of 6 (more than 5) cannot be trashed for it either', () => {
    const g = game([SC3.fukurokuju6]);
    drive(g, 'p1');
    expect(trash(g)).toEqual([]);
    expect(luffyCanAttack(g)).toBe(false);
  });

  it('an Event with a cost of 5 is not a "Character card": it cannot be trashed for it', () => {
    const g = game(['EB01-039']);
    drive(g, 'p1');
    expect(hand(g)).toEqual(['EB01-039']);
    expect(luffyCanAttack(g)).toBe(false);
  });

  it('with two cost-5 Characters in hand exactly 1 is trashed', () => {
    const g = game([SC3.babanuki5, SC3.kalifa5]);
    drive(g, 'p1', { want: [] });
    expect(trash(g)).toHaveLength(1);
    expect(hand(g)).toHaveLength(1);
  });

  it('a Rush Luffy attacks the Leader (7000 against 5000) and the opponent loses a Life card', () => {
    const g = game([SC3.babanuki5]);
    drive(g, 'p1');
    strike(g, g.find('p1', 'characters', LUFFY), g.leader('p2'));
    expect(g.life('p2')).toBe(3);
    expect(chars(g)).toEqual([LUFFY]);
  });

  // CR 8-3-1, 8-3-1-3: the one colon follows "from your hand", so "DON!! -1" and the trash are a single
  // activation cost; a cost that cannot be paid in full cannot be paid at all. With no cost-5
  // Character in hand the DON!! -1 is not paid either.
  it('DON!! -1 and the trash are one cost (CR 8-3-1): with no cost-5 Character in hand no DON!! goes back', () => {
    const g = game([SC3.apoo4]);
    drive(g, 'p1');
    expect(donOf(g, 'p1').deck).toBe(0);
  });
});
