/**
 * OP01-052 Raizo (Green Character, cost 3, 4000, Counter +1000, {Land of Wano}/{The Akazaya Nine}).
 * Card text: "[When Attacking] [Once Per Turn] If you have 2 or more rested Characters, draw 1 card."
 * Q&A: counts the attacking Raizo itself (it is rested when it attacks); Characters played this turn
 * count too.
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  at,
  attack,
  choose,
  deck,
  endBattle,
  hand,
  kind,
  playFromHand,
  pos,
  VN,
  type Side,
} from './helpers-op01-ind-g3.ts';

const U = 'OP01-052';
const g0 = (others: Side['characters'], p2 = {}) =>
  pos({ characters: [U, ...(others ?? [])], hand: [VN.c5], deck: [VN.c1, VN.c2, VN.c3] }, p2);
const swing = (g: ReturnType<typeof pos>) =>
  attack(g, at(g, 'p1', 'characters', U), g.leader('p2'));

describe('OP01-052 Raizo', () => {
  it('Q&A: Raizo (rested by attacking) plus 1 other rested Character is 2: draws 1', () => {
    const g = g0([{ card: VN.c1, rested: true }]);
    swing(g);
    expect(hand(g)).toHaveLength(2);
    expect(deck(g)).toHaveLength(2);
  });

  it('draws the top card of the deck', () => {
    const g = g0([{ card: VN.c1, rested: true }]);
    swing(g);
    expect(hand(g)).toContain(VN.c1);
  });

  it('with only Raizo rested (1 rested Character) nothing is drawn', () => {
    const g = g0([VN.c1]);
    swing(g);
    expect(hand(g)).toEqual([VN.c5]);
    expect(deck(g)).toHaveLength(3);
  });

  it('with no other Character at all nothing is drawn', () => {
    const g = g0([]);
    swing(g);
    expect(hand(g)).toEqual([VN.c5]);
  });

  it('2 other rested Characters (3 in all) still draws exactly 1', () => {
    const g = g0([
      { card: VN.c1, rested: true },
      { card: VN.c2, rested: true },
    ]);
    swing(g);
    expect(hand(g)).toHaveLength(2);
    expect(deck(g)).toHaveLength(2);
  });

  it('Q&A: a Character played this turn counts as a rested Character', () => {
    const g = g0([{ card: VN.c1, rested: true, playedThisTurn: true }]);
    swing(g);
    expect(hand(g)).toHaveLength(2);
  });

  it('rested Leader does not count as a Character', () => {
    const g = pos({
      leader: { card: 'ST01-001', rested: true },
      characters: [U, VN.c1],
      hand: [VN.c5],
      deck: [VN.c1, VN.c2],
    });
    swing(g);
    expect(hand(g)).toEqual([VN.c5]);
  });

  it('the opponent’s rested Characters do not count', () => {
    const g = g0([VN.c1], {
      characters: [
        { card: VN.c2, rested: true },
        { card: VN.c3, rested: true },
      ],
    });
    swing(g);
    expect(hand(g)).toEqual([VN.c5]);
  });

  it('the draw happens on attack declaration, before the battle is resolved', () => {
    const g = g0([{ card: VN.c1, rested: true }]);
    swing(g);
    expect(kind(g)).toBe('block');
    expect(hand(g)).toHaveLength(2);
    endBattle(g);
  });

  it('[Once Per Turn]: set active by BE-BENG!! and attacking again, Raizo draws no second card', () => {
    const g = pos({
      hand: ['OP01-059', 'OP01-006'],
      characters: [U, { card: VN.c1, rested: true }],
      deck: [VN.c1, VN.c2, VN.c3, VN.c4],
    });
    const raizo = at(g, 'p1', 'characters', U);
    attack(g, raizo, g.leader('p2'));
    endBattle(g);
    expect(hand(g)).toHaveLength(3);
    // BE-BENG!!: trash Otama ({Land of Wano}) to set Raizo ({Land of Wano}, cost 3) active.
    playFromHand(g, 'OP01-059');
    accept(g);
    choose(g, [at(g, 'p1', 'hand', 'OP01-006')]);
    choose(g, [raizo]);
    expect(g.card(raizo).rested).toBe(false);
    const before = hand(g).length;
    attack(g, raizo, g.leader('p2'));
    endBattle(g);
    expect(hand(g)).toHaveLength(before);
  });
});
