/**
 * OP03-011 Blamenco (Character, Red, cost 2, 3000, Counter +1000, {Whitebeard Pirates}).
 * "[DON!! x1] [When Attacking] Give up to 1 of your opponent's Characters −2000 power during this
 * turn."
 * Scenery (opponent): OP01-012 Sai (4000), OP01-023 Marco (5000), P-015 Sunny-Kun (3000).
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import {
  act,
  choose,
  chooseNone,
  choices,
  endBattleP1,
  kind,
  myTurn,
  SC,
  side,
} from './helpers-op03-ind-g1.ts';

const BLAMENCO = 'OP03-011';

function game(don: number, p2: Partial<PlayerSpec> = {}) {
  const g = myTurn(
    side(SC.luffy, SC.c1, { characters: [{ card: BLAMENCO, don } as never] }),
    side(SC.croc, SC.mohji, {
      characters: [SC.c2, SC.c3],
      ...p2,
    }),
  );
  act(g, {
    type: 'attack',
    attacker: g.find('p1', 'characters', BLAMENCO),
    target: g.leader('p2'),
  });
  return g;
}

describe('OP03-011 Blamenco: [DON!! x1] [When Attacking] up to 1 opposing Character gets -2000 power this turn', () => {
  it('happy path: the chosen Character loses 2000 power', () => {
    const g = game(1);
    const sai = g.find('p2', 'characters', SC.c2);
    choose(g, [sai]);
    expect(g.power(sai)).toBe(2000);
    expect(g.power(g.find('p2', 'characters', SC.c3))).toBe(5000);
  });

  it('only one Character is affected', () => {
    const g = game(1);
    choose(g, [g.find('p2', 'characters', SC.c3)]);
    expect(g.power(g.find('p2', 'characters', SC.c3))).toBe(3000);
    expect(g.power(g.find('p2', 'characters', SC.c2))).toBe(4000);
  });

  it('only opposing Characters are offered, not the Leader or my own', () => {
    const g = game(1);
    const ids = choices(g);
    expect(ids.sort()).toEqual(
      [g.find('p2', 'characters', SC.c2), g.find('p2', 'characters', SC.c3)].sort(),
    );
    chooseNone(g);
  });

  it('"up to 1": choosing none leaves all powers unchanged', () => {
    const g = game(1);
    chooseNone(g);
    expect(g.power(g.find('p2', 'characters', SC.c2))).toBe(4000);
  });

  it('[DON!! x1]: with no DON!! given there is no effect', () => {
    const g = game(0);
    expect(kind(g)).toBe('block');
    expect(g.power(g.find('p2', 'characters', SC.c2))).toBe(4000);
  });

  it('the reduction lasts the whole turn, not just the battle', () => {
    const g = game(1);
    const sai = g.find('p2', 'characters', SC.c2);
    choose(g, [sai]);
    endBattleP1(g);
    expect(kind(g)).toBe('main');
    expect(g.power(sai)).toBe(2000);
  });

  it('it can bring a Character to 0 or below without removing it from the field', () => {
    const g = game(1, { characters: [SC.c1] }); // Sunny-Kun 3000 -> 1000
    const s = g.find('p2', 'characters', SC.c1);
    choose(g, [s]);
    expect(g.power(s)).toBe(1000);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });

  it('the reduction ends with the turn: on the opponent’s turn the Character is back to full power', () => {
    const g = game(1);
    const sai = g.find('p2', 'characters', SC.c2);
    choose(g, [sai]);
    endBattleP1(g);
    act(g, { type: 'endTurn' });
    expect(g.power(sai)).toBe(4000);
  });
});
