/**
 * OP02-011 Vista (Character, Red, cost 3, 3000, Counter +1000, {Whitebeard Pirates}).
 * "[On Play] K.O. up to 1 of your opponent's Characters with 3000 power or less."
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import {
  choiceCards,
  choose,
  chooseNone,
  choices,
  count,
  don,
  kind,
  myTurn,
  play,
  rested,
  SC,
  side,
} from './helpers-op02-ind-g1.ts';

const V = 'OP02-011';

function game(opp: PlayerSpec['characters'], p1: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(SC.luffy, SC.c1, { hand: [V], costArea: { active: 3, rested: 0 }, ...p1 }),
    side(SC.croc, SC.mohji, { characters: opp }),
  );
}

describe('OP02-011 Vista: [On Play] K.O. up to 1 opposing Character with 3000 power or less', () => {
  it('K.O.s a 3000-power Character (the boundary is inclusive)', () => {
    const g = game([SC.c1]);
    play(g, g.find('p1', 'hand', V));
    choose(g, [g.find('p2', 'characters', SC.c1)]);
    expect(count(g, 'p2', 'characters')).toBe(0);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([SC.c1]);
  });

  it('a 4000-power Character is not offered', () => {
    const g = game([SC.c2, SC.c1]);
    play(g, g.find('p1', 'hand', V));
    expect(choiceCards(g)).toEqual([SC.c1]);
  });

  it('with only 4000+ power Characters there is nothing to K.O.', () => {
    const g = game([SC.c2]);
    play(g, g.find('p1', 'hand', V));
    if (kind(g) === 'choose') chooseNone(g);
    expect(count(g, 'p2', 'characters')).toBe(1);
  });

  it('a rested Character can be K.O.’d too', () => {
    const g = game([rested(SC.c1)]);
    play(g, g.find('p1', 'hand', V));
    choose(g, [g.find('p2', 'characters', SC.c1)]);
    expect(count(g, 'p2', 'characters')).toBe(0);
  });

  it('"up to 1": choosing none K.O.s nothing', () => {
    const g = game([SC.c1]);
    play(g, g.find('p1', 'hand', V));
    chooseNone(g);
    expect(count(g, 'p2', 'characters')).toBe(1);
  });

  it('only 1 is K.O.’d even if two qualify', () => {
    const g = game([SC.c1, SC.p2000]);
    play(g, g.find('p1', 'hand', V));
    expect(choices(g)).toHaveLength(2);
    choose(g, [g.find('p2', 'characters', SC.c1)]);
    expect(count(g, 'p2', 'characters')).toBe(1);
  });

  it('my own Characters are never offered', () => {
    const g = game([SC.c1], { characters: [SC.p0] });
    play(g, g.find('p1', 'hand', V));
    expect(choiceCards(g)).toEqual([SC.c1]);
  });

  it('a Character already at 0 power (printed 0) is K.O.-able', () => {
    const g = game([SC.p0]);
    play(g, g.find('p1', 'hand', V));
    choose(g, [g.find('p2', 'characters', SC.p0)]);
    expect(count(g, 'p2', 'characters')).toBe(0);
  });

  it('with no opposing Characters, Vista simply enters play', () => {
    const g = game([]);
    play(g, g.find('p1', 'hand', V));
    if (kind(g) === 'choose') chooseNone(g);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([V]);
  });

  it('it costs 3 DON!!', () => {
    const g = game([]);
    play(g, g.find('p1', 'hand', V));
    if (kind(g) === 'choose') chooseNone(g);
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 3 });
  });
});
