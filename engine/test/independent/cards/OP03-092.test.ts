/**
 * OP03-092 Rob Lucci (Black Character, cost 6, 7000, no Counter, {CP9}).
 * "[On Play] You may place 2 cards with a type including "CP" from your trash at the bottom of your
 * deck in any order: This Character gains [Rush] during this turn."
 * Scenery: Jerry {CP6}, Nero {CP9}, Maha {CP0}; Fullbody {Navy} and Law are not CP.
 */
import { describe, expect, it } from 'vitest';
import { canAttack, play } from '../helpers.ts';
import { deck, drive, hand, kind, mine, SC3, strike, trash } from './helpers-op03-ind-g4.ts';

const LUCCI = 'OP03-092';

function game(trashCards: string[], p1: object = {}) {
  const g = mine({ hand: [LUCCI], trash: trashCards, ...p1 });
  play(g, g.find('p1', 'hand', LUCCI));
  return g;
}
const canHit = (g: ReturnType<typeof game>) =>
  canAttack(g, g.find('p1', 'characters', LUCCI), g.leader('p2'));

describe('OP03-092 Rob Lucci: [On Play] place 2 {CP} cards from the trash at the deck bottom: gains [Rush]', () => {
  it('without paying, it cannot attack the turn it is played', () => {
    const g = game([SC3.jerry2, SC3.nero3]);
    drive(g, 'p1', { yes: false });
    expect(canHit(g)).toBe(false);
  });

  it('paying with 2 {CP} cards: it gains [Rush] and can attack the Leader', () => {
    const g = game([SC3.jerry2, SC3.nero3]);
    drive(g, 'p1');
    expect(kind(g)).toBe('main');
    expect(canHit(g)).toBe(true);
  });

  it('the 2 cards leave the trash and become the last 2 cards of the deck', () => {
    const g = game([SC3.jerry2, SC3.nero3]);
    const before = deck(g).length;
    drive(g, 'p1');
    expect(trash(g)).toEqual([]);
    expect(deck(g)).toHaveLength(before + 2);
    expect(deck(g).slice(-2).sort()).toEqual([SC3.jerry2, SC3.nero3].sort());
  });

  it('only 1 {CP} card in the trash: the cost cannot be paid, no [Rush]', () => {
    const g = game([SC3.jerry2]);
    drive(g, 'p1');
    expect(trash(g)).toEqual([SC3.jerry2]);
    expect(canHit(g)).toBe(false);
  });

  it('non-{CP} cards (Navy, Law) do not pay: no [Rush]', () => {
    const g = game([SC3.fullbody2, SC3.law5]);
    drive(g, 'p1');
    expect(trash(g)).toHaveLength(2);
    expect(canHit(g)).toBe(false);
  });

  it('{CP0} and {CP6} types both count as a type including "CP"', () => {
    const g = game([SC3.maha6, SC3.jerry2]);
    drive(g, 'p1');
    expect(canHit(g)).toBe(true);
  });

  it('with 3 {CP} cards in the trash exactly 2 are placed', () => {
    const g = game([SC3.jerry2, SC3.nero3, SC3.maha6]);
    drive(g, 'p1');
    expect(trash(g)).toHaveLength(1);
    expect(canHit(g)).toBe(true);
  });

  it('the cost is paid from the trash, not the hand: the hand is unchanged', () => {
    const g = game([SC3.jerry2, SC3.nero3], { hand: [LUCCI, SC3.kalifa5] });
    drive(g, 'p1');
    expect(hand(g)).toEqual([SC3.kalifa5]);
  });

  it('the Rush attack on the Leader (7000 against 5000) takes a Life card', () => {
    const g = game([SC3.jerry2, SC3.nero3]);
    drive(g, 'p1');
    strike(g, g.find('p1', 'characters', LUCCI), g.leader('p2'));
    expect(g.life('p2')).toBe(3);
  });
});
