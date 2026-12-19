/**
 * EB01-024 Hamlet (Character, Blue, cost 3, 4000, Counter +1000, {Animal Kingdom Pirates}/{SMILE}).
 *
 * Card text (cards/data):
 *   "If you have 4 or less cards in your hand, all of your [SMILE] type Characters gain +1000 power."
 *
 * Q&A Q9: Hamlet is itself a {SMILE} Character and gains the +1000 too.
 * Scenery: OP02-080 Dobon (cost 2, 4000, {Animal Kingdom Pirates}/{SMILE}), OP01-023 Marco (5000, no SMILE).
 */
import { describe, expect, it } from 'vitest';
import { C, inst, LD, myTurn, side, T, theirTurn, times } from './helpers-eb01-ind-g1.ts';

const ME = 'EB01-024';

function field(
  handSize: number,
  chars: string[] = [ME, T.smile2, C.c3],
  oppChars: string[] = [T.smile2],
) {
  return myTurn(
    side(LD.croc, C.gordon, { characters: chars, hand: times(handSize, C.gordon) }),
    side(LD.kaido, C.mohji, { characters: oppChars, hand: times(6, C.gordon) }),
  );
}

describe('EB01-024 Hamlet', () => {
  it('Q9: with 4 cards in hand Hamlet itself gets +1000 (4000 -> 5000)', () => {
    const g = field(4);
    expect(g.power(inst(g, 'p1', 'characters', ME))).toBe(5000);
  });

  it('another {SMILE} Character gets +1000 (Dobon 4000 -> 5000)', () => {
    const g = field(4);
    expect(g.power(inst(g, 'p1', 'characters', T.smile2))).toBe(5000);
  });

  it('a Character that is not {SMILE} gets nothing (Marco stays 5000)', () => {
    const g = field(4);
    expect(g.power(inst(g, 'p1', 'characters', C.c3))).toBe(5000);
  });

  it('5 cards in hand: no bonus for anyone (the limit is 4 or less)', () => {
    const g = field(5);
    expect(g.power(inst(g, 'p1', 'characters', ME))).toBe(4000);
    expect(g.power(inst(g, 'p1', 'characters', T.smile2))).toBe(4000);
  });

  it('0 cards in hand: still the bonus', () => {
    const g = field(0);
    expect(g.power(inst(g, 'p1', 'characters', ME))).toBe(5000);
  });

  it("only MY {SMILE} Characters: the opponent's Dobon gets no bonus", () => {
    const g = field(2);
    expect(g.power(inst(g, 'p2', 'characters', T.smile2))).toBe(4000);
  });

  it('two Hamlets do not stack on a Character that already counts: each gives +1000 to every {SMILE} (two Hamlets = +2000)', () => {
    const g = field(2, [ME, ME, T.smile2]);
    expect(g.power(inst(g, 'p1', 'characters', T.smile2))).toBe(6000);
  });

  it('the Leader is not a Character: no bonus to a {SMILE} Leader-less board (Leader power unchanged)', () => {
    const g = field(2);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('it is a static effect that works on the opponent turn too', () => {
    const g = theirTurn(
      side(LD.croc, C.gordon, { characters: [ME, T.smile2], hand: times(3, C.gordon) }),
      side(LD.kaido, C.mohji),
    );
    expect(g.power(inst(g, 'p1', 'characters', T.smile2))).toBe(5000);
  });
});
