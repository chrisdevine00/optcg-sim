/**
 * OP05-027 Trafalgar Law (Character, Green, cost 1, 2000, Counter +1000, Donquixote Pirates).
 *
 * Card text: "[Activate:Main] You may trash this Character: Rest up to 1 of your opponent's
 * Characters with a cost of 3 or less."
 */
import { describe, expect, it } from 'vitest';
import { abilities, activate, choose, chooseNone, choices, kind, VAN } from './kit.ts';
import { mg, SC, sorted } from './helpers-op05-ind-g1.ts';

const LAW = 'OP05-027';

function game(
  opp: (string | { card: string; rested: boolean })[],
  mine: Record<string, unknown> = {},
) {
  return mg(SC.kid, { characters: [LAW], ...mine }, { characters: opp });
}
const law = (g: ReturnType<typeof game>) => g.find('p1', 'characters', LAW);

describe('OP05-027 Trafalgar Law: [Activate:Main] trash this Character: rest up to 1 opposing Character with cost 3 or less', () => {
  it('trashes Law as the cost and rests an opposing cost-3 Character (the boundary)', () => {
    const g = game([VAN.marco]);
    activate(g, law(g));
    choose(g, [g.find('p2', 'characters', VAN.marco)]);
    expect(sorted(g, 'p1', 'characters')).toEqual([]);
    expect(sorted(g, 'p1', 'trash')).toEqual([LAW]);
    expect(g.card(g.find('p2', 'characters', VAN.marco)).rested).toBe(true);
  });

  it('a cost-4 Character is not offered', () => {
    const g = game([VAN.hajrudin, VAN.sai]);
    activate(g, law(g));
    expect(choices(g)).toEqual([g.find('p2', 'characters', VAN.sai)]);
  });

  it('the opposing Leader and my own Characters are not offered', () => {
    const g = game([VAN.sai], { characters: [LAW, VAN.sunny] });
    activate(g, law(g));
    expect(choices(g)).toEqual([g.find('p2', 'characters', VAN.sai)]);
  });

  it('"up to 1": choosing none still trashes Law (the cost) and rests nothing', () => {
    const g = game([VAN.marco]);
    activate(g, law(g));
    chooseNone(g);
    expect(sorted(g, 'p1', 'trash')).toEqual([LAW]);
    expect(g.card(g.find('p2', 'characters', VAN.marco)).rested).toBe(false);
  });

  it('only the chosen Character is rested', () => {
    const g = game([VAN.marco, VAN.sai]);
    activate(g, law(g));
    choose(g, [g.find('p2', 'characters', VAN.sai)]);
    expect(g.card(g.find('p2', 'characters', VAN.marco)).rested).toBe(false);
    expect(g.card(g.find('p2', 'characters', VAN.sai)).rested).toBe(true);
  });

  it('with only a cost-4 Character opposing, nothing gets rested', () => {
    const g = game([VAN.hajrudin]);
    if (abilities(g, law(g)).length > 0) activate(g, law(g));
    expect(g.card(g.find('p2', 'characters', VAN.hajrudin)).rested).toBe(false);
    expect(kind(g)).toBe('main');
  });

  it('a rested Law can still be trashed as the cost (trashing needs no active card)', () => {
    const g = game([VAN.marco], { characters: [{ card: LAW, rested: true }] });
    activate(g, law(g));
    choose(g, [g.find('p2', 'characters', VAN.marco)]);
    expect(g.card(g.find('p2', 'characters', VAN.marco)).rested).toBe(true);
  });

  it('Law played this turn can activate', () => {
    const g = game([VAN.marco], { characters: [{ card: LAW, playedThisTurn: true }] });
    activate(g, law(g));
    choose(g, [g.find('p2', 'characters', VAN.marco)]);
    expect(g.card(g.find('p2', 'characters', VAN.marco)).rested).toBe(true);
  });

  it('an already rested target stays rested', () => {
    const g = game([{ card: VAN.marco, rested: true }]);
    activate(g, law(g));
    choose(g, [g.find('p2', 'characters', VAN.marco)]);
    expect(g.card(g.find('p2', 'characters', VAN.marco)).rested).toBe(true);
  });
});
