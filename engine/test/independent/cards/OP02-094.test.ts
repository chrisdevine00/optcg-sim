/**
 * OP02-094 Isuka (Black Character, cost 3, 4000, Counter +1000, type Navy).
 *
 * Card text: "[DON!! x1] [Once Per Turn] When this Character battles and K.O.'s your opponent's
 * Character, set this Character as active."
 *
 * Rules: [DON!! x1] needs at least 1 DON!! given to this Character. The effect needs a battle in
 * which this Character K.O.'s a Character (attacking a Leader does not count). [Once Per Turn] limits
 * it to one activation per turn. An attacking Character is rested when it attacks (CR 7-1-1).
 */
import { describe, expect, it } from 'vitest';
import { act, attack } from '../helpers.ts';
import { C, kind, mine, OP, sorted } from './helpers-op02-ind-g4.ts';
import type { TestGame } from '../../fixtures/index.ts';

const ME = OP.isuka;

/** p1 has Isuka (with `don` DON!! given) and p2 has the listed rested Characters. */
function start(don: number, p2Chars: (string | { card: string; rested: boolean })[]) {
  return mine(
    { characters: [{ card: ME, don }], costArea: { active: 10 - don, rested: 0 } },
    { characters: p2Chars },
  );
}

function swing(g: TestGame, target: string) {
  attack(g, g.find('p1', 'characters', ME), target);
  if (kind(g) === 'block') act(g, { type: 'block', blocker: null });
  if (kind(g) === 'counter') act(g, { type: 'endCounter' });
}

const rested = (card: string) => ({ card, rested: true });

describe('OP02-094 Isuka: [DON!! x1] [Once Per Turn] K.O. a Character in battle, set active', () => {
  it('with 1 DON!! given, K.O.ing a Character in battle sets Isuka active again', () => {
    const g = start(1, [rested(C.c1)]);
    swing(g, g.find('p2', 'characters', C.c1));
    expect(sorted(g, 'p2', 'characters')).toEqual([]);
    expect(g.card(g.find('p1', 'characters', ME)).rested).toBe(false);
  });

  it('with 2 DON!! given ("x1" is a minimum) it still works', () => {
    const g = start(2, [rested(C.c1)]);
    swing(g, g.find('p2', 'characters', C.c1));
    expect(g.card(g.find('p1', 'characters', ME)).rested).toBe(false);
  });

  it('with no DON!! given Isuka stays rested after the K.O.', () => {
    const g = mine({ characters: [ME] }, { characters: [rested(C.c1)] });
    swing(g, g.find('p2', 'characters', C.c1));
    expect(sorted(g, 'p2', 'characters')).toEqual([]);
    expect(g.card(g.find('p1', 'characters', ME)).rested).toBe(true);
  });

  it('attacking the Leader (no Character is K.O.’d): Isuka stays rested', () => {
    const g = start(1, [rested(C.c1)]);
    swing(g, g.leader('p2'));
    expect(g.card(g.find('p1', 'characters', ME)).rested).toBe(true);
  });

  it('the attacked Character survives (more power than Isuka’s 5000): Isuka stays rested', () => {
    const g = start(1, [rested(C.c4)]);
    swing(g, g.find('p2', 'characters', C.c4));
    expect(sorted(g, 'p2', 'characters')).toEqual([C.c4]);
    expect(g.card(g.find('p1', 'characters', ME)).rested).toBe(true);
  });

  it('with the DON!! the boundary holds: 5000 power K.O.s a 5000-power Character', () => {
    const g = start(1, [rested(C.c3)]);
    expect(g.power(g.find('p1', 'characters', ME))).toBe(5000);
    swing(g, g.find('p2', 'characters', C.c3));
    expect(sorted(g, 'p2', 'characters')).toEqual([]);
    expect(g.card(g.find('p1', 'characters', ME)).rested).toBe(false);
  });

  it('being active again it can attack a second time', () => {
    const g = start(1, [rested(C.c1), rested(C.c2)]);
    swing(g, g.find('p2', 'characters', C.c1));
    expect(
      g.legal().some((a) => a.type === 'attack' && a.attacker === g.find('p1', 'characters', ME)),
    ).toBe(true);
  });

  it('[Once Per Turn]: a second K.O. in the same turn does not set it active again', () => {
    const g = start(1, [rested(C.c1), rested(C.c2)]);
    swing(g, g.find('p2', 'characters', C.c1));
    swing(g, g.find('p2', 'characters', C.c2));
    expect(sorted(g, 'p2', 'characters')).toEqual([]);
    expect(g.card(g.find('p1', 'characters', ME)).rested).toBe(true);
  });

  it('K.O.ing the Character that blocked also counts', () => {
    const g = mine(
      { characters: [{ card: ME, don: 1 }], costArea: { active: 9, rested: 0 } },
      { characters: [OP.minokoala] },
    );
    attack(g, g.find('p1', 'characters', ME), g.leader('p2'));
    act(g, { type: 'block', blocker: g.find('p2', 'characters', OP.minokoala) });
    act(g, { type: 'endCounter' });
    expect(sorted(g, 'p2', 'characters')).toEqual([]);
    expect(g.card(g.find('p1', 'characters', ME)).rested).toBe(false);
  });
});
