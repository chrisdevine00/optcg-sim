/**
 * OP02-075 Shiki (Purple Character, cost 2, 3000, Counter +2000, types FILM / Golden Lion Pirates).
 *
 * Card text: "[Trigger] DON!! −1 (You may return the specified number of DON!! cards from your field
 * to your DON!! deck.): Play this card."
 *
 * Rules: the [Trigger] is used instead of adding the Life card to the hand (CR 10-1-5); a cost that
 * cannot be paid means the effect cannot be used. DON!! −1 returns one DON!! from the field,
 * rested or active, to the DON!! deck. The card has no other effect.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, passBlock, play } from '../helpers.ts';
import {
  C,
  cardsIn,
  choose,
  decisionKind,
  donOf,
  kind,
  mine,
  OP,
  payDon,
  sorted,
  theirs,
  toCounterStep,
  useCounter,
} from './helpers-op02-ind-g4.ts';
import type { TestGame } from '../../fixtures/index.ts';

const ME = OP.shiki;

/** p2 hits p1's Leader and the top Life card is Shiki; the [Trigger] decision is pending. */
function hit(p1: Parameters<typeof theirs>[0] = {}): TestGame {
  const g = theirs({ life: [ME, C.fill, C.fill, C.fill], ...p1 });
  attack(g, g.leader('p2'), g.leader('p1'));
  passBlock(g);
  act(g, { type: 'endCounter' });
  return g;
}

const canActivate = (g: TestGame) => g.legal().some((a) => a.type === 'trigger' && a.activate);

describe('OP02-075 Shiki: [Trigger] DON!! −1: Play this card', () => {
  it('using the [Trigger] plays Shiki to the Character area, not to the hand', () => {
    const g = hit();
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    expect(sorted(g, 'p1', 'characters')).toEqual([ME]);
    expect(sorted(g, 'p1', 'hand')).toEqual([]);
    expect(g.life('p1')).toBe(3);
  });

  it('returns exactly 1 DON!! from the field to the DON!! deck as the cost', () => {
    const g = hit();
    const before = donOf(g, 'p1');
    act(g, { type: 'trigger', activate: true });
    payDon(g, 1);
    const after = donOf(g, 'p1');
    expect(after.deck).toBe(before.deck + 1);
    expect(after.active + after.rested).toBe(before.active + before.rested - 1);
  });

  it('Shiki enters the field active (not rested)', () => {
    const g = hit();
    act(g, { type: 'trigger', activate: true });
    payDon(g, 1);
    expect(g.card(g.find('p1', 'characters', ME)).rested).toBe(false);
  });

  it('not using the [Trigger]: Shiki is added to the hand and no DON!! is returned', () => {
    const g = hit();
    const before = donOf(g, 'p1');
    act(g, { type: 'trigger', activate: false });
    expect(sorted(g, 'p1', 'hand')).toEqual([ME]);
    expect(sorted(g, 'p1', 'characters')).toEqual([]);
    expect(donOf(g, 'p1')).toEqual(before);
  });

  it('DON!! −1 may be paid with a rested DON!! (all of the field DON!! is rested)', () => {
    const g = hit({ costArea: { active: 0, rested: 3 } });
    expect(canActivate(g)).toBe(true);
    act(g, { type: 'trigger', activate: true });
    payDon(g, 1, 'costRested');
    expect(sorted(g, 'p1', 'characters')).toEqual([ME]);
    expect(donOf(g, 'p1')).toMatchObject({ rested: 2, active: 0, deck: 8 });
  });

  it('with no DON!! on the field the cost cannot be paid: Shiki cannot be played by the [Trigger]', () => {
    const g = hit({ costArea: { active: 0, rested: 0 } });
    if (canActivate(g)) {
      act(g, { type: 'trigger', activate: true });
      if (kind(g) === 'optional') act(g, { type: 'optional', accept: true });
    } else {
      act(g, { type: 'trigger', activate: false });
    }
    expect(sorted(g, 'p1', 'characters')).toEqual([]);
  });

  it('with 5 Characters already on the field the player must trash one to play Shiki', () => {
    const g = hit({ characters: [C.c1, C.c2, C.c3, C.c4, C.c5] });
    act(g, { type: 'trigger', activate: true });
    payDon(g, 1);
    expect(kind(g)).toBe('choose');
    choose(g, [g.find('p1', 'characters', C.c1)]);
    expect(sorted(g, 'p1', 'characters')).toEqual([ME, C.c2, C.c3, C.c4, C.c5].sort());
    expect(sorted(g, 'p1', 'trash')).toEqual([C.c1]);
  });
});

describe('OP02-075 Shiki: played from hand and as a Counter', () => {
  it('played from hand it costs 2, has 3000 power and asks nothing (no [On Play])', () => {
    const g = mine({ hand: [ME] });
    play(g, g.find('p1', 'hand', ME));
    expect(decisionKind(g)).toBe('main');
    expect(donOf(g, 'p1')).toMatchObject({ rested: 2, active: 8, deck: 0 });
    expect(g.power(g.find('p1', 'characters', ME))).toBe(3000);
  });

  it('the [Trigger] is not used when Shiki is played from hand (no DON!! is returned)', () => {
    const g = mine({ hand: [ME, C.c1] });
    play(g, g.find('p1', 'hand', ME));
    expect(donOf(g, 'p1').deck).toBe(0);
  });

  it('as a Counter from hand it gives +2000 power to the Leader', () => {
    const g = theirs({ hand: [ME] }, { characters: [C.c4] });
    toCounterStep(g, g.find('p2', 'characters', C.c4));
    expect(g.power(g.leader('p1'))).toBe(5000);
    useCounter(g, g.find('p1', 'hand', ME), g.leader('p1'));
    expect(g.power(g.leader('p1'))).toBe(7000);
    act(g, { type: 'endCounter' });
    expect(g.life('p1')).toBe(4);
  });
});
