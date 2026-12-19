/**
 * OP02-017 Masked Deuce (Character, Red, cost 2, 3000, Counter +2000, {Spade Pirates}).
 * "[DON!! x2] [When Attacking] K.O. up to 1 of your opponent's Characters with 2000 power or less."
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import {
  attack,
  choiceCards,
  choose,
  chooseNone,
  count,
  finishBattle,
  kind,
  myTurn,
  placed,
  rested,
  SC,
  side,
} from './helpers-op02-ind-g1.ts';

const DC = 'OP02-017';

function game(don: number, opp: PlayerSpec['characters']) {
  return myTurn(
    side(SC.luffy, SC.c1, { characters: [placed(DC, { don })] }),
    side(SC.croc, SC.mohji, { characters: opp }),
  );
}

describe('OP02-017 Masked Deuce: [DON!! x2] [When Attacking] K.O. up to 1 opposing Character with 2000 power or less', () => {
  it('happy path: with 2 DON!!, attacking K.O.s a 2000-power Character', () => {
    const g = game(2, [SC.p2000]);
    attack(g, g.find('p1', 'characters', DC), g.leader('p2'));
    choose(g, [g.find('p2', 'characters', SC.p2000)]);
    expect(count(g, 'p2', 'characters')).toBe(0);
  });

  it('a 3000-power Character is not a legal target', () => {
    const g = game(2, [SC.c1, SC.p2000]);
    attack(g, g.find('p1', 'characters', DC), g.leader('p2'));
    expect(choiceCards(g)).toEqual([SC.p2000]);
  });

  it('a 3000-power Character alone: nothing to K.O.', () => {
    const g = game(2, [SC.c1]);
    attack(g, g.find('p1', 'characters', DC), g.leader('p2'));
    if (kind(g) === 'choose') chooseNone(g);
    finishBattle(g);
    expect(count(g, 'p2', 'characters')).toBe(1);
  });

  it('with only 1 DON!! given there is no K.O.', () => {
    const g = game(1, [SC.p2000]);
    attack(g, g.find('p1', 'characters', DC), g.leader('p2'));
    expect(kind(g)).not.toBe('choose');
    finishBattle(g);
    expect(count(g, 'p2', 'characters')).toBe(1);
  });

  it('with no DON!! given there is no K.O.', () => {
    const g = game(0, [SC.p2000]);
    attack(g, g.find('p1', 'characters', DC), g.leader('p2'));
    expect(kind(g)).not.toBe('choose');
  });

  it('a 0-power Character is K.O.-able ("2000 or less")', () => {
    const g = game(2, [SC.p0]);
    attack(g, g.find('p1', 'characters', DC), g.leader('p2'));
    choose(g, [g.find('p2', 'characters', SC.p0)]);
    expect(count(g, 'p2', 'characters')).toBe(0);
  });

  it('a rested Character is K.O.-able', () => {
    const g = game(2, [rested(SC.p2000)]);
    attack(g, g.find('p1', 'characters', DC), g.leader('p2'));
    choose(g, [g.find('p2', 'characters', SC.p2000)]);
    expect(count(g, 'p2', 'characters')).toBe(0);
  });

  it('"up to 1": choosing none K.O.s nothing; the attack continues', () => {
    const g = game(2, [SC.p2000]);
    attack(g, g.find('p1', 'characters', DC), g.leader('p2'));
    chooseNone(g);
    finishBattle(g);
    expect(count(g, 'p2', 'characters')).toBe(1);
    expect(count(g, 'p2', 'life')).toBe(3);
  });

  it('only 1 is K.O.’d when two qualify', () => {
    const g = game(2, [SC.p2000, SC.p0]);
    attack(g, g.find('p1', 'characters', DC), g.leader('p2'));
    choose(g, [g.find('p2', 'characters', SC.p0)]);
    expect(count(g, 'p2', 'characters')).toBe(1);
  });

  it('it fires when attacking a Character too', () => {
    const g = game(2, [rested(SC.c1), SC.p2000]);
    attack(g, g.find('p1', 'characters', DC), g.find('p2', 'characters', SC.c1));
    choose(g, [g.find('p2', 'characters', SC.p2000)]);
    expect(count(g, 'p2', 'characters')).toBe(1);
  });
});
