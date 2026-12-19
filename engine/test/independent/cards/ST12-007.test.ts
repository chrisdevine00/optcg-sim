/**
 * ST12-007 Rika (Green Character, cost 2, 0 power, Counter +2000, {East Blue}).
 * "[On Play] (2) (You may rest the specified number of DON!! cards in your cost area.): If your
 *  opponent has 3 or more Life cards, set up to 1 of your "Slash" attribute Characters with a cost of 4
 *  or less as active."
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  don,
  isRested,
  kind,
  LDR,
  mk,
  no,
  offeredCards,
  pick,
  playFromHand,
  S,
  SL,
  yes,
  idle,
  closeEmpty,
  chooseNone,
  VN,
} from './helpers-st10-14-ind-g2.ts';

const R = 'ST12-007';
const board = (
  mine: (string | { card: string; rested?: boolean })[],
  oppLife = 3,
  extra: object = {},
) =>
  mk(
    { leader: LDR.green, hand: [R], characters: mine, ...extra },
    { life: Array.from({ length: oppLife }, () => VN.mohji) },
  );

describe('ST12-007 Rika', () => {
  it('pays (2) and sets a rested Slash Character with cost 4 or less active', () => {
    const g = board([{ card: SL.slash4, rested: true }]);
    playFromHand(g, R);
    expect(kind(g)).toBe('optional');
    yes(g);
    // pay the optional (2): rest 2 DON!!
    for (
      let i = 0;
      i < 2 &&
      kind(g) === 'choose' &&
      g
        .legal()
        .some((a) => a.type === 'pick' && typeof a.choice === 'object' && 'from' in a.choice);
      i++
    ) {
      g.act(
        g
          .legal()
          .find(
            (a) =>
              a.type === 'pick' &&
              typeof a.choice === 'object' &&
              'from' in a.choice &&
              a.choice.from === 'costActive',
          )!,
      );
    }
    if (kind(g) === 'choose') pick(g, at(g, 'p1', 'characters', SL.slash4));
    expect(isRested(g, at(g, 'p1', 'characters', SL.slash4))).toBe(false);
    // Rika cost 2 + the (2) cost
    expect(don(g, 'p1').rested).toBe(4);
  });

  it('declining the (2) cost: no DON!! rested beyond the play cost and nothing is set active', () => {
    const g = board([{ card: SL.slash4, rested: true }]);
    playFromHand(g, R);
    no(g);
    expect(don(g, 'p1').rested).toBe(2);
    expect(isRested(g, at(g, 'p1', 'characters', SL.slash4))).toBe(true);
    expect(idle(g)).toBe(true);
  });

  it('opponent with 2 Life: the effect does nothing (the condition is not met)', () => {
    const g = board([{ card: SL.slash4, rested: true }], 2);
    playFromHand(g, R);
    if (kind(g) === 'optional') {
      // If the engine asks, accepting must still not set anything active.
      yes(g);
      for (let i = 0; i < 4 && kind(g) === 'choose'; i++) {
        const pay = g
          .legal()
          .find((a) => a.type === 'pick' && typeof a.choice === 'object' && 'from' in a.choice);
        if (!pay) break;
        g.act(pay);
      }
    }
    closeEmpty(g);
    expect(isRested(g, at(g, 'p1', 'characters', SL.slash4))).toBe(true);
  });

  it('opponent with exactly 3 Life is enough (boundary)', () => {
    const g = board([{ card: SL.slash3, rested: true }], 3);
    playFromHand(g, R);
    yes(g);
    for (let i = 0; i < 4 && kind(g) === 'choose'; i++) {
      const pay = g
        .legal()
        .find((a) => a.type === 'pick' && typeof a.choice === 'object' && 'from' in a.choice);
      if (!pay) break;
      g.act(pay);
    }
    if (kind(g) === 'choose') pick(g, at(g, 'p1', 'characters', SL.slash3));
    expect(isRested(g, at(g, 'p1', 'characters', SL.slash3))).toBe(false);
  });

  it('target filter: cost 5 Slash and a non-Slash Character are not offered', () => {
    const g = board([
      { card: SL.slash5, rested: true },
      { card: SL.strike3, rested: true },
      { card: SL.slash1, rested: true },
    ]);
    playFromHand(g, R);
    yes(g);
    for (let i = 0; i < 4 && kind(g) === 'choose'; i++) {
      const pay = g
        .legal()
        .find((a) => a.type === 'pick' && typeof a.choice === 'object' && 'from' in a.choice);
      if (!pay) break;
      g.act(pay);
    }
    expect(offeredCards(g)).toEqual([SL.slash1]);
  });

  it('"up to 1": may choose nothing, and the (2) is still paid', () => {
    const g = board([{ card: SL.slash2, rested: true }]);
    playFromHand(g, R);
    yes(g);
    for (let i = 0; i < 4 && kind(g) === 'choose'; i++) {
      const pay = g
        .legal()
        .find((a) => a.type === 'pick' && typeof a.choice === 'object' && 'from' in a.choice);
      if (!pay) break;
      g.act(pay);
    }
    chooseNone(g);
    expect(isRested(g, at(g, 'p1', 'characters', SL.slash2))).toBe(true);
    expect(don(g, 'p1').rested).toBe(4);
  });

  it('with only 2 active DON!! left after playing it cannot pay (2) unless exactly 2 remain', () => {
    const g = board([{ card: SL.slash2, rested: true }], 3, { costArea: { active: 3, rested: 7 } });
    playFromHand(g, R);
    // 3 active - 2 for Rika = 1 left: (2) cannot be paid.
    if (kind(g) === 'optional') {
      expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
      no(g);
    }
    closeEmpty(g);
    expect(isRested(g, at(g, 'p1', 'characters', SL.slash2))).toBe(true);
  });

  it('Rika herself (a Wisdom attribute Character) is not a Slash target', () => {
    const g = board([]);
    playFromHand(g, R);
    if (kind(g) === 'optional') yes(g);
    for (let i = 0; i < 4 && kind(g) === 'choose'; i++) {
      const pay = g
        .legal()
        .find((a) => a.type === 'pick' && typeof a.choice === 'object' && 'from' in a.choice);
      if (!pay) break;
      g.act(pay);
    }
    expect(offeredCards(g)).not.toContain(R);
    expect(S.c1).toBeTruthy();
  });
});
