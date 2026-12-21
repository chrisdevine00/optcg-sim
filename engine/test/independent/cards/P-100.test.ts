/**
 * P-100 Marshall.D.Teach (Black Character, cost 10, 12000, {Blackbeard Pirates}/{The Four Emperors}).
 * "[When Attacking] Negate the effects of your opponent's Leader and all of their Characters during
 * this turn."
 */
import { describe, expect, it } from 'vitest';
import { act, at, atMain, endTurn, finish, kind, LD, pos, VN } from './helpers-prest-ind-g1.ts';

const T = 'P-100';
const RICHIE = 'OP09-054'; // Blue, cost 2, 2000, [Blocker]
const BLOCKER_LEADER = 'OP13-004'; // Sabo Leader: has a static +1000 effect under conditions

const blockers = (g: ReturnType<typeof pos>) =>
  g.legal().flatMap((a) => (a.type === 'block' && a.blocker !== null ? [a.blocker] : []));

describe('P-100 Marshall.D.Teach', () => {
  it('baseline: without Teach, the opponent [Blocker] may block', () => {
    const g = pos({ characters: [VN.c3] }, { characters: [RICHIE] });
    act(g, { type: 'attack', attacker: at(g, 'p1', 'characters', VN.c3), target: g.leader('p2') });
    expect(blockers(g)).toEqual([at(g, 'p2', 'characters', RICHIE)]);
  });

  it('[When Attacking] negates an opponent Character, so its [Blocker] cannot be used this battle', () => {
    const g = pos({ characters: [T] }, { characters: [RICHIE] });
    act(g, { type: 'attack', attacker: at(g, 'p1', 'characters', T), target: g.leader('p2') });
    expect(blockers(g)).toEqual([]);
  });

  it('marks every opponent Character as negated', () => {
    const g = pos({ characters: [T] }, { characters: [RICHIE, VN.c3, VN.c5] });
    act(g, { type: 'attack', attacker: at(g, 'p1', 'characters', T), target: g.leader('p2') });
    for (const c of [RICHIE, VN.c3, VN.c5]) {
      expect(g.card(at(g, 'p2', 'characters', c)).negated).toBe(true);
    }
  });

  it("negates the opponent's Leader too", () => {
    const g = pos({ characters: [T] }, { leader: BLOCKER_LEADER });
    expect(g.card(g.leader('p2')).negated).toBeFalsy();
    act(g, { type: 'attack', attacker: at(g, 'p1', 'characters', T), target: g.leader('p2') });
    expect(g.card(g.leader('p2')).negated).toBe(true);
  });

  it('does not negate my own cards', () => {
    const g = pos({ characters: [T, RICHIE] }, { characters: [VN.c3] });
    act(g, { type: 'attack', attacker: at(g, 'p1', 'characters', T), target: g.leader('p2') });
    expect(g.card(at(g, 'p1', 'characters', RICHIE)).negated).toBeFalsy();
    expect(g.card(g.leader('p1')).negated).toBeFalsy();
  });

  it('another attacker of mine does not negate anything', () => {
    const g = pos({ characters: [T, VN.c3] }, { characters: [RICHIE] });
    act(g, { type: 'attack', attacker: at(g, 'p1', 'characters', VN.c3), target: g.leader('p2') });
    expect(g.card(at(g, 'p2', 'characters', RICHIE)).negated).toBeFalsy();
    expect(blockers(g)).toEqual([at(g, 'p2', 'characters', RICHIE)]);
  });

  it('works when attacking a Character as well as the Leader', () => {
    const g = pos({ characters: [T] }, { characters: [RICHIE, { card: VN.c3, rested: true }] });
    act(g, {
      type: 'attack',
      attacker: at(g, 'p1', 'characters', T),
      target: at(g, 'p2', 'characters', VN.c3),
    });
    expect(blockers(g)).toEqual([]);
    expect(g.card(at(g, 'p2', 'characters', RICHIE)).negated).toBe(true);
  });

  it('the attack still lands: the Leader takes the hit (12000 power vs Leader 5000)', () => {
    const g = pos({ characters: [T] }, { characters: [RICHIE] });
    act(g, { type: 'attack', attacker: at(g, 'p1', 'characters', T), target: g.leader('p2') });
    act(g, { type: 'block', blocker: null });
    finish(g);
    expect(g.life('p2')).toBe(2);
  });

  it('the negation lasts only "during this turn": next turn the opponent Characters are not negated', () => {
    const g = pos({ characters: [T] }, { characters: [RICHIE] });
    act(g, { type: 'attack', attacker: at(g, 'p1', 'characters', T), target: g.leader('p2') });
    act(g, { type: 'block', blocker: null });
    finish(g);
    expect(atMain(g)).toBe(true);
    endTurn(g);
    expect(kind(g)).not.toBeNull();
    expect(g.card(at(g, 'p2', 'characters', RICHIE)).negated).toBeFalsy();
    void LD;
  });
});
