/**
 * OP02-091 Venom Road (Purple Event, cost 3, type Impel Down).
 *
 * Card text: "[Main] Add up to 1 DON!! card from your DON!! deck and set it as active. [Trigger] If
 * your opponent has 6 or more DON!! cards on their field, your opponent returns 1 DON!! card from
 * their field to their DON!! deck."
 *
 * Official Q&A (OP02-091): the opponent chooses which DON!! card they return with the [Trigger]. "Up
 * to 1" lets the player add none (CR 8-4-4-1). The DON!! is added active ("set it as active").
 */
import { describe, expect, it } from 'vitest';
import { act, attack, passBlock, play } from '../helpers.ts';
import {
  C,
  decider,
  decisionKind,
  donOf,
  kind,
  LD,
  mine,
  OP,
  payDon,
  pickNumber,
  sorted,
  theirs,
} from './helpers-op02-ind-g4.ts';
import type { TestGame } from '../../fixtures/index.ts';

const ME = OP.venomRoad;

function start(p1 = {}) {
  const g = mine({ hand: [ME], costArea: { active: 5, rested: 0 }, ...p1 });
  play(g, g.find('p1', 'hand', ME));
  return g;
}

describe('OP02-091 Venom Road: [Main] add up to 1 DON!! from the DON!! deck, set active', () => {
  it('adds 1 DON!! to the cost area, active, from the DON!! deck', () => {
    const g = start();
    if (kind(g) === 'choose') pickNumber(g, 1);
    // 5 DON!!: 3 rested for the Event, 1 added active.
    expect(donOf(g, 'p1')).toMatchObject({ deck: 4, active: 3, rested: 3 });
  });

  it('the added DON!! is active, not rested', () => {
    const g = start();
    if (kind(g) === 'choose') pickNumber(g, 1);
    expect(donOf(g, 'p1').rested).toBe(3);
    expect(donOf(g, 'p1').active).toBe(3);
  });

  it('"up to 1": the player may add none', () => {
    const g = start();
    expect(kind(g)).toBe('choose');
    pickNumber(g, 0);
    expect(donOf(g, 'p1')).toMatchObject({ deck: 5, active: 2, rested: 3 });
  });

  it('adds only 1 DON!!, never more', () => {
    const g = start();
    if (kind(g) === 'choose') pickNumber(g, 1);
    expect(donOf(g, 'p1').deck).toBe(4);
  });

  it('with an empty DON!! deck nothing is added', () => {
    const g = start({ costArea: { active: 10, rested: 0 } });
    if (kind(g) === 'choose') pickNumber(g, 1);
    expect(donOf(g, 'p1')).toMatchObject({ deck: 0, active: 7, rested: 3 });
  });

  it('the Event goes to the trash and the turn goes on', () => {
    const g = start();
    if (kind(g) === 'choose') pickNumber(g, 1);
    expect(sorted(g, 'p1', 'trash')).toEqual([ME]);
    expect(decisionKind(g)).toBe('main');
  });

  it('the opponent’s DON!! is not touched by the [Main] effect', () => {
    const g = start();
    if (kind(g) === 'choose') pickNumber(g, 1);
    expect(donOf(g, 'p2')).toMatchObject({ deck: 10, active: 0, rested: 0 });
  });
});

describe('OP02-091 Venom Road: [Trigger] if the opponent has 6 or more DON!!, they return 1', () => {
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

  it('with 6 DON!! on their field the opponent returns 1; the opponent chooses which', () => {
    const g = trigger({ active: 4, rested: 2 });
    expect(decider(g)).toBe('p2');
    payDon(g, 1, 'costRested');
    expect(donOf(g, 'p2')).toMatchObject({ deck: 5, active: 4, rested: 1 });
  });

  it('with 5 DON!! on their field nothing is returned (the boundary)', () => {
    const g = trigger({ active: 3, rested: 2 });
    expect(kind(g)).not.toBe('choose');
    expect(donOf(g, 'p2')).toMatchObject({ deck: 5, active: 3, rested: 2 });
  });

  it('DON!! given to their Leader count toward the 6 and can be returned', () => {
    const g = trigger({ active: 0, rested: 0 }, { leader: { card: LD.luffy, don: 6 } });
    if (kind(g) === 'choose') payDon(g, 1, 'given', g.leader('p2'));
    expect(donOf(g, 'p2')).toMatchObject({ given: 5, deck: 5 });
  });

  it('not using the [Trigger]: Venom Road goes to the hand and the opponent keeps their DON!!', () => {
    const g = trigger({ active: 6, rested: 0 }, {}, false);
    expect(sorted(g, 'p1', 'hand')).toEqual([ME]);
    expect(donOf(g, 'p2')).toMatchObject({ deck: 4, active: 6 });
  });

  it('using the [Trigger] does not add a DON!! to my own field (the [Main] effect is not the Trigger)', () => {
    const g = trigger({ active: 6, rested: 0 });
    if (kind(g) === 'choose') payDon(g, 1);
    expect(donOf(g, 'p1')).toMatchObject({ deck: 5, active: 5 });
  });
});
