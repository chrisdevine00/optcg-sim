/**
 * OP04-088 Hajrudin (Black Character, cost 6, 7000, Counter +1000, {Giant}{Dressrosa}{New Giant Pirates}).
 * "[Activate:Main] You may rest your 1 Leader: Give up to 1 of your opponent's Characters -4 cost
 *  during this turn."
 * Scenery: ST04-001 Kaido (my Leader), vanilla OP02-006 Kingdew (cost 5), OP01-012 Sai (cost 2).
 */
import { describe, expect, it } from 'vitest';
import { act, endTurn } from '../helpers.ts';
import {
  abilities,
  canActivate,
  choose,
  chooseNone,
  drive,
  kind,
  mine,
  V,
} from './helpers-op04-ind-g4.ts';

const ME = 'OP04-088';

function start(oppChars: string[] = [V.c5], p1: object = {}) {
  return mine({ characters: [ME], ...p1 }, { characters: oppChars });
}

function go(g: ReturnType<typeof start>) {
  const me = g.find('p1', 'characters', ME);
  act(g, { type: 'activate', card: me, ability: abilities(g, me)[0]! });
}

describe('OP04-088 Hajrudin: [Activate:Main] rest your Leader: -4 cost to an opponent Character this turn', () => {
  it('rests my Leader and gives the chosen opponent Character -4 cost (5 becomes 1)', () => {
    const g = start();
    const opp = g.find('p2', 'characters', V.c5);
    go(g);
    drive(g, 'p1', { want: [opp] });
    expect(g.card(opp).cost).toBe(1);
    expect(g.card(g.leader('p1')).rested).toBe(true);
  });

  it('a cost reduced below 0 is treated as 0 outside calculations (cost 2 becomes 0)', () => {
    const g = start([V.c2]);
    const opp = g.find('p2', 'characters', V.c2);
    go(g);
    drive(g, 'p1', { want: [opp] });
    expect(g.card(opp).cost).toBe(0);
  });

  it('"during this turn": the cost is back to 5 once the turn is over', () => {
    const g = start();
    const opp = g.find('p2', 'characters', V.c5);
    go(g);
    drive(g, 'p1', { want: [opp] });
    endTurn(g);
    expect(g.card(opp).cost).toBe(5);
  });

  it('"up to 1": only one of two Characters is reduced', () => {
    const g = start([V.c5, V.c4]);
    go(g);
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c5), g.find('p2', 'characters', V.c4)] });
    expect(g.card(g.find('p2', 'characters', V.c4)).cost).toBe(4);
  });

  it('"up to 1": may choose nobody; the Leader is still rested (cost paid)', () => {
    const g = start();
    go(g);
    if (kind(g) === 'choose') chooseNone(g);
    drive(g, 'p1', { want: [] });
    expect(g.card(g.find('p2', 'characters', V.c5)).cost).toBe(5);
    expect(g.card(g.leader('p1')).rested).toBe(true);
  });

  it('a rested Leader cannot pay the cost: the ability does nothing useful', () => {
    const g = start([V.c5], { leader: { card: 'ST04-001', rested: true } });
    const me = g.find('p1', 'characters', ME);
    if (canActivate(g, me)) go(g);
    if (kind(g) === 'choose' || kind(g) === 'optional') drive(g, 'p1', { yes: false });
    expect(g.card(g.find('p2', 'characters', V.c5)).cost).toBe(5);
  });

  it('can be used on the turn it is played (an [Activate:Main] has no summoning restriction)', () => {
    const g = start([V.c5], { characters: [{ card: ME, playedThisTurn: true }] });
    expect(canActivate(g, g.find('p1', 'characters', ME))).toBe(true);
  });

  it('only opponent Characters are offered: my own Character is not a target', () => {
    const g = start([V.c5], { characters: [ME, V.c3] });
    go(g);
    drive(g, 'p1', { stopAtTarget: true });
    if (kind(g) === 'choose') {
      choose(g, [g.find('p2', 'characters', V.c5)]);
    }
    expect(g.card(g.find('p1', 'characters', V.c3)).cost).toBe(3);
  });
});
