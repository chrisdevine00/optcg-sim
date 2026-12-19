/**
 * OP04-105 Charlotte Amande (Yellow Character, cost 3, 3000, Counter +2000, {Big Mom Pirates},
 * <Slash>).
 * "[Activate: Main] [Once Per Turn] You may trash 1 card with a [Trigger] from your hand: Rest up
 * to 1 of your opponent's Characters with a cost of 2 or less."
 * No official Q&A names this card. Scenery: Speed OP01-104 (Character with a [Trigger]),
 * Narikabura Arrow ST09-014 (Event with a [Trigger]), Marco OP01-023 (no [Trigger]).
 */
import { describe, expect, it } from 'vitest';
import { act } from '../helpers.ts';
import {
  abilities,
  accept,
  canActivate,
  chars,
  choices,
  choose,
  chooseNone,
  donOf,
  hand,
  kind,
  mine,
  payWith,
  skipUnusable,
  trash,
  V,
} from './helpers-op04-ind-g5.ts';

const AMANDE = 'OP04-105';
const SPEED = V.speed; // [Trigger] Play this card.
const ARROW = 'ST09-014'; // Event with a [Trigger]

function setup(handCards: string[], p2chars: string[] = [V.c1, V.c2]) {
  return mine({ characters: [AMANDE], hand: handCards }, { characters: p2chars });
}
/** Activate and accept the "you may" if asked (choosing to activate is choosing to pay). */
function start(g: ReturnType<typeof setup>) {
  const a = g.find('p1', 'characters', AMANDE);
  act(g, { type: 'activate', card: a, ability: abilities(g, a)[0]! });
  skipUnusable(g, 'p1');
  if (kind(g) === 'optional') accept(g);
}
const isRested = (g: ReturnType<typeof setup>, c: string) =>
  g.card(g.find('p2', 'characters', c)).rested;

describe('OP04-105 Charlotte Amande: [Activate: Main][Once Per Turn] trash a [Trigger] card from hand: rest a cost-2-or-less Character', () => {
  it('trashes the [Trigger] card and rests the chosen cost-2 Character', () => {
    const g = setup([SPEED]);
    start(g);
    payWith(g, [g.find('p1', 'hand', SPEED)]);
    expect(kind(g)).toBe('choose');
    choose(g, [g.find('p2', 'characters', V.c2)]);
    expect(trash(g)).toEqual([SPEED]);
    expect(isRested(g, V.c2)).toBe(true);
    expect(isRested(g, V.c1)).toBe(false);
  });

  it('an Event with a [Trigger] also pays the cost', () => {
    const g = setup([ARROW]);
    start(g);
    payWith(g, [g.find('p1', 'hand', ARROW)]);
    choose(g, [g.find('p2', 'characters', V.c1)]);
    expect(trash(g)).toEqual([ARROW]);
    expect(isRested(g, V.c1)).toBe(true);
  });

  it('only a card with a [Trigger] can pay: with Marco and Speed in hand, only Speed is trashable', () => {
    const g = setup([V.c3, SPEED]);
    start(g);
    // The single eligible card may be taken automatically; either way Marco must stay.
    payWith(g, [g.find('p1', 'hand', SPEED)]);
    if (kind(g) === 'choose') choose(g, [g.find('p2', 'characters', V.c1)]);
    expect(trash(g)).toEqual([SPEED]);
    expect(hand(g)).toEqual([V.c3]);
  });

  it('no [Trigger] card in hand: the cost cannot be paid and no Character is rested', () => {
    const g = setup([V.c3, V.c4]);
    const a = g.find('p1', 'characters', AMANDE);
    if (canActivate(g, a)) {
      act(g, { type: 'activate', card: a, ability: abilities(g, a)[0]! });
      skipUnusable(g, 'p1');
    }
    expect(trash(g)).toEqual([]);
    expect(isRested(g, V.c1)).toBe(false);
    expect(isRested(g, V.c2)).toBe(false);
    expect(hand(g)).toHaveLength(2);
  });

  it('targets: cost 1 and 2 are offered, cost 3 is not', () => {
    const g = setup([SPEED], [V.c1, V.c2, V.c3]);
    start(g);
    payWith(g, [g.find('p1', 'hand', SPEED)]);
    expect(
      choices(g)
        .map((i) => g.card(i).card)
        .sort(),
    ).toEqual([V.c1, V.c2].sort());
  });

  it('"up to 1": may rest nobody; the trashed card stays trashed', () => {
    const g = setup([SPEED]);
    start(g);
    payWith(g, [g.find('p1', 'hand', SPEED)]);
    chooseNone(g);
    expect(trash(g)).toEqual([SPEED]);
    expect(isRested(g, V.c1)).toBe(false);
    expect(isRested(g, V.c2)).toBe(false);
  });

  it('rests only one Character per use', () => {
    const g = setup([SPEED]);
    start(g);
    payWith(g, [g.find('p1', 'hand', SPEED)]);
    choose(g, [g.find('p2', 'characters', V.c1)]);
    expect(isRested(g, V.c2)).toBe(false);
  });

  it('[Once Per Turn]: a second [Trigger] card in hand cannot be used for another activation', () => {
    const g = setup([SPEED, ARROW]);
    start(g);
    payWith(g, [g.find('p1', 'hand', SPEED)]);
    choose(g, [g.find('p2', 'characters', V.c1)]);
    expect(kind(g)).toBe('main');
    expect(canActivate(g, g.find('p1', 'characters', AMANDE))).toBe(false);
  });

  it('resting is not a K.O.: the Character stays on the field', () => {
    const g = setup([SPEED]);
    start(g);
    payWith(g, [g.find('p1', 'hand', SPEED)]);
    choose(g, [g.find('p2', 'characters', V.c2)]);
    expect(chars(g, 'p2').sort()).toEqual([V.c1, V.c2].sort());
  });

  it('it costs no DON!!: activating leaves every DON!! active', () => {
    const g = setup([SPEED]);
    start(g);
    payWith(g, [g.find('p1', 'hand', SPEED)]);
    choose(g, [g.find('p2', 'characters', V.c1)]);
    expect(donOf(g, 'p1')).toMatchObject({ active: 10, rested: 0 });
    expect(kind(g)).toBe('main');
  });
});
