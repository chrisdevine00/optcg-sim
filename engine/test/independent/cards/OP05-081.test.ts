/**
 * OP05-081 One-Legged Toy Soldier (Character, Black, cost 2, 0 power, Counter +2000, Dressrosa).
 *
 * Card text: "[Activate:Main] You may trash this Character: Give up to 1 of your opponent's Characters
 * −3 cost during this turn."
 */
import { describe, expect, it } from 'vitest';
import { endTurn } from '../helpers.ts';
import {
  canActivate,
  activate,
  charIds,
  choiceCards,
  choose,
  chooseNone,
  decision,
  LD,
  mine,
  SC,
  trashIds,
} from './helpers-op05-ind-g3.ts';

const ME = 'OP05-081';
const go = (
  opp: string[] = [SC.c5, SC.c6],
  mineChars: (string | { card: string; playedThisTurn: boolean })[] = [ME],
) => mine({ characters: mineChars }, { characters: opp }, LD.black, 'OP02-097');
const cost = (g: ReturnType<typeof go>, c: string) => g.card(g.find('p2', 'characters', c)).cost;

describe('OP05-081 One-Legged Toy Soldier', () => {
  it('trashes itself and gives an opposing Character -3 cost (5 -> 2)', () => {
    const g = go();
    activate(g, g.find('p1', 'characters', ME));
    choose(g, [g.find('p2', 'characters', SC.c5)]);
    expect(cost(g, SC.c5)).toBe(2);
    expect(trashIds(g)).toEqual([ME]);
    expect(charIds(g)).toEqual([]);
  });

  it('only opposing Characters are offered, not my own', () => {
    const g = go([SC.c5], [ME, SC.c3]);
    activate(g, g.find('p1', 'characters', ME));
    expect(choiceCards(g)).toEqual([SC.c5]);
  });

  it('"up to 1": choosing none still trashes the Toy Soldier (cost paid) but changes no cost', () => {
    const g = go();
    activate(g, g.find('p1', 'characters', ME));
    chooseNone(g);
    expect(cost(g, SC.c5)).toBe(5);
    expect(trashIds(g)).toEqual([ME]);
  });

  it('only one Character is reduced', () => {
    const g = go();
    activate(g, g.find('p1', 'characters', ME));
    choose(g, [g.find('p2', 'characters', SC.c5)]);
    expect(cost(g, SC.c6)).toBe(6);
  });

  it('"during this turn": the cost is back to 5 next turn', () => {
    const g = go();
    activate(g, g.find('p1', 'characters', ME));
    choose(g, [g.find('p2', 'characters', SC.c5)]);
    endTurn(g);
    expect(cost(g, SC.c5)).toBe(5);
  });

  it('can be activated the turn it was played (no attack involved)', () => {
    const g = go([SC.c5], [{ card: ME, playedThisTurn: true }]);
    expect(canActivate(g, g.find('p1', 'characters', ME))).toBe(true);
  });

  it('with no opposing Character the cost can still be paid; nothing else happens', () => {
    const g = go([]);
    activate(g, g.find('p1', 'characters', ME));
    expect(trashIds(g)).toEqual([ME]);
    expect(decision(g)?.kind).toBe('main');
  });

  it('a -3 cost lowers a cost-3 Character to 0', () => {
    const g = go([SC.c3]);
    activate(g, g.find('p1', 'characters', ME));
    choose(g, [g.find('p2', 'characters', SC.c3)]);
    expect(cost(g, SC.c3)).toBe(0);
  });
});
