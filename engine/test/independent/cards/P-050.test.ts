/**
 * P-050 Sanji (Blue Character, cost 3, 2000, Counter +1000).
 * Card text: "[Blocker]. [DON!! x1] [Your Turn] If you have 3 or less cards in your hand, this
 * Character gains +4000 power."
 * Note: a DON!! card attached gives +1000 power during its owner's turn (CR 6-5-5-2 style rule), so
 * "base + 1 DON!!" is 3000 and the effect makes it 7000.
 */
import { describe, expect, it } from 'vitest';
import {
  attack,
  blockers,
  C,
  inst,
  LD,
  myTurn,
  playFromHand,
  side,
  theirTurn,
  times,
} from './helpers-p2-ind-g1.ts';

const ME = 'P-050';

function mine(don: number, hand: number) {
  return myTurn(
    side(LD.luffy, C.gordon, {
      characters: [{ card: ME, don }],
      hand: times(hand, C.c2),
      costArea: { active: 5, rested: 0 },
    }),
    side(LD.kaido, C.mohji),
  );
}
const pw = (g: ReturnType<typeof mine>) => g.power(inst(g, 'p1', 'characters', ME));

describe('P-050 Sanji [DON!! x1][Your Turn]: +4000 with 3 or less cards in hand', () => {
  it('1 DON!! and 3 cards in hand: 2000 + 1000 (DON!!) + 4000 = 7000', () => {
    expect(pw(mine(1, 3))).toBe(7000);
  });

  it('boundary: 4 cards in hand: no +4000 (2000 + 1000 DON!! only)', () => {
    expect(pw(mine(1, 4))).toBe(3000);
  });

  it('empty hand: +4000 applies', () => {
    expect(pw(mine(1, 0))).toBe(7000);
  });

  it('[DON!! x1]: with no DON!! attached there is no bonus even with an empty hand', () => {
    expect(pw(mine(0, 0))).toBe(2000);
  });

  it('2 DON!! attached: 2000 + 2000 + 4000 = 8000 (the +4000 is applied once)', () => {
    expect(pw(mine(2, 1))).toBe(8000);
  });

  it('the condition is live: playing a card from 4 to 3 cards in hand turns the bonus on', () => {
    const g = mine(1, 4);
    expect(pw(g)).toBe(3000);
    playFromHand(g, C.c2);
    expect(pw(g)).toBe(7000);
  });

  it("[Your Turn]: on the opponent's turn there is no bonus (2000), even with DON!! and a small hand", () => {
    const g = theirTurn(
      side(LD.luffy, C.gordon, { characters: [{ card: ME, don: 1 }], hand: [C.c2] }),
      side(LD.kaido, C.mohji),
    );
    expect(g.power(inst(g, 'p1', 'characters', ME))).toBe(2000);
  });

  it('[Blocker]: it can block an attack on my Leader even with no DON!! attached', () => {
    const g = theirTurn(
      side(LD.luffy, C.gordon, { characters: [ME], hand: times(5, C.c2) }),
      side(LD.kaido, C.mohji),
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    expect(blockers(g)).toEqual([inst(g, 'p1', 'characters', ME)]);
  });

  it('[Blocker] does not depend on the hand size or DON!!: offered with 5 cards and no DON!!', () => {
    const g = theirTurn(
      side(LD.luffy, C.gordon, { characters: [{ card: ME, don: 0 }], hand: times(5, C.c3) }),
      side(LD.kaido, C.mohji),
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    expect(blockers(g)).toHaveLength(1);
  });
});
