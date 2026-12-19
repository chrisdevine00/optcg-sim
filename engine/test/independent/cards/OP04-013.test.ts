/**
 * OP04-013 Pell (Character, Red, cost 5, 6000, {Alabasta}).
 * "[DON!! x1] [When Attacking] K.O. up to 1 of your opponent's Characters with 4000 power or less."
 * Scenery: P-015 Sunny-Kun (3000), OP01-012 Sai (4000), OP01-023 Marco (5000).
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import {
  attack,
  board,
  choose,
  choices,
  chooseNone,
  kind,
  myTurn,
  placed,
  SC,
  side,
  trash,
} from './helpers-op04-ind-g1.ts';

const PELL = 'OP04-013';

function game(p2chars: PlayerSpec['characters'], don = 1, p1: Partial<PlayerSpec> = {}) {
  const g = myTurn(
    side(SC.luffy, SC.c1, {
      characters: [don ? placed(PELL, { don }) : PELL],
      costArea: { active: 3, rested: 0 },
      ...p1,
    }),
    side(SC.croc, SC.mohji, { characters: p2chars }),
  );
  attack(g, g.find('p1', 'characters', PELL), g.leader('p2'));
  return g;
}

describe('OP04-013 Pell: [DON!! x1][When Attacking] K.O. up to 1 opposing Character with 4000 power or less', () => {
  it('happy path: a 3000-power Character is K.O.’d', () => {
    const g = game([SC.c1, SC.c3]);
    choose(g, [g.find('p2', 'characters', SC.c1)]);
    expect(trash(g, 'p2')).toEqual([SC.c1]);
    expect(board(g, 'p2')).toEqual([SC.c3]);
    expect(kind(g)).toBe('block');
  });

  it('boundary: exactly 4000 is offered, 5000 is not', () => {
    const g = game([SC.c2, SC.c3]);
    expect(choices(g).map((i) => g.card(i).card)).toEqual([SC.c2]);
    choose(g, [g.find('p2', 'characters', SC.c2)]);
    expect(trash(g, 'p2')).toEqual([SC.c2]);
  });

  it('"up to 1": choosing none K.O.s nothing', () => {
    const g = game([SC.c1, SC.c2]);
    chooseNone(g);
    expect(board(g, 'p2')).toHaveLength(2);
  });

  it('only one Character is K.O.’d when two qualify', () => {
    const g = game([SC.c1, SC.c2]);
    choose(g, [g.find('p2', 'characters', SC.c1)]);
    expect(board(g, 'p2')).toEqual([SC.c2]);
    expect(kind(g)).toBe('block');
  });

  it('[DON!! x1]: with no DON!! given to Pell the attack triggers nothing', () => {
    const g = game([SC.c1], 0);
    expect(kind(g)).toBe('block');
    expect(board(g, 'p2')).toEqual([SC.c1]);
  });

  it('more than 1 DON!! given still works (x1 is a minimum)', () => {
    const g = game([SC.c1], 2);
    choose(g, [g.find('p2', 'characters', SC.c1)]);
    expect(board(g, 'p2')).toEqual([]);
  });

  it('no Character with 4000 or less: nothing is asked', () => {
    const g = game([SC.c3, SC.c4]);
    expect(choices(g)).toEqual([]);
    if (kind(g) === 'choose') chooseNone(g);
    expect(kind(g)).toBe('block');
    expect(board(g, 'p2')).toHaveLength(2);
  });

  it('only opposing Characters are offered, not my own 3000-power Character', () => {
    const g = game([SC.c1], 1, { characters: [placed(PELL, { don: 1 }), SC.c1] });
    expect(choices(g).map((i) => g.card(i).owner)).toEqual(['p2']);
    chooseNone(g);
  });

  it('the Leader’s attack does not use it: only Pell’s own attack triggers it', () => {
    const g = myTurn(
      side(SC.luffy, SC.c1, { characters: [placed(PELL, { don: 1 })] }),
      side(SC.croc, SC.mohji, { characters: [SC.c1] }),
    );
    attack(g, g.leader('p1'), g.leader('p2'));
    expect(kind(g)).toBe('block');
    expect(board(g, 'p2')).toEqual([SC.c1]);
  });
});
