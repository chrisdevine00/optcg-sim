/**
 * OP02-018 Marco (Character, Red, cost 4, 5000, Counter +1000, {Whitebeard Pirates}).
 * "[Blocker] [On K.O.] You may trash 1 card with a type including "Whitebeard Pirates" from your
 * hand: If you have 2 or less Life cards, play this Character card from your trash rested."
 * Q&A (QA-OP02, OP02-018): the Life condition is the number of Life cards you have now.
 */
import { describe, expect, it } from 'vitest';
import type { InstanceId, PlayerSpec } from '@optcg/engine';
import { act } from '../helpers.ts';
import {
  accept,
  attack,
  blockers,
  choices,
  decline,
  decision,
  finishBattle,
  kind,
  payWith,
  rested,
  SC,
  side,
  theirTurn,
  times,
} from './helpers-op02-ind-g1.ts';

const MARCO = 'OP02-018';
const KINGDEW = 'OP02-006'; // Whitebeard Pirates, vanilla
const SQUARD = 'OP02-009'; // Whitebeard Pirates Allies

function game(hand: string[], life: number, marco: PlayerSpec['characters'] = [rested(MARCO)]) {
  return theirTurn(
    side(SC.kid, SC.c1, { hand, life: times(life, SC.c2), characters: marco }),
    side(SC.croc, SC.mohji),
  );
}

/** p2's Leader attacks Marco and wins; stops at the first decision that is not battle. */
function koMarco(g: ReturnType<typeof game>): InstanceId {
  const m = g.find('p1', 'characters', MARCO);
  attack(g, g.leader('p2'), m);
  finishBattle(g);
  return m;
}

const onField = (g: ReturnType<typeof game>) =>
  g.zone('p1', 'characters').map((c) => c.card);
const inTrash = (g: ReturnType<typeof game>) => g.zone('p1', 'trash').map((c) => c.card);

describe('OP02-018 Marco: [Blocker]; [On K.O.] trash a Whitebeard Pirates card: with 2 or less Life, play it from trash rested', () => {
  it('has [Blocker]: when active it is offered as a blocker', () => {
    const g = game([], 3, [MARCO]);
    attack(g, g.leader('p2'), g.leader('p1'));
    expect(blockers(g)).toEqual([g.find('p1', 'characters', MARCO)]);
  });

  it('happy path: K.O.’d, trash Kingdew, 2 Life: Marco returns to the field rested', () => {
    const g = game([KINGDEW], 2);
    koMarco(g);
    expect(kind(g)).toBe('optional');
    accept(g);
    payWith(g, [g.find('p1', 'hand', KINGDEW)]);
    expect(onField(g)).toEqual([MARCO]);
    expect(g.card(g.find('p1', 'characters', MARCO)).rested).toBe(true);
    expect(inTrash(g)).toEqual([KINGDEW]);
  });

  it('3 Life cards: even after paying, the condition fails and Marco stays in the trash', () => {
    const g = game([KINGDEW], 3);
    koMarco(g);
    if (kind(g) === 'optional') {
      accept(g);
      payWith(g, [g.find('p1', 'hand', KINGDEW)]);
    }
    expect(onField(g)).toEqual([]);
    expect(inTrash(g)).toContain(MARCO);
  });

  it('1 Life card and 0 Life cards both satisfy "2 or less"', () => {
    for (const life of [1, 0]) {
      const g = game([KINGDEW], life);
      koMarco(g);
      accept(g);
      payWith(g, [g.find('p1', 'hand', KINGDEW)]);
      expect(onField(g)).toEqual([MARCO]);
    }
  });

  it('a card whose type includes "Whitebeard Pirates" counts even as {Whitebeard Pirates Allies}', () => {
    const g = game([SQUARD], 2);
    koMarco(g);
    accept(g);
    payWith(g, [g.find('p1', 'hand', SQUARD)]);
    expect(onField(g)).toEqual([MARCO]);
    expect(inTrash(g)).toContain(SQUARD);
  });

  it('with no Whitebeard Pirates card in hand the cost cannot be paid: Marco stays in the trash', () => {
    const g = game([SC.c1, SC.c3], 2);
    koMarco(g);
    if (kind(g) === 'optional' && g.legal().some((a) => a.type === 'optional' && a.accept)) {
      accept(g);
    } else if (kind(g) === 'optional') {
      act(g, { type: 'optional', accept: false });
    }
    expect(onField(g)).toEqual([]);
    expect(inTrash(g)).toContain(MARCO);
    expect(g.zone('p1', 'hand')).toHaveLength(2);
  });

  it('only a Whitebeard Pirates card can be trashed to pay (others are not offered)', () => {
    const g = game([SC.c1, KINGDEW], 2);
    koMarco(g);
    accept(g);
    if (kind(g) === 'choose') {
      expect(choices(g)).toEqual([g.find('p1', 'hand', KINGDEW)]);
      payWith(g, [g.find('p1', 'hand', KINGDEW)]);
    }
    expect(inTrash(g)).toContain(KINGDEW);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([SC.c1]);
  });

  it('"You may": declining leaves Marco in the trash and the hand untouched', () => {
    const g = game([KINGDEW], 2);
    koMarco(g);
    decline(g);
    expect(onField(g)).toEqual([]);
    expect(inTrash(g)).toContain(MARCO);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([KINGDEW]);
  });

  it('when K.O.’d it is first in the trash (the effect works from the trash, it does not need to stay on the field)', () => {
    const g = game([], 2);
    koMarco(g);
    expect(inTrash(g)).toContain(MARCO);
    expect(decision(g)?.kind).not.toBe('choose');
  });

  it('it is played rested, so it cannot attack again that turn and is not an active Blocker', () => {
    const g = game([KINGDEW], 2);
    koMarco(g);
    accept(g);
    payWith(g, [g.find('p1', 'hand', KINGDEW)]);
    expect(g.card(g.find('p1', 'characters', MARCO)).rested).toBe(true);
  });
});
