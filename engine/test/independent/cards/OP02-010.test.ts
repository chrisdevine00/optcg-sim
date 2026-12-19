/**
 * OP02-010 Dogura (Character, Red, cost 1, 2000, Counter +1000, {Mountain Bandits}).
 * "[Activate: Main] You may rest this Character: Play up to 1 red Character other than [Dogura]
 * with a cost of 1 from your hand."
 * Rules: "up to 1" may be zero (CR 8-4-4-1); the rest is a cost (a rested Character cannot pay it).
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import {
  activate,
  canActivate,
  choiceCards,
  choose,
  chooseIfAsked,
  chooseNone,
  count,
  don,
  kind,
  myTurn,
  rested,
  SC,
  side,
} from './helpers-op02-ind-g1.ts';

const DOG = 'OP02-010';

function game(hand: string[], p1: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(SC.luffy, SC.c1, { hand, characters: [DOG], costArea: { active: 3, rested: 0 }, ...p1 }),
    side(SC.croc, SC.mohji),
  );
}

describe('OP02-010 Dogura: [Activate: Main] rest this: play up to 1 other red cost-1 Character from hand', () => {
  it('happy path: rests Dogura and plays the red cost-1 Character, active, for free', () => {
    const g = game([SC.c1]);
    activate(g, g.find('p1', 'characters', DOG));
    choose(g, [g.find('p1', 'hand', SC.c1)]);
    expect(g.card(g.find('p1', 'characters', DOG)).rested).toBe(true);
    const played = g.find('p1', 'characters', SC.c1);
    expect(g.card(played).rested).toBe(false);
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 0 });
    expect(count(g, 'p1', 'hand')).toBe(0);
  });

  it('a red Character with a cost other than 1 is not offered', () => {
    const g = game([SC.c2, SC.c3, SC.c1]);
    activate(g, g.find('p1', 'characters', DOG));
    expect(choiceCards(g)).toEqual([SC.c1]);
  });

  it('a non-red cost-1 Character is not offered', () => {
    const g = game([SC.mohji, SC.c1]);
    activate(g, g.find('p1', 'characters', DOG));
    expect(choiceCards(g)).toEqual([SC.c1]);
  });

  it('another [Dogura] in hand is not offered ("other than [Dogura]")', () => {
    const g = game([DOG, SC.c1]);
    activate(g, g.find('p1', 'characters', DOG));
    expect(choiceCards(g)).toEqual([SC.c1]);
  });

  it('"up to 1": choosing nothing still rests Dogura, and nothing is played', () => {
    const g = game([SC.c1]);
    activate(g, g.find('p1', 'characters', DOG));
    chooseNone(g);
    expect(g.card(g.find('p1', 'characters', DOG)).rested).toBe(true);
    expect(count(g, 'p1', 'characters')).toBe(1);
    expect(count(g, 'p1', 'hand')).toBe(1);
  });

  it('a rested Dogura cannot activate (the cost is resting it)', () => {
    const g = game([SC.c1], { characters: [rested(DOG)] });
    expect(canActivate(g, g.find('p1', 'characters', DOG))).toBe(false);
  });

  it('after use Dogura stays rested and cannot be used again this turn', () => {
    const g = game([SC.c1, 'OP02-016']);
    activate(g, g.find('p1', 'characters', DOG));
    choose(g, [g.find('p1', 'hand', SC.c1)]);
    expect(kind(g)).toBe('main');
    expect(canActivate(g, g.find('p1', 'characters', DOG))).toBe(false);
  });

  it('with no eligible card in hand the activation plays nothing', () => {
    const g = game([SC.c3]);
    activate(g, g.find('p1', 'characters', DOG));
    chooseIfAsked(g, []);
    if (kind(g) === 'choose') chooseNone(g);
    expect(count(g, 'p1', 'characters')).toBe(1);
    expect(count(g, 'p1', 'hand')).toBe(1);
  });

  it('it needs no DON!!: works with 0 active DON!!', () => {
    const g = game([SC.c1], { costArea: { active: 0, rested: 0 } });
    activate(g, g.find('p1', 'characters', DOG));
    choose(g, [g.find('p1', 'hand', SC.c1)]);
    expect(count(g, 'p1', 'characters')).toBe(2);
  });
});
