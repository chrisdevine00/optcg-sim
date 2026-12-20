/**
 * ST06-006 Tashigi (Black Character, cost 3, 4000, Counter +2000, {Navy}).
 * "[Activate: Main] You may rest this Character: Give up to 1 of your opponent's Characters -2 cost during this turn."
 */
import { describe, expect, it } from 'vitest';
import {
  abilities,
  activate,
  at,
  canActivate,
  choose,
  chooseNone,
  endTurn,
  kind,
  offered,
  pos,
  VN,
} from './helpers-st0109-ind-g4.ts';

const U = 'ST06-006';

function game(extra: Record<string, unknown> = {}, opp: string[] = [VN.c5, VN.c3]) {
  return pos({ characters: [U], ...extra }, { characters: opp });
}

describe('ST06-006 Tashigi', () => {
  it('rests Tashigi and gives the chosen opponent Character -2 cost (5 becomes 3)', () => {
    const g = game();
    activate(g, at(g, 'p1', 'characters', U));
    choose(g, [at(g, 'p2', 'characters', VN.c5)]);
    expect(g.card(at(g, 'p1', 'characters', U)).rested).toBe(true);
    expect(g.card(at(g, 'p2', 'characters', VN.c5)).cost).toBe(3);
    expect(g.card(at(g, 'p2', 'characters', VN.c3)).cost).toBe(3);
  });

  it('only 1 Character gets the reduction and only opponent Characters are offered', () => {
    const g = pos({ characters: [U, VN.c4] }, { characters: [VN.c5, VN.c6] });
    activate(g, at(g, 'p1', 'characters', U));
    expect(offered(g)).toEqual([VN.c5, VN.c6].sort());
    choose(g, [at(g, 'p2', 'characters', VN.c6)]);
    expect(g.card(at(g, 'p2', 'characters', VN.c6)).cost).toBe(4);
    expect(g.card(at(g, 'p2', 'characters', VN.c5)).cost).toBe(5);
  });

  it('a rested Tashigi cannot activate (the rest is a cost)', () => {
    const g = pos({ characters: [{ card: U, rested: true }] }, { characters: [VN.c5] });
    expect(abilities(g, at(g, 'p1', 'characters', U))).toEqual([]);
  });

  it('no second use in the same turn: once rested it is not offered again', () => {
    const g = game();
    activate(g, at(g, 'p1', 'characters', U));
    choose(g, [at(g, 'p2', 'characters', VN.c5)]);
    expect(kind(g)).toBe('main');
    expect(canActivate(g, at(g, 'p1', 'characters', U))).toBe(false);
  });

  it('"up to 1": choosing nothing still rests Tashigi (the cost is paid)', () => {
    const g = game();
    activate(g, at(g, 'p1', 'characters', U));
    chooseNone(g);
    expect(g.card(at(g, 'p1', 'characters', U)).rested).toBe(true);
    expect(g.card(at(g, 'p2', 'characters', VN.c5)).cost).toBe(5);
  });

  it('"during this turn": the cost is back to 5 on the next turn', () => {
    const g = game();
    activate(g, at(g, 'p1', 'characters', U));
    const t = at(g, 'p2', 'characters', VN.c5);
    choose(g, [t]);
    endTurn(g);
    expect(g.card(t).cost).toBe(5);
  });

  it('can be activated the turn it is played (resting is not attacking)', () => {
    const g = pos({ characters: [{ card: U, playedThisTurn: true }] }, { characters: [VN.c5] });
    expect(abilities(g, at(g, 'p1', 'characters', U))).toHaveLength(1);
  });

  it('its own activation does not change my own Characters', () => {
    const g = pos({ characters: [U, VN.c4] }, { characters: [VN.c5] });
    activate(g, at(g, 'p1', 'characters', U));
    choose(g, [at(g, 'p2', 'characters', VN.c5)]);
    expect(g.card(at(g, 'p1', 'characters', VN.c4)).cost).toBe(4);
  });
});
