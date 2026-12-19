/**
 * OP01-072 Smiley (Blue Character, cost 3, 1000, Counter +1000, {Biological Weapon}/{Punk Hazard}).
 * Card text: "[DON!! x1] [Your Turn] This Character gains +1000 power for every card in your hand."
 * Q&A: the bonus follows the hand size as it changes, also during a battle.
 */
import { describe, expect, it } from 'vitest';
import { at, attack, chars, endBattle, playFromHand, pos, VN } from './helpers-op01-ind-g3.ts';

const U = 'OP01-072';
const fill = (n: number): string[] => Array.from({ length: n }, () => VN.c1);
const power = (g: ReturnType<typeof pos>, who: 'p1' | 'p2' = 'p1') =>
  g.power(at(g, who, 'characters', U));
/** Each attached DON!! card also gives +1000 power (CR 6-5-5-2), on top of the effect. */
const smiley = (hand: string[], don = 1) => pos({ hand, characters: [{ card: U, don }] });

describe('OP01-072 Smiley', () => {
  it('with 1 DON!! attached and 3 cards in hand on your turn it has 1000 + 1000 (DON!!) + 3000 power', () => {
    expect(power(smiley(fill(3)))).toBe(5000);
  });

  it('+1000 for every card in hand: 0 cards = 2000, 1 card = 3000, 5 cards = 7000 (with 1 DON!!)', () => {
    expect(power(smiley([]))).toBe(2000);
    expect(power(smiley(fill(1)))).toBe(3000);
    expect(power(smiley(fill(5)))).toBe(7000);
  });

  it('needs [DON!! x1]: with no DON!! attached the power stays 1000', () => {
    expect(power(smiley(fill(4), 0))).toBe(1000);
  });

  it('[DON!! x1] means at least 1: with 2 DON!! attached the effect bonus is still +1000 per card', () => {
    expect(power(smiley(fill(3), 2))).toBe(1000 + 2000 + 3000);
  });

  it('[Your Turn] only: on the opponent’s turn the power stays 1000', () => {
    const g = pos(
      { hand: fill(4), characters: [{ card: U, don: 1 }] },
      { characters: [VN.c1] },
      'p2',
    );
    expect(power(g)).toBe(1000);
  });

  it('the bonus follows the hand as it changes: playing a card lowers it by 1000', () => {
    const g = smiley([...fill(3), VN.c2]);
    expect(power(g)).toBe(6000);
    playFromHand(g, VN.c2);
    expect(power(g)).toBe(5000);
  });

  it('only your own hand counts, not the opponent’s', () => {
    const g = pos({ hand: fill(1), characters: [{ card: U, don: 1 }] }, { hand: fill(6) });
    expect(power(g)).toBe(3000);
  });

  it('in battle: with 2 cards in hand (1000 + 1000 + 2000 = 4000) Smiley K.O.s a rested 4000 power Character (ties win)', () => {
    const g = pos(
      { hand: fill(2), characters: [{ card: U, don: 1 }] },
      { characters: [{ card: VN.c2, rested: true }] },
    );
    attack(g, at(g, 'p1', 'characters', U), at(g, 'p2', 'characters', VN.c2));
    endBattle(g);
    expect(chars(g, 'p2')).toEqual([]);
  });

  it('in battle: with 1 card in hand (3000) Smiley does not K.O. a rested 4000 power Character', () => {
    const g = pos(
      { hand: fill(1), characters: [{ card: U, don: 1 }] },
      { characters: [{ card: VN.c2, rested: true }] },
    );
    attack(g, at(g, 'p1', 'characters', U), at(g, 'p2', 'characters', VN.c2));
    endBattle(g);
    expect(chars(g, 'p2')).toEqual([VN.c2]);
  });
});
