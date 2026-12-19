/**
 * OP02-015 Makino (Character, Red, cost 1, 0 power, Counter +2000, {Windmill Village}).
 * "[Activate: Main] You may rest this Character: Up to 1 of your red Characters with a cost of 1
 * gains +3000 power during this turn."
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import { act } from '../helpers.ts';
import {
  activate,
  canActivate,
  choiceCards,
  choose,
  chooseIfAsked,
  chooseNone,
  kind,
  myTurn,
  rested,
  SC,
  side,
} from './helpers-op02-ind-g1.ts';

const MK = 'OP02-015';

function game(chars: PlayerSpec['characters'], p2chars: PlayerSpec['characters'] = [SC.c1]) {
  return myTurn(
    side(SC.luffy, SC.c1, { characters: chars }),
    side(SC.croc, SC.mohji, { characters: p2chars }),
  );
}

describe('OP02-015 Makino: [Activate: Main] rest this: a red cost-1 Character gains +3000 this turn', () => {
  it('happy path: a red cost-1 Character gets +3000 and Makino is rested', () => {
    const g = game([MK, SC.c1]);
    activate(g, g.find('p1', 'characters', MK));
    choose(g, [g.find('p1', 'characters', SC.c1)]);
    expect(g.power(g.find('p1', 'characters', SC.c1))).toBe(6000);
    expect(g.card(g.find('p1', 'characters', MK)).rested).toBe(true);
  });

  it('Makino herself (red, cost 1) is a legal target, rested or not', () => {
    const g = game([MK]);
    activate(g, g.find('p1', 'characters', MK));
    choose(g, [g.find('p1', 'characters', MK)]);
    expect(g.power(g.find('p1', 'characters', MK))).toBe(3000);
  });

  it('red Characters with a cost other than 1 are not offered', () => {
    const g = game([MK, SC.c2, SC.c3, SC.c1]);
    activate(g, g.find('p1', 'characters', MK));
    expect(choiceCards(g).sort()).toEqual([MK, SC.c1].sort());
  });

  it('a non-red cost-1 Character is not offered', () => {
    const g = game([MK, SC.mohji]);
    activate(g, g.find('p1', 'characters', MK));
    expect(choiceCards(g)).toEqual([MK]);
  });

  it('opposing Characters and Leaders are never offered', () => {
    const g = game([MK, SC.c1], [SC.c1]);
    activate(g, g.find('p1', 'characters', MK));
    expect(choiceCards(g).sort()).toEqual([MK, SC.c1].sort());
    expect(choiceCards(g)).toHaveLength(2);
  });

  it('"up to 1": choosing nothing still rests Makino and gives no power', () => {
    const g = game([MK, SC.c1]);
    activate(g, g.find('p1', 'characters', MK));
    chooseNone(g);
    expect(g.card(g.find('p1', 'characters', MK)).rested).toBe(true);
    expect(g.power(g.find('p1', 'characters', SC.c1))).toBe(3000);
  });

  it('a rested Makino cannot activate', () => {
    const g = game([rested(MK), SC.c1]);
    expect(canActivate(g, g.find('p1', 'characters', MK))).toBe(false);
  });

  it('the bonus is for this turn only', () => {
    const g = game([MK, SC.c1]);
    activate(g, g.find('p1', 'characters', MK));
    choose(g, [g.find('p1', 'characters', SC.c1)]);
    act(g, { type: 'endTurn' });
    expect(g.power(g.find('p1', 'characters', SC.c1))).toBe(3000);
  });

  it('only one Character gets the bonus (a second red cost-1 stays at base power)', () => {
    const g = game([MK, SC.c1, 'OP01-010']);
    activate(g, g.find('p1', 'characters', MK));
    choose(g, [g.find('p1', 'characters', SC.c1)]);
    expect(g.power(g.find('p1', 'characters', 'OP01-010'))).toBe(3000);
  });

  it('the activation works with no DON!! (the cost is only resting Makino)', () => {
    const g = game([MK, SC.c1]);
    activate(g, g.find('p1', 'characters', MK));
    chooseIfAsked(g, [g.find('p1', 'characters', SC.c1)]);
    expect(kind(g)).toBe('main');
  });
});
