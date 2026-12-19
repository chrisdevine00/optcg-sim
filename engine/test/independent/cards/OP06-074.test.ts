/**
 * OP06-074 Zephyr (Character, Purple, cost 7, 7000, {FILM}/{Navy}).
 *
 * Card text: "[On Play] DON!! -1 (You may return the specified number of DON!! cards from your field
 * to your DON!! deck.): Negate the effect of up to 1 of your opponent's Characters during this
 * turn. Then, if that Character has 5000 power or less, K.O. it."
 *
 * Rules: DON!! -1 is an optional cost; "up to 1"; the K.O. needs the negated Character's power at
 * that moment (including modifiers) to be 5000 or less. Q&A (OP06-074): a Character K.O.'d this
 * way does not activate its [On K.O.] (its effect is negated); a Character's power at that
 * moment counts (a 7000 Character reduced to 5000 by -2000 can be K.O.'d; not reproducible here
 * without a cheap scripted -2000 source).
 */
import { describe, expect, it } from 'vitest';
import {
  attack,
  noDefence,
  blockers,
  chars,
  drive,
  fieldDon,
  hand,
  kind,
  playCard,
  start,
  trash,
  V,
} from './helpers-op06-ind-g3.ts';

const ID = 'OP06-074';
const KAIDO = 'OP17-042'; // Rocks Pirates, cost 4, 6000, [Blocker]
const FRANKY = 'OP09-072'; // cost 4, 5000, [Blocker]
const JIGORO = 'OP06-084'; // cost 2, 3000, [On K.O.] up to 1 Leader/Character +1000 this turn

function game(opp: string[], p1: Record<string, unknown> = {}) {
  return start({ p1: { hand: [ID], ...p1 }, p2: { characters: opp } });
}

describe('OP06-074 Zephyr: [On Play] DON!! -1: negate up to 1 opponent Character, then K.O. it if 5000 power or less', () => {
  it("a 4000-power Character is negated and K.O.'d; DON!! -1 is paid", () => {
    const g = game([V.c2]);
    playCard(g, ID);
    drive(g, { targets: [V.c2] });
    expect(chars(g, 'p2')).toEqual([]);
    expect(trash(g, 'p2')).toEqual([V.c2]);
    expect(fieldDon(g)).toBe(9);
  });

  it('5000 power is "5000 or less": K.O.\'d', () => {
    const g = game([V.c3]);
    playCard(g, ID);
    drive(g, { targets: [V.c3] });
    expect(trash(g, 'p2')).toEqual([V.c3]);
  });

  it("a 6000-power Character is negated but not K.O.'d: it stays and loses its [Blocker]", () => {
    const g = game([KAIDO]);
    playCard(g, ID);
    drive(g, { targets: [KAIDO] });
    expect(chars(g, 'p2')).toEqual([KAIDO]);
    attack(g, g.leader('p1'), g.leader('p2'));
    expect(kind(g)).toBe('block');
    expect(blockers(g)).toEqual([]);
  });

  it('control: an un-negated 6000 [Blocker] can block', () => {
    const g = game([KAIDO]);
    attack(g, g.leader('p1'), g.leader('p2'));
    expect(blockers(g)).toEqual([g.find('p2', 'characters', KAIDO)]);
  });

  it('only the chosen Character is negated: a second [Blocker] still blocks', () => {
    const g = game([KAIDO, FRANKY]);
    playCard(g, ID);
    drive(g, { targets: [KAIDO] });
    attack(g, g.leader('p1'), g.leader('p2'));
    expect(blockers(g)).toEqual([g.find('p2', 'characters', FRANKY)]);
  });

  it("Q&A: a Character K.O.'d this way does not activate its [On K.O.] (Jigoro's +1000 to the opponent's Leader)", () => {
    const g = game([JIGORO]);
    playCard(g, ID);
    drive(g, { targets: [JIGORO] });
    expect(trash(g, 'p2')).toEqual([JIGORO]);
    expect(g.power(g.leader('p2'))).toBe(5000);
  });

  it("control: when Jigoro is K.O.'d in battle (not negated) its [On K.O.] works (+1000 on the Leader)", () => {
    const g = start({ p2: { characters: [{ card: JIGORO, rested: true }] } });
    attack(g, g.leader('p1'), g.find('p2', 'characters', JIGORO));
    noDefence(g);
    drive(g, { targets: ['ST01-001'] });
    expect(trash(g, 'p2')).toEqual([JIGORO]);
    expect(g.power(g.leader('p2'))).toBe(6000);
  });

  it("a 7000-power vanilla Character is not K.O.'d (the 5000 limit is on its power when the K.O. is checked)", () => {
    const g = game([V.c5]);
    playCard(g, ID);
    drive(g, { targets: [V.c5] });
    expect(chars(g, 'p2')).toEqual([V.c5]);
    expect(trash(g, 'p2')).toEqual([]);
  });

  it('"up to 1": may choose none, nothing is negated or K.O.\'d', () => {
    const g = game([V.c2]);
    playCard(g, ID);
    drive(g, { targets: [] });
    expect(chars(g, 'p2')).toEqual([V.c2]);
  });

  it('declining the DON!! -1: no DON!! returned and no K.O.', () => {
    const g = game([V.c2]);
    playCard(g, ID);
    drive(g, { accept: false });
    expect(chars(g, 'p2')).toEqual([V.c2]);
    expect(fieldDon(g)).toBe(10);
    expect(hand(g)).toEqual([]);
  });

  it("only one Character: with two small Characters only the chosen one is K.O.'d", () => {
    const g = game([V.c2, V.c1]);
    playCard(g, ID);
    drive(g, { targets: [V.c2, V.c1] });
    expect(trash(g, 'p2')).toHaveLength(1);
    expect(chars(g, 'p2')).toHaveLength(1);
  });
});
