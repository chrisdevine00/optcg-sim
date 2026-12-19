/**
 * OP02-090 Hydra (Purple Event, cost 1, type Impel Down).
 *
 * Card text: "[Main] DON!! −1 (You may return the specified number of DON!! cards from your field to your
 * DON!! deck.): Give up to 1 of your opponent's Characters −3000 power during this turn. [Trigger] If
 * your opponent has 6 or more DON!! cards on their field, your opponent returns 1 DON!! card from
 * their field to their DON!! deck."
 *
 * Official Q&A (OP02-090): the opponent chooses which DON!! card they return with the [Trigger], and
 * may return a DON!! given to their Character or Leader.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, passBlock, play } from '../helpers.ts';
import {
  accept,
  C,
  choiceCards,
  choose,
  chooseNone,
  decline,
  decider,
  donChoices,
  donOf,
  endTurnOf,
  kind,
  LD,
  mine,
  OP,
  payDon,
  sorted,
  theirs,
} from './helpers-op02-ind-g4.ts';
import type { TestGame } from '../../fixtures/index.ts';

const ME = OP.hydra;

function start(p1 = {}, p2 = {}) {
  const g = mine({ hand: [ME], ...p1 }, { characters: [C.c4, C.c2], ...p2 });
  play(g, g.find('p1', 'hand', ME));
  // The engine asks whether to pay DON!! −1 and then which DON!! pays it.
  if (kind(g) === 'optional') accept(g);
  if (kind(g) === 'choose' && donChoices(g).length) payDon(g, 1);
  return g;
}

describe('OP02-090 Hydra: [Main] DON!! −1: up to 1 opposing Character gets −3000 power this turn', () => {
  it('the chosen Character gets −3000 power (6000 becomes 3000)', () => {
    const g = start();
    const t = g.find('p2', 'characters', C.c4);
    choose(g, [t]);
    expect(g.power(t)).toBe(3000);
    expect(g.power(g.find('p2', 'characters', C.c2))).toBe(4000);
  });

  it('offers only opposing Characters, not their Leader and not my own Characters', () => {
    const g = start({ characters: [C.c3] });
    expect(choiceCards(g)).toEqual([C.c2, C.c4].sort());
  });

  it('"up to 1": only one Character is affected', () => {
    const g = start();
    choose(g, [g.find('p2', 'characters', C.c2)]);
    expect(g.power(g.find('p2', 'characters', C.c4))).toBe(6000);
  });

  it('"up to 1": may choose nobody, and the DON!! is already returned', () => {
    const g = start();
    chooseNone(g);
    expect(g.power(g.find('p2', 'characters', C.c4))).toBe(6000);
    expect(donOf(g, 'p1').deck).toBe(1);
  });

  it('costs 1 DON!! to play plus DON!! −1: 1 rested, 1 returned, Event goes to the trash', () => {
    const g = start();
    choose(g, [g.find('p2', 'characters', C.c4)]);
    expect(donOf(g, 'p1')).toMatchObject({ deck: 1, active: 8, rested: 1 });
    expect(sorted(g, 'p1', 'trash')).toEqual([ME]);
  });

  it('works with a single DON!! on the field: the rested DON!! that paid the cost is returned', () => {
    const g = start({ costArea: { active: 1, rested: 0 } });
    choose(g, [g.find('p2', 'characters', C.c4)]);
    expect(donOf(g, 'p1')).toMatchObject({ deck: 10, active: 0, rested: 0 });
  });

  it('a −3000 Character loses a battle it would have won: my 5000 Character K.O.s the 3000 attacker', () => {
    const g = start({ characters: [C.c3] }, { characters: [{ card: C.c4, rested: true }] });
    choose(g, [g.find('p2', 'characters', C.c4)]);
    attack(g, g.find('p1', 'characters', C.c3), g.find('p2', 'characters', C.c4));
    act(g, { type: 'block', blocker: null });
    act(g, { type: 'endCounter' });
    expect(sorted(g, 'p2', 'characters')).toEqual([]);
  });

  it('without Hydra the same 5000 attack on a 6000 Character does nothing (baseline)', () => {
    const g = mine({ characters: [C.c3] }, { characters: [{ card: C.c4, rested: true }] });
    attack(g, g.find('p1', 'characters', C.c3), g.find('p2', 'characters', C.c4));
    act(g, { type: 'block', blocker: null });
    act(g, { type: 'endCounter' });
    expect(sorted(g, 'p2', 'characters')).toEqual([C.c4]);
  });

  it('declining DON!! −1: no DON!! is returned and nobody gets −3000', () => {
    const g = mine({ hand: [ME] }, { characters: [C.c4] });
    play(g, g.find('p1', 'hand', ME));
    expect(kind(g)).toBe('optional');
    decline(g);
    expect(g.power(g.find('p2', 'characters', C.c4))).toBe(6000);
    expect(donOf(g, 'p1').deck).toBe(0);
    expect(kind(g)).toBe('main');
  });

  it('the −3000 lasts this turn only', () => {
    const g = start();
    const t = g.find('p2', 'characters', C.c4);
    choose(g, [t]);
    endTurnOf(g, 'p1');
    expect(g.power(t)).toBe(6000);
  });
});

describe('OP02-090 Hydra: [Trigger] if the opponent has 6 or more DON!!, they return 1', () => {
  function trigger(p2Don: { active: number; rested: number }, p2 = {}, activate = true): TestGame {
    const g = theirs(
      { life: [ME, C.fill, C.fill, C.fill] },
      { costArea: p2Don, characters: [C.c3], ...p2 },
    );
    attack(g, g.find('p2', 'characters', C.c3), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate });
    return g;
  }

  it('with 6 DON!! on their field the opponent returns 1 and chooses which', () => {
    const g = trigger({ active: 4, rested: 2 });
    expect(decider(g)).toBe('p2');
    payDon(g, 1, 'costActive');
    expect(donOf(g, 'p2')).toMatchObject({ deck: 5, active: 3, rested: 2 });
  });

  it('with 5 DON!! on their field nothing is returned (the boundary)', () => {
    const g = trigger({ active: 3, rested: 2 });
    expect(kind(g)).not.toBe('choose');
    expect(donOf(g, 'p2')).toMatchObject({ deck: 5, active: 3, rested: 2 });
  });

  it('Q&A: DON!! given to their Leader count, and one of them can be returned', () => {
    const g = trigger({ active: 0, rested: 0 }, { leader: { card: LD.luffy, don: 6 } });
    if (kind(g) === 'choose') payDon(g, 1, 'given', g.leader('p2'));
    expect(donOf(g, 'p2')).toMatchObject({ given: 5, deck: 5 });
  });

  it('exactly 1 DON!! is returned even with 10 on the field', () => {
    const g = trigger({ active: 10, rested: 0 });
    if (kind(g) === 'choose') payDon(g, 1);
    expect(donOf(g, 'p2')).toMatchObject({ deck: 1, active: 9 });
  });

  it('not using the [Trigger]: Hydra goes to the hand and the opponent keeps their DON!!', () => {
    const g = trigger({ active: 6, rested: 0 }, {}, false);
    expect(sorted(g, 'p1', 'hand')).toEqual([ME]);
    expect(donOf(g, 'p2')).toMatchObject({ deck: 4, active: 6 });
  });
});
