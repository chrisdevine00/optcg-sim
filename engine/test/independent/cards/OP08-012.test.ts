/**
 * OP08-012 Lapins (Character, Red, cost 3, 3000, Counter +1000, types Animal / Drum Kingdom).
 *
 * Card text (cards/data):
 *   "[DON!! x2] [When Attacking] If your Leader has the [Drum Kingdom] type, K.O. up to 1 of your
 *    opponent's Characters with 4000 power or less."
 *
 * Rules: [DON!! x2] needs 2 DON!! given to Lapins when it attacks (CR 8-3-2-5?); the Leader
 * condition is read on resolution; "up to 1" (CR 8-4-4-1); "4000 or less" is inclusive and reads
 * current power. OP08-001 Tony Tony.Chopper is a Drum Kingdom Leader; ST01-001 Luffy is not.
 */
import { describe, expect, it } from 'vitest';
import { attack, noDefence } from '../helpers.ts';
import { choiceCards, choose, chooseNone, kind } from './kit.ts';
import { board, myTurn, RED, SC, side, trash } from './helpers-op08-ind-g1.ts';
import type { PlayerSpec } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';

const LAPINS = 'OP08-012';

// Opposing power: Komachiyo 3000, Sai 4000, Marco 5000.
function game(don = 2, leader = 'OP08-001', p2: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(leader, RED, { characters: [{ card: LAPINS, don }] }),
    side(SC.crocodile, 'OP02-060', { characters: [SC.komachiyo, SC.sai, SC.marco], ...p2 }),
  );
}

const swing = (g: TestGame) => attack(g, g.find('p1', 'characters', LAPINS), g.leader('p2'));

describe('OP08-012 Lapins: [DON!! x2] [When Attacking] if my Leader is Drum Kingdom, K.O. up to 1 opposing Character with 4000 power or less', () => {
  it('happy path: attacking with 2 DON!! and a Drum Kingdom Leader K.O.s a 4000-power Character', () => {
    const g = game();
    swing(g);
    choose(g, [g.find('p2', 'characters', SC.sai)]);
    expect(trash(g, 'p2')).toEqual([SC.sai]);
  });

  it('"4000 or less" is inclusive: 3000 and 4000 are offered, 5000 is not', () => {
    const g = game();
    swing(g);
    expect(choiceCards(g)).toEqual([SC.komachiyo, SC.sai].sort());
    chooseNone(g);
  });

  it('[DON!! x2]: with only 1 DON!! given nothing happens on the attack', () => {
    const g = game(1);
    swing(g);
    expect(kind(g)).toBe('block');
    expect(board(g, 'p2')).toHaveLength(3);
  });

  it('[DON!! x2]: with no DON!! given nothing happens', () => {
    const g = game(0);
    swing(g);
    expect(kind(g)).toBe('block');
    expect(board(g, 'p2')).toHaveLength(3);
  });

  it('with more than 2 DON!! given it still works', () => {
    const g = game(3);
    swing(g);
    expect(choiceCards(g)).toEqual([SC.komachiyo, SC.sai].sort());
    chooseNone(g);
  });

  it('the Leader condition: with a Leader that is not Drum Kingdom nothing is K.O.’d', () => {
    const g = game(2, SC.luffy);
    swing(g);
    expect(kind(g)).toBe('block');
    expect(board(g, 'p2')).toHaveLength(3);
  });

  it('"up to 1": choosing none K.O.s nothing and the attack goes on', () => {
    const g = game();
    swing(g);
    chooseNone(g);
    expect(board(g, 'p2')).toHaveLength(3);
    expect(kind(g)).toBe('block');
  });

  it('only one Character is K.O.’d even when two qualify', () => {
    const g = game();
    swing(g);
    choose(g, [g.find('p2', 'characters', SC.komachiyo)]);
    expect(board(g, 'p2')).toEqual([SC.sai, SC.marco]);
    expect(kind(g)).toBe('block');
  });

  it('the attack still resolves after the K.O.: the opponent can then block or take it', () => {
    const g = game();
    swing(g);
    choose(g, [g.find('p2', 'characters', SC.komachiyo)]);
    noDefence(g);
    expect(g.life('p2')).toBe(3);
  });
});
