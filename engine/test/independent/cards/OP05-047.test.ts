/**
 * OP05-047 Basil Hawkins (Character, Blue, cost 4, 5000, Counter +1000, Animal Kingdom Pirates /
 * Hawkins Pirates).
 *
 * Card text: "[Blocker] ... [On Block] Draw 1 card if you have 3 or less cards in your hand. Then,
 * this Character gains +1000 power during this battle."
 *
 * Q&A (OP05-047): with 4 or more cards in hand, this Character does not gain +1000 power (No);
 * after Blocker, if the hand drops from 4+ to 3 or less in the Counter Step, it cannot draw or
 * gain +1000 (No): the condition is checked when [On Block] resolves.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  attack,
  blockers,
  charsOf,
  deckOf,
  handOf,
  kind,
  LD,
  passCounter,
  side,
  theirTurn,
  V,
} from './helpers-op05-ind-g2.ts';
import type { TestGame } from '../../fixtures/index.ts';

const ME = 'OP05-047';

/** p2's Marco (5000) attacks my Leader; Hawkins (5000) blocks. A 5000 attacker beats a 5000 blocker (ties go to the attacker). */
function game(handSize: number, attacker: string = V.c3): TestGame {
  const g = theirTurn(
    side(LD.kid, V.filler, {
      hand: Array.from({ length: handSize }, () => V.c1),
      characters: [ME],
      deck: [V.c5, ...Array(14).fill(V.filler)],
    }),
    side(LD.luffy, V.red, { characters: [attacker] }),
  );
  attack(g, g.find('p2', 'characters', attacker), g.leader('p1'));
  return g;
}
const block = (g: TestGame) => act(g, { type: 'block', blocker: g.find('p1', 'characters', ME) });

describe('OP05-047 Basil Hawkins: [Blocker] and [On Block] draw 1 if hand <= 3, then +1000 this battle', () => {
  it('[Blocker]: Hawkins can block', () => {
    const g = game(3);
    expect(blockers(g)).toEqual([g.find('p1', 'characters', ME)]);
  });

  it('with 3 cards in hand: draws 1 card (hand 4) and gains +1000 (6000)', () => {
    const g = game(3);
    block(g);
    expect(handOf(g)).toHaveLength(4);
    expect(handOf(g)).toContain(V.c5);
    expect(g.power(g.find('p1', 'characters', ME))).toBe(6000);
  });

  it('with 0 cards in hand: draws 1 card', () => {
    const g = game(0);
    block(g);
    expect(handOf(g)).toEqual([V.c5]);
  });

  it('boundary: with exactly 4 cards in hand it does not draw', () => {
    const g = game(4);
    block(g);
    expect(handOf(g)).toHaveLength(4);
    expect(deckOf(g)[0]).toBe(V.c5);
  });

  it('Q&A: with 4 or more cards in hand it does not gain +1000 either (stays 5000)', () => {
    const g = game(4);
    block(g);
    expect(g.power(g.find('p1', 'characters', ME))).toBe(5000);
  });

  it('the +1000 makes the difference: a 5000 attacker beats a 5000 Hawkins (hand 4) but not a 6000 one (hand 3)', () => {
    const lose = game(4);
    block(lose);
    passCounter(lose);
    expect(charsOf(lose)).toEqual([]);
    const win = game(3);
    block(win);
    passCounter(win);
    expect(charsOf(win)).toEqual([ME]);
  });

  it('"during this battle": the +1000 ends with the battle', () => {
    const g = game(3, V.c1);
    block(g);
    passCounter(g);
    expect(g.power(g.find('p1', 'characters', ME))).toBe(5000);
  });

  it('it does not fire when Hawkins does not block (no draw)', () => {
    const g = game(3);
    act(g, { type: 'block', blocker: null });
    expect(handOf(g)).toHaveLength(3);
    expect(deckOf(g)[0]).toBe(V.c5);
  });

  it('Q&A: the hand size is read when [On Block] resolves (before the Counter Step), not later', () => {
    const g = game(4);
    block(g);
    expect(kind(g)).toBe('counter');
    expect(handOf(g)).toHaveLength(4);
    expect(g.power(g.find('p1', 'characters', ME))).toBe(5000);
  });
});
