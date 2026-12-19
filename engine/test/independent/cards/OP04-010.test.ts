/**
 * OP04-010 Tony Tony.Chopper (Character, Red, cost 3, 4000, {Animal}/{Alabasta}/{Straw Hat Crew}).
 * "[On Play] Play up to 1 [Animal] type Character card with 3000 power or less from your hand."
 * Scenery in hand: ST01-003 Karoo (Animal, 3000), OP01-010 Komachiyo (Animal, 3000), OP03-035
 * Momoo (Animal, 4000), P-015 Sunny-Kun (not Animal, 3000), OP02-084 Blugori (Animal, 3000).
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import {
  board,
  choose,
  choices,
  chooseNone,
  don,
  hand,
  kind,
  myTurn,
  play,
  SC,
  side,
  trash,
} from './helpers-op04-ind-g1.ts';

const CHOPPER = 'OP04-010';
const KOMACHIYO = 'OP01-010';
const MOMOO = 'OP03-035';

function game(extraHand: string[], p1: Partial<PlayerSpec> = {}) {
  const g = myTurn(
    side(SC.luffy, SC.c1, {
      hand: [CHOPPER, ...extraHand],
      costArea: { active: 3, rested: 0 },
      ...p1,
    }),
    side(SC.croc, SC.mohji),
  );
  play(g, g.find('p1', 'hand', CHOPPER));
  return g;
}

describe('OP04-010 Chopper: [On Play] play up to 1 {Animal} Character with 3000 power or less from hand', () => {
  it('happy path: Karoo (Animal, 3000) is played from hand for free and enters active', () => {
    const g = game([SC.karoo]);
    choose(g, [g.find('p1', 'hand', SC.karoo)]);
    expect(board(g, 'p1').sort()).toEqual([CHOPPER, SC.karoo].sort());
    expect(hand(g, 'p1')).toEqual([]);
    expect(g.card(g.find('p1', 'characters', SC.karoo)).rested).toBe(false);
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 3 }); // only Chopper's own cost
  });

  it('"3000 or less" is inclusive and a 4000-power {Animal} is not offered', () => {
    const g = game([SC.karoo, MOMOO]);
    expect(choices(g).map((i) => g.card(i).card)).toEqual([SC.karoo]);
    chooseNone(g);
  });

  it('a 3000-power Character that is not {Animal} is not offered', () => {
    const g = game([SC.karoo, SC.c1]);
    expect(choices(g).map((i) => g.card(i).card)).toEqual([SC.karoo]);
    chooseNone(g);
  });

  it('"up to 1": choosing none plays nothing', () => {
    const g = game([SC.karoo]);
    chooseNone(g);
    expect(board(g, 'p1')).toEqual([CHOPPER]);
    expect(hand(g, 'p1')).toEqual([SC.karoo]);
  });

  it('only one card is played when two qualify', () => {
    const g = game([SC.karoo, KOMACHIYO]);
    expect(choices(g)).toHaveLength(2);
    choose(g, [g.find('p1', 'hand', KOMACHIYO)]);
    expect(board(g, 'p1').sort()).toEqual([CHOPPER, KOMACHIYO].sort());
    expect(hand(g, 'p1')).toEqual([SC.karoo]);
    expect(kind(g)).toBe('main');
  });

  it('only cards in hand: an {Animal} in the deck or trash is not offered', () => {
    const g = game([], { trash: [SC.karoo], deck: [KOMACHIYO, SC.c1, SC.c1] });
    expect(choices(g)).toEqual([]);
    if (kind(g) === 'choose') chooseNone(g);
    expect(kind(g)).toBe('main');
    expect(board(g, 'p1')).toEqual([CHOPPER]);
  });

  it('no qualifying card in hand: nothing is asked', () => {
    const g = game([MOMOO, SC.c1]);
    expect(choices(g)).toEqual([]);
    if (kind(g) === 'choose') chooseNone(g);
    expect(kind(g)).toBe('main');
    expect(hand(g, 'p1').sort()).toEqual([MOMOO, SC.c1].sort());
  });

  it('Chopper’s effect does not play another Chopper-like Event/Stage: only Characters (Chopper itself is on the field)', () => {
    const g = game([SC.karoo]);
    expect(choices(g).map((i) => g.card(i).card)).not.toContain(CHOPPER);
    chooseNone(g);
    expect(trash(g, 'p1')).toEqual([]);
  });

  it('a second Chopper in hand (4000 power) is not offered', () => {
    const g = game([CHOPPER]);
    expect(choices(g)).toEqual([]); // the second Chopper has 4000 power
    if (kind(g) === 'choose') chooseNone(g);
    expect(kind(g)).toBe('main');
    expect(hand(g, 'p1')).toEqual([CHOPPER]);
  });
});
