/**
 * ST12-003 Dracule Mihawk (Green Character, cost 3, 4000, Counter +2000, {The Seven Warlords of the Sea}/{Muggy Kingdom}).
 * "[On Play] If you have 2 or less Characters, play up to 1 [Muggy Kingdom] type or "Slash" attribute
 *  Character card with a cost of 4 or less other than [Dracule Mihawk] from your hand rested."
 * Official Q&A: with 3 Characters including Mihawk himself, the effect cannot play a Character.
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  chars,
  don,
  chooseNone,
  closeEmpty,
  hand,
  isRested,
  kind,
  LDR,
  mk,
  offeredCards,
  pick,
  playFromHand,
  S,
  SL,
  idle,
} from './helpers-st10-14-ind-g2.ts';

const M = 'ST12-003';

describe('ST12-003 Dracule Mihawk', () => {
  it('with Mihawk as the only Character, plays a Muggy Kingdom Character rested', () => {
    const g = mk({ leader: LDR.green, hand: [M, SL.muggy3] });
    playFromHand(g, M);
    pick(g, at(g, 'p1', 'hand', SL.muggy3));
    expect(chars(g, 'p1').sort()).toEqual([M, SL.muggy3].sort());
    expect(isRested(g, at(g, 'p1', 'characters', SL.muggy3))).toBe(true);
    expect(isRested(g, at(g, 'p1', 'characters', M))).toBe(false);
  });

  it('plays a "Slash" attribute Character that is not Muggy Kingdom', () => {
    const g = mk({ leader: LDR.green, hand: [M, SL.slash4] });
    playFromHand(g, M);
    pick(g, at(g, 'p1', 'hand', SL.slash4));
    expect(chars(g, 'p1')).toContain(SL.slash4);
    expect(isRested(g, at(g, 'p1', 'characters', SL.slash4))).toBe(true);
  });

  it('cost 4 is the boundary: cost 5 Slash is not offered; a non-Slash non-Muggy card is not offered', () => {
    const g = mk({ leader: LDR.green, hand: [M, SL.slash5, SL.strike3, SL.muggy4, SL.slash1] });
    playFromHand(g, M);
    expect(offeredCards(g)).toEqual([SL.muggy4, SL.slash1].sort());
  });

  it('"other than [Dracule Mihawk]": a second Mihawk in hand is not offered', () => {
    const g = mk({ leader: LDR.green, hand: [M, M, SL.muggy3] });
    playFromHand(g, M);
    expect(offeredCards(g)).toEqual([SL.muggy3]);
  });

  it('If you have 2 or less Characters: one other Character plus Mihawk is 2, so it plays', () => {
    const g = mk({ leader: LDR.green, hand: [M, SL.muggy3], characters: [S.c1] });
    playFromHand(g, M);
    expect(kind(g)).toBe('choose');
    pick(g, at(g, 'p1', 'hand', SL.muggy3));
    expect(chars(g, 'p1')).toHaveLength(3);
  });

  it('Q&A: two other Characters plus Mihawk is 3, so nothing is played', () => {
    const g = mk({ leader: LDR.green, hand: [M, SL.muggy3], characters: [S.c1, S.c2] });
    playFromHand(g, M);
    closeEmpty(g);
    expect(idle(g)).toBe(true);
    expect(chars(g, 'p1')).toHaveLength(3);
    expect(hand(g)).toEqual([SL.muggy3]);
  });

  it('"up to 1": may choose nothing', () => {
    const g = mk({ leader: LDR.green, hand: [M, SL.muggy3] });
    playFromHand(g, M);
    chooseNone(g);
    expect(chars(g, 'p1')).toEqual([M]);
    expect(hand(g)).toEqual([SL.muggy3]);
  });

  it('no eligible card in hand: nothing happens', () => {
    const g = mk({ leader: LDR.green, hand: [M, SL.strike3, SL.slash5] });
    playFromHand(g, M);
    closeEmpty(g);
    expect(idle(g)).toBe(true);
    expect(hand(g).sort()).toEqual([SL.slash5, SL.strike3].sort());
  });

  it("the played card costs nothing: no DON!! beyond Mihawk's own 3 are rested", () => {
    const g = mk({ leader: LDR.green, hand: [M, SL.muggy4] });
    playFromHand(g, M);
    pick(g, at(g, 'p1', 'hand', SL.muggy4));
    expect(don(g, 'p1').rested).toBe(3);
    expect(don(g, 'p1').active).toBe(7);
  });
});
