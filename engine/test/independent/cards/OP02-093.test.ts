/**
 * OP02-093 Smoker (Leader, Black, 5000, 5 Life, {Navy}).
 * "[DON!! x1] [Activate: Main] [Once Per Turn] Give up to 1 of your opponent's Characters -1 cost
 * during this turn. Then, if there is a Character with a cost of 0, this Leader gains +1000 power
 * during this turn."
 * Q&A (QA-OP02, OP02-093): with 2 Characters of cost 0 the Leader still gains only +1000.
 * Rules: a DON!! given to the Leader adds +1000 power on its controller's turn.
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import { act } from '../helpers.ts';
import {
  abilities,
  activate,
  canActivate,
  choiceCards,
  choose,
  chooseNone,
  myTurn,
  placed,
  SC,
  side,
} from './helpers-op02-ind-g1.ts';

const SM = 'OP02-093';

function game(don: number, opp: PlayerSpec['characters'], p1: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(placed(SM, { don }) as never, SC.c1, p1),
    side(SC.croc, SC.mohji, { characters: opp }),
  );
}

describe('OP02-093 Smoker (Leader): [DON!! x1] [Activate: Main] [Once Per Turn] -1 cost; then if a Character has cost 0, +1000 power', () => {
  it('with 1 DON!! given it can be activated', () => {
    const g = game(1, [SC.c1]);
    expect(canActivate(g, g.leader('p1'))).toBe(true);
  });

  it('with no DON!! given it cannot be activated', () => {
    const g = game(0, [SC.c1]);
    expect(canActivate(g, g.leader('p1'))).toBe(false);
  });

  it('a cost-1 Character goes to cost 0 and the Leader gains +1000 (5000 + 1000 DON!! + 1000)', () => {
    const g = game(1, [SC.c1]);
    activate(g, g.leader('p1'));
    choose(g, [g.find('p2', 'characters', SC.c1)]);
    expect(g.card(g.find('p2', 'characters', SC.c1)).cost).toBe(0);
    expect(g.power(g.leader('p1'))).toBe(7000);
  });

  it('a cost-2 Character goes to cost 1: no Character has cost 0, no power bonus', () => {
    const g = game(1, [SC.c2]);
    activate(g, g.leader('p1'));
    choose(g, [g.find('p2', 'characters', SC.c2)]);
    expect(g.card(g.find('p2', 'characters', SC.c2)).cost).toBe(1);
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it('only the opponent’s Characters are offered', () => {
    const g = game(1, [SC.c1], { characters: [SC.c2] });
    activate(g, g.leader('p1'));
    expect(choiceCards(g)).toEqual([SC.c1]);
  });

  it('"up to 1": choosing none changes no cost and gives no bonus', () => {
    const g = game(1, [SC.c1]);
    activate(g, g.leader('p1'));
    chooseNone(g);
    expect(g.card(g.find('p2', 'characters', SC.c1)).cost).toBe(1);
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it('[Once Per Turn]: not offered a second time', () => {
    const g = game(1, [SC.c1, SC.c1]);
    activate(g, g.leader('p1'));
    choose(g, [g.find('p2', 'characters', SC.c1, 0)]);
    expect(abilities(g, g.leader('p1'))).toEqual([]);
  });

  it('the cost reduction ends with the turn (cost back to 1 on the opponent’s turn)', () => {
    const g = game(1, [SC.c1]);
    activate(g, g.leader('p1'));
    choose(g, [g.find('p2', 'characters', SC.c1)]);
    act(g, { type: 'endTurn' });
    expect(g.card(g.find('p2', 'characters', SC.c1)).cost).toBe(1);
  });

  it('the +1000 ends with the turn as well (Leader back to 5000)', () => {
    const g = game(1, [SC.c1]);
    activate(g, g.leader('p1'));
    choose(g, [g.find('p2', 'characters', SC.c1)]);
    act(g, { type: 'endTurn' });
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('Q&A: with two cost-1 Characters, -1 to one gives a single +1000 (not +2000)', () => {
    const g = game(1, [SC.c1, SC.p2000]);
    activate(g, g.leader('p1'));
    choose(g, [g.find('p2', 'characters', SC.c1)]);
    expect(g.power(g.leader('p1'))).toBe(7000);
  });

  it('only the chosen Character loses cost: the other cost-1 Character stays at 1', () => {
    const g = game(1, [SC.c1, SC.p2000]);
    activate(g, g.leader('p1'));
    choose(g, [g.find('p2', 'characters', SC.c1)]);
    expect(g.card(g.find('p2', 'characters', SC.p2000)).cost).toBe(1);
  });
});
