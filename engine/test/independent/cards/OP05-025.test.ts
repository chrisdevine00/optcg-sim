/**
 * OP05-025 Gladius (Character, Green, cost 5, 6000, Counter +1000, Donquixote Pirates).
 *
 * Card text: "[Activate:Main] You may rest this Character: Rest up to 1 of your opponent's Characters
 * with a cost of 3 or less."
 */
import { describe, expect, it } from 'vitest';
import { abilities, activate, canActivate, choose, chooseNone, choices, kind, VAN } from './kit.ts';
import { mg, SC } from './helpers-op05-ind-g1.ts';

const GLAD = 'OP05-025';

function game(
  opp: (string | { card: string; rested: boolean })[],
  mine: Record<string, unknown> = {},
) {
  return mg(SC.kid, { characters: [GLAD], ...mine }, { characters: opp });
}
const glad = (g: ReturnType<typeof game>) => g.find('p1', 'characters', GLAD);

describe('OP05-025 Gladius: [Activate:Main] rest this Character: rest up to 1 opposing Character with cost 3 or less', () => {
  it('rests Gladius as the cost and rests an opposing cost-3 Character (the boundary)', () => {
    const g = game([VAN.marco]);
    activate(g, glad(g));
    choose(g, [g.find('p2', 'characters', VAN.marco)]);
    expect(g.card(glad(g)).rested).toBe(true);
    expect(g.card(g.find('p2', 'characters', VAN.marco)).rested).toBe(true);
  });

  it('a cost-4 Character is not offered', () => {
    const g = game([VAN.hajrudin, VAN.sai]);
    activate(g, glad(g));
    expect(choices(g)).toEqual([g.find('p2', 'characters', VAN.sai)]);
  });

  it('the opposing Leader and my own Characters are not offered', () => {
    const g = game([VAN.sai], { characters: [GLAD, VAN.sunny] });
    activate(g, glad(g));
    expect(choices(g)).toEqual([g.find('p2', 'characters', VAN.sai)]);
  });

  it('only the chosen Character is rested', () => {
    const g = game([VAN.marco, VAN.sai]);
    activate(g, glad(g));
    choose(g, [g.find('p2', 'characters', VAN.marco)]);
    expect(g.card(g.find('p2', 'characters', VAN.sai)).rested).toBe(false);
  });

  it('"up to 1": choosing none still pays the cost (Gladius is rested) and rests nothing', () => {
    const g = game([VAN.marco]);
    activate(g, glad(g));
    chooseNone(g);
    expect(g.card(glad(g)).rested).toBe(true);
    expect(g.card(g.find('p2', 'characters', VAN.marco)).rested).toBe(false);
  });

  it('with only a cost-4 Character on the opposing side nothing is asked', () => {
    const g = game([VAN.hajrudin]);
    if (abilities(g, glad(g)).length > 0) activate(g, glad(g));
    expect(kind(g)).toBe('main');
    expect(g.card(g.find('p2', 'characters', VAN.hajrudin)).rested).toBe(false);
  });

  it('a rested Gladius cannot pay the cost: no activation is offered', () => {
    const g = game([VAN.marco], { characters: [{ card: GLAD, rested: true }] });
    expect(canActivate(g, glad(g))).toBe(false);
  });

  it('Gladius played this turn can still activate (resting as a cost is not an attack)', () => {
    const g = game([VAN.marco], { characters: [{ card: GLAD, playedThisTurn: true }] });
    activate(g, glad(g));
    choose(g, [g.find('p2', 'characters', VAN.marco)]);
    expect(g.card(g.find('p2', 'characters', VAN.marco)).rested).toBe(true);
  });

  it('an already rested target stays rested and the effect does no harm', () => {
    const g = game([{ card: VAN.marco, rested: true }]);
    activate(g, glad(g));
    choose(g, [g.find('p2', 'characters', VAN.marco)]);
    expect(g.card(g.find('p2', 'characters', VAN.marco)).rested).toBe(true);
  });
});
