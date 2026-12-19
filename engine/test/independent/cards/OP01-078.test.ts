/**
 * OP01-078 Boa Hancock (Blue Character, cost 4, 5000, Counter +1000, {Kuja Pirates}/{The Seven Warlords of the Sea}).
 * Card text: "[Blocker] [DON!! x1] [When Attacking]/[On Block] Draw 1 card if you have 5 or less
 * cards in your hand."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  attack,
  chars,
  deck,
  endBattle,
  hand,
  pos,
  VN,
  C4,
  kind,
} from './helpers-op01-ind-g4.ts';

const U = C4.hancock;
const cards = (n: number) => Array.from({ length: n }, () => VN.c1);
const TOP = VN.c3;

/** p1 attacks p2's Leader with Hancock (with `don` DON!! given), holding `n` cards in hand. */
function attackWith(don: number, n: number) {
  const g = pos(
    { characters: [{ card: U, don }], hand: cards(n), deck: [TOP, VN.c2, VN.c1, VN.c1] },
    {},
  );
  attack(g, at(g, 'p1', 'characters', U), g.leader('p2'));
  return g;
}

/** p2 attacks p1's Leader with a 4000 Character and p1 blocks with Hancock (with `don` DON!!). */
function blockWith(don: number, n: number) {
  const g = pos(
    { characters: [{ card: U, don }], hand: cards(n), deck: [TOP, VN.c2, VN.c1, VN.c1] },
    { characters: [VN.c2] },
    'p2',
  );
  attack(g, at(g, 'p2', 'characters', VN.c2), g.leader('p1'));
  act(g, { type: 'block', blocker: at(g, 'p1', 'characters', U) });
  return g;
}

describe('OP01-078 Boa Hancock', () => {
  it('[When Attacking] with 1 DON!! and 5 cards in hand: draws 1', () => {
    const g = attackWith(1, 5);
    expect(hand(g)).toHaveLength(6);
    expect(hand(g)).toContain(TOP);
    expect(deck(g)).toHaveLength(3);
  });

  it('[When Attacking] with 0 cards in hand: draws 1', () => {
    const g = attackWith(1, 0);
    expect(hand(g)).toEqual([TOP]);
  });

  it('[When Attacking] with 6 cards in hand: draws nothing', () => {
    const g = attackWith(1, 6);
    expect(hand(g)).toHaveLength(6);
    expect(deck(g)).toHaveLength(4);
  });

  it('[When Attacking] without a DON!! attached: draws nothing even with an empty hand', () => {
    const g = attackWith(0, 0);
    expect(hand(g)).toEqual([]);
    expect(deck(g)).toHaveLength(4);
  });

  it('[When Attacking] with 2 DON!! attached ("x1" is a minimum): draws 1 only once', () => {
    const g = attackWith(2, 3);
    expect(hand(g)).toHaveLength(4);
  });

  it('[On Block] with 1 DON!! and 5 cards in hand: draws 1 when it blocks', () => {
    const g = blockWith(1, 5);
    expect(hand(g, 'p1')).toHaveLength(6);
    expect(hand(g, 'p1')).toContain(TOP);
  });

  it('[On Block] with 6 cards in hand: draws nothing', () => {
    const g = blockWith(1, 6);
    expect(hand(g, 'p1')).toHaveLength(6);
  });

  it('[On Block] without a DON!! attached: draws nothing', () => {
    const g = blockWith(0, 0);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('[Blocker]: after the draw the battle finishes normally and the Leader takes no damage', () => {
    const g = blockWith(1, 2);
    endBattle(g);
    expect(g.life('p1')).toBe(3);
    expect(chars(g, 'p1')).toEqual([U]);
    expect(kind(g)).toBe('main');
  });
});
