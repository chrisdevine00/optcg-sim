/**
 * ST14-012 Monkey.D.Luffy (Black Character, cost 8, 10000, no Counter, {Straw Hat Crew}).
 * "If you have a Character with a cost of 10 or more, this Character gains [Rush]."
 * Official Q&A: if this Character itself has cost 10 or more, it gains [Rush].
 */
import { describe, expect, it } from 'vitest';
import {
  activate,
  at,
  kind,
  LDR,
  mk,
  pick,
  S,
  SH,
  costOf,
  playFromHand,
  hand,
} from './helpers-st10-14-ind-g2.ts';

const LU = 'ST14-012';
const canAttackNow = (g: ReturnType<typeof mk>, id: string) =>
  g.legal().some((a) => a.type === 'attack' && a.attacker === id);

describe('ST14-012 Monkey.D.Luffy', () => {
  it('with a 10-cost Character it has [Rush]: it can attack the turn it is played', () => {
    const g = mk({ leader: LDR.black, hand: [LU], characters: [S.c10] });
    playFromHand(g, LU);
    expect(canAttackNow(g, at(g, 'p1', 'characters', LU))).toBe(true);
  });

  it('without a 10-cost Character it has no [Rush]: it cannot attack the turn it is played', () => {
    const g = mk({ leader: LDR.black, hand: [LU], characters: [SH.c8] });
    playFromHand(g, LU);
    expect(canAttackNow(g, at(g, 'p1', 'characters', LU))).toBe(false);
  });

  it('an 8-cost Character is not enough', () => {
    const g = mk({ leader: LDR.black, hand: [LU], characters: [{ card: SH.c8, don: 0 }] });
    playFromHand(g, LU);
    expect(canAttackNow(g, at(g, 'p1', 'characters', LU))).toBe(false);
  });

  it('with the Leader ST14-001 (+1 cost) Luffy is cost 9, still not enough alone', () => {
    const g = mk({ leader: { card: LDR.luffyB, don: 1 }, hand: [LU] });
    playFromHand(g, LU);
    expect(costOf(g, at(g, 'p1', 'characters', LU))).toBe(9);
    expect(canAttackNow(g, at(g, 'p1', 'characters', LU))).toBe(false);
  });

  it('Q&A: Luffy himself with cost 10 (8 +2 Jinbe) has [Rush]', () => {
    const g = mk({ leader: LDR.black, hand: [LU], characters: ['ST14-004'] });
    playFromHand(g, LU);
    expect(canAttackNow(g, at(g, 'p1', 'characters', LU))).toBe(false);
    activate(g, at(g, 'p1', 'characters', 'ST14-004'));
    pick(g, at(g, 'p1', 'characters', LU));
    expect(costOf(g, at(g, 'p1', 'characters', LU))).toBe(10);
    expect(canAttackNow(g, at(g, 'p1', 'characters', LU))).toBe(true);
  });

  it('a 10-cost Character of the opponent does not give [Rush]', () => {
    const g = mk({ leader: LDR.black, hand: [LU] }, { characters: [S.c10] });
    playFromHand(g, LU);
    expect(canAttackNow(g, at(g, 'p1', 'characters', LU))).toBe(false);
  });

  it('[Rush] lets it attack the opponent Leader and also Characters', () => {
    const g = mk(
      { leader: LDR.black, hand: [LU], characters: [S.c10] },
      { characters: [{ card: S.c1, rested: true }] },
    );
    playFromHand(g, LU);
    const luffy = at(g, 'p1', 'characters', LU);
    const targets = g
      .legal()
      .filter((a) => a.type === 'attack' && a.attacker === luffy)
      .map((a) => (a as { target: string }).target);
    expect(targets).toContain(g.leader('p2'));
    expect(targets).toContain(at(g, 'p2', 'characters', S.c1));
  });

  it('when the 10-cost Character leaves, the granted [Rush] ends (it stays on the field, a Character not played this turn is unaffected)', () => {
    const g = mk({ leader: LDR.black, characters: [{ card: LU, playedThisTurn: true }, S.c10] });
    expect(canAttackNow(g, at(g, 'p1', 'characters', LU))).toBe(true);
    const g2 = mk({ leader: LDR.black, characters: [{ card: LU, playedThisTurn: true }] });
    expect(canAttackNow(g2, at(g2, 'p1', 'characters', LU))).toBe(false);
    expect(kind(g2)).toBe('main');
    void hand;
  });

  it('on the field with no restrictions: 10000 power', () => {
    const g = mk({ leader: LDR.black, characters: [LU] });
    expect(g.power(at(g, 'p1', 'characters', LU))).toBe(10000);
  });
});
