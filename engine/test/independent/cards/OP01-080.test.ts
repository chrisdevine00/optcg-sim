/**
 * OP01-080 Miss Doublefinger(Zala) (Blue Character, cost 3, 4000, Counter +1000, {Baroque Works}).
 * Card text: "[On K.O.] Draw 1 card."
 * Q&A on this card concerns the old wording; the text here has no Event pick.
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  atMain,
  attack,
  C4,
  chars,
  deck,
  endBattle,
  hand,
  kind,
  playFromHand,
  pos,
  S4,
  choose,
  trash,
  VN,
} from './helpers-op01-ind-g4.ts';

const U = C4.zala;
const TOP = VN.c3;

/** p2's 6000 Hajrudin attacks the rested Zala (4000) and K.O.s it. */
function zalaDies(p1hand: string[] = [], p1deck: string[] = [TOP, VN.c2, VN.c1]) {
  const g = pos(
    { characters: [{ card: U, rested: true }], hand: p1hand, deck: p1deck },
    { characters: [VN.c4] },
    'p2',
  );
  attack(g, at(g, 'p2', 'characters', VN.c4), at(g, 'p1', 'characters', U));
  endBattle(g);
  return g;
}

describe('OP01-080 Miss Doublefinger(Zala)', () => {
  it('[On K.O.]: K.O.’d in battle, its owner draws 1 card', () => {
    const g = zalaDies();
    expect(hand(g, 'p1')).toEqual([TOP]);
    expect(deck(g, 'p1')).toHaveLength(2);
    expect(trash(g, 'p1')).toEqual([U]);
  });

  it('it is not optional: there is no question and play returns to the opponent’s Main Phase', () => {
    const g = zalaDies();
    expect(kind(g)).toBe('main');
    expect(atMain(g, 'p2')).toBe(true);
  });

  it('the draw is exactly 1 even with cards already in hand', () => {
    const g = zalaDies([VN.c5, VN.c6]);
    expect(hand(g, 'p1')).toHaveLength(3);
  });

  it('only its owner draws: the opponent’s hand is unchanged', () => {
    const g = zalaDies();
    expect(hand(g, 'p2')).toEqual([]);
  });

  it('K.O.’d with an empty deck: nothing is drawn (the game goes on or is lost to deck-out, never a draw from nowhere)', () => {
    const g = zalaDies([], []);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('a Zala that survives (blocked battle against a weaker attacker) does not draw', () => {
    const g = pos(
      { characters: [{ card: U, rested: true }], deck: [TOP, VN.c2] },
      { characters: [VN.c1] },
      'p2',
    );
    attack(g, at(g, 'p2', 'characters', VN.c1), at(g, 'p1', 'characters', U));
    endBattle(g);
    expect(chars(g, 'p1')).toEqual([U]);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('not K.O.’d (placed at the bottom of the deck by Mihawk): no draw', () => {
    const g = pos({ characters: [U], deck: [TOP, VN.c2] }, { hand: [S4.mihawk] }, 'p2');
    playFromHand(g, S4.mihawk);
    choose(g, [at(g, 'p1', 'characters', U)]);
    expect(hand(g, 'p1')).toEqual([]);
    expect(deck(g, 'p1')).toHaveLength(3);
  });

  it('plays for its cost of 3 with no [On Play]', () => {
    const g = pos({ hand: [U] });
    playFromHand(g, U);
    expect(chars(g, 'p1')).toEqual([U]);
    expect(atMain(g, 'p1')).toBe(true);
  });
});
