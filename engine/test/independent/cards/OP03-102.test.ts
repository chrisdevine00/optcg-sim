/**
 * OP03-102 Sanji (Yellow Character, cost 2, 3000, Counter +2000, <Strike>, {The Vinsmoke Family}).
 * "[DON!! x2] [When Attacking] You may add 1 card from the top or bottom of your Life cards to your
 *  hand: Add up to 1 card from the top of your deck to the top of your Life cards."
 */
import { describe, expect, it } from 'vitest';
import type { TestGame } from '../../fixtures/index.ts';
import {
  attackLeader,
  count,
  deck,
  hand,
  kind,
  lifeCards,
  mine,
  noDefence,
  script,
  V,
} from './helpers-op03-ind-g5.ts';

const SANJI = 'OP03-102';
const TOP = V.sunny; // top of the deck: P-015
const LIFE = [V.komachiyo, V.c2, V.c3, V.c4];

function game(don = 2, p1: object = {}) {
  return mine({
    characters: [{ card: SANJI, don }],
    life: LIFE,
    deck: [TOP, ...Array(14).fill(V.gordon)],
    ...p1,
  });
}
const sanji = (g: TestGame) => g.find('p1', 'characters', SANJI);

describe('OP03-102 Sanji: [DON!! x2] [When Attacking] Life card to hand: deck top to Life top', () => {
  it('top Life card to hand, then the deck top is added to the top of Life (Life stays at 4)', () => {
    const g = game();
    attackLeader(g, sanji(g));
    script(g, 'p1', ['yes', 'top', 'yes']);
    expect(hand(g)).toEqual([V.komachiyo]);
    expect(lifeCards(g)).toEqual([TOP, V.c2, V.c3, V.c4]);
    expect(deck(g)).toHaveLength(14);
  });

  it('bottom Life card to hand: the bottom card leaves, the deck top goes on top', () => {
    const g = game();
    attackLeader(g, sanji(g));
    script(g, 'p1', ['yes', 'bottom', 'yes']);
    expect(hand(g)).toEqual([V.c4]);
    expect(lifeCards(g)).toEqual([TOP, V.komachiyo, V.c2, V.c3]);
  });

  it('with only 1 DON!! given, the [DON!! x2] ability does not trigger', () => {
    const g = game(1);
    attackLeader(g, sanji(g));
    expect(kind(g)).toBe('block');
    expect(hand(g)).toEqual([]);
    expect(count(g, 'p1', 'life')).toBe(4);
  });

  it('with no DON!! given, nothing happens', () => {
    const g = game(0);
    attackLeader(g, sanji(g));
    expect(kind(g)).toBe('block');
    expect(count(g, 'p1', 'life')).toBe(4);
    expect(deck(g)).toHaveLength(15);
  });

  it('"You may": declining the cost changes nothing', () => {
    const g = game();
    attackLeader(g, sanji(g));
    script(g, 'p1', ['no']);
    expect(hand(g)).toEqual([]);
    expect(lifeCards(g)).toEqual(LIFE);
    expect(deck(g)).toHaveLength(15);
  });

  it('"up to 1": after paying, declining the add leaves Life one card down', () => {
    const g = game();
    attackLeader(g, sanji(g));
    script(g, 'p1', ['yes', 'top', 'no']);
    expect(hand(g)).toEqual([V.komachiyo]);
    expect(count(g, 'p1', 'life')).toBe(3);
    expect(deck(g)).toHaveLength(15);
  });

  it('no Life cards: the cost cannot be paid, so no card is added from the deck', () => {
    const g = game(2, { life: [] });
    attackLeader(g, sanji(g));
    script(g, 'p1', ['yes', 'top', 'yes']);
    expect(count(g, 'p1', 'life')).toBe(0);
    expect(deck(g)).toHaveLength(15);
    expect(hand(g)).toEqual([]);
  });

  it('with exactly 1 Life card the cost can be paid, and the deck top becomes the only Life card', () => {
    const g = game(2, { life: [V.komachiyo] });
    attackLeader(g, sanji(g));
    script(g, 'p1', ['yes', 'top', 'yes']);
    expect(hand(g)).toEqual([V.komachiyo]);
    expect(lifeCards(g)).toEqual([TOP]);
  });

  it('the attack still goes on afterwards: the opponent loses 1 Life if unblocked', () => {
    const g = game();
    attackLeader(g, sanji(g));
    script(g, 'p1', ['yes', 'top', 'yes']);
    noDefence(g);
    expect(count(g, 'p2', 'life')).toBe(3);
  });
});
