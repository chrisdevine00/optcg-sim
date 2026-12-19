/**
 * OP08-019 Munch-Munch Mutation (Event, Red, cost 3, type Drum Kingdom).
 *
 * Card text (cards/data):
 *   "[Main]/[Counter] Give up to 1 of your opponent's Characters −3000 power during this turn. Then,
 *    up to 1 of your Characters gains +3000 power during this turn.
 *    [Trigger] K.O. up to 1 of your opponent's Characters with 5000 power or less."
 *
 * Rules: "up to 1" (CR 8-4-4-1); QA-OP08 Q4: the second part works alone (the +3000 does not need
 * the -3000 to have been given); "your Characters" excludes the Leader; "during this turn" ends at
 * the end of the turn; an Event [Counter] is used in the Counter Step (CR 7-1-3-2).
 */
import { describe, expect, it } from 'vitest';
import { act, attack, endTurn, noDefence, passBlock, play } from '../helpers.ts';
import {
  canCounterWith,
  choiceCards,
  choose,
  chooseIfAsked,
  chooseNone,
  kind,
  theirTurn,
  useCounter,
} from './kit.ts';
import { board, myTurn, RED, SC, side, trash } from './helpers-op08-ind-g1.ts';
import type { PlayerSpec } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';

const EVT = 'OP08-019';

function mine(p1: Partial<PlayerSpec> = {}, p2: Partial<PlayerSpec> = {}) {
  const g = myTurn(
    side(SC.luffy, RED, {
      hand: [EVT],
      characters: [SC.sai, SC.marco],
      costArea: { active: 3, rested: 0 },
      ...p1,
    }),
    side(SC.crocodile, 'OP02-060', { characters: [SC.marco, SC.hajrudin], ...p2 }),
  );
  play(g, g.find('p1', 'hand', EVT));
  return g;
}

const o = (g: TestGame, c: string) => g.find('p2', 'characters', c);

describe('OP08-019 Munch-Munch Mutation: [Main]/[Counter] −3000 on an opposing Character, then +3000 on mine', () => {
  it('[Main] happy path: an opposing Character loses 3000, then one of mine gains 3000', () => {
    const g = mine();
    choose(g, [o(g, SC.hajrudin)]);
    choose(g, [g.find('p1', 'characters', SC.sai)]);
    expect(g.power(o(g, SC.hajrudin))).toBe(3000);
    expect(g.power(g.find('p1', 'characters', SC.sai))).toBe(7000);
    expect(g.power(o(g, SC.marco))).toBe(5000);
  });

  it('only opposing Characters can take the −3000, and only my Characters (not my Leader) the +3000', () => {
    const g = mine();
    expect(choiceCards(g)).toEqual([SC.marco, SC.hajrudin].sort());
    choose(g, [o(g, SC.marco)]);
    expect(choiceCards(g)).toEqual([SC.sai, SC.marco].sort());
    expect(choiceCards(g)).not.toContain(SC.luffy);
    chooseNone(g);
  });

  it('QA-OP08 Q4: the +3000 still happens when no opposing Character is chosen', () => {
    const g = mine();
    chooseNone(g);
    choose(g, [g.find('p1', 'characters', SC.sai)]);
    expect(g.power(g.find('p1', 'characters', SC.sai))).toBe(7000);
    expect(g.power(o(g, SC.hajrudin))).toBe(6000);
  });

  it('the −3000 still happens when no Character of mine is chosen', () => {
    const g = mine();
    choose(g, [o(g, SC.marco)]);
    chooseNone(g);
    expect(g.power(o(g, SC.marco))).toBe(2000);
  });

  it('with no Characters of mine, the −3000 still applies', () => {
    const g = mine({ characters: [] });
    choose(g, [o(g, SC.hajrudin)]);
    expect(g.power(o(g, SC.hajrudin))).toBe(3000);
    expect(kind(g)).toBe('main');
  });

  it('"during this turn": both changes are gone after the turn ends', () => {
    const g = mine();
    const sai = g.find('p1', 'characters', SC.sai);
    choose(g, [o(g, SC.hajrudin)]);
    choose(g, [sai]);
    endTurn(g);
    expect(g.power(o(g, SC.hajrudin))).toBe(6000);
    expect(g.power(sai)).toBe(4000);
  });

  it('[Counter]: used on the opponent’s attack it gives the attacker −3000 and my defender +3000', () => {
    const g = theirTurn(
      side(SC.luffy, RED, {
        hand: [EVT],
        characters: [{ card: SC.sai, rested: true }],
        costArea: { active: 3, rested: 0 },
      }),
      side(SC.crocodile, 'OP02-060', { characters: [SC.hajrudin] }),
    );
    const sai = g.find('p1', 'characters', SC.sai);
    const atk = g.find('p2', 'characters', SC.hajrudin);
    attack(g, atk, sai);
    passBlock(g);
    expect(kind(g)).toBe('counter');
    expect(canCounterWith(g, g.find('p1', 'hand', EVT))).toBe(true);
    useCounter(g, g.find('p1', 'hand', EVT), sai);
    chooseIfAsked(g, [atk]);
    chooseIfAsked(g, [sai]);
    expect(g.power(atk)).toBe(3000);
    expect(g.power(sai)).toBe(7000);
  });

  it('[Trigger]: revealed from Life it K.O.s an opposing Character with 5000 power or less (5000 inclusive)', () => {
    const g = theirTurn(
      side(SC.luffy, RED, { life: [EVT, RED] }),
      side(SC.crocodile, 'OP02-060', { characters: [SC.marco, SC.hajrudin, SC.sai] }),
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    noDefence(g);
    act(g, { type: 'trigger', activate: true });
    expect(choiceCards(g)).toEqual([SC.marco, SC.sai].sort());
    choose(g, [o(g, SC.marco)]);
    expect(trash(g, 'p2')).toEqual([SC.marco]);
    expect(board(g, 'p2')).toEqual([SC.hajrudin, SC.sai]);
  });

  it('[Trigger]: it does not give any power change (K.O. only)', () => {
    const g = theirTurn(
      side(SC.luffy, RED, { life: [EVT, RED], characters: [SC.sai] }),
      side(SC.crocodile, 'OP02-060', { characters: [SC.marco, SC.hajrudin] }),
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    noDefence(g);
    act(g, { type: 'trigger', activate: true });
    choose(g, [o(g, SC.marco)]);
    expect(g.power(o(g, SC.hajrudin))).toBe(6000);
    expect(g.power(g.find('p1', 'characters', SC.sai))).toBe(4000);
  });
});
