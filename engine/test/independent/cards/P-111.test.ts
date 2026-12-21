/**
 * P-111 Nico Robin (Green Character, cost 3, 4000, Counter +1000, {Straw Hat Crew}).
 * "[Once Per Turn] If your {Straw Hat Crew} type Character would be removed from the field by your
 * opponent's effect, you may rest 1 of your DON!! cards instead."
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  act,
  activeDon,
  at,
  chars,
  choose,
  decline,
  endBattle,
  kind,
  LD,
  payDon,
  lightning,
  playFromHand,
  pos,
  restedDon,
  SC2,
  VN,
} from './helpers-prest-ind-g1.ts';

const R = 'P-111';

/** Say yes to the replacement and pay "rest 1 of your DON!! cards". */
function yes(g: ReturnType<typeof pos>) {
  accept(g);
  payDon(g, 1, 'costActive');
}
const U = SC2.shc3; // OP02-028 Usopp: {FILM}/{Straw Hat Crew}, cost 3, 5000
const BOUNCE = 'P-053'; // [On Play] If 3 or less cards in hand, return up to 1 opp Character with cost 3 or less
const LIGHT = 'OP09-077'; // [Main] DON!! -2: K.O. up to 1 opp Character with 6000 power or less

function koGame(p1chars: string[], p1don = { active: 10, rested: 0 }) {
  return pos(
    { characters: p1chars, costArea: p1don },
    { leader: LD.kaido, hand: [LIGHT, LIGHT], characters: [] },
    'p2',
  );
}

describe('P-111 Nico Robin', () => {
  it("opponent's K.O. effect on my {Straw Hat Crew} Character: I am asked whether to rest a DON!! instead", () => {
    const g = koGame([R, U]);
    lightning(g, at(g, 'p1', 'characters', U));
    expect(kind(g)).toBe('optional');
    expect(g.decider).toBe('p1');
  });

  it('yes: the Character stays on the field and 1 of my DON!! cards is rested', () => {
    const g = koGame([R, U]);
    lightning(g, at(g, 'p1', 'characters', U));
    yes(g);
    expect(chars(g, 'p1').sort()).toEqual([R, U].sort());
    expect(restedDon(g, 'p1')).toBe(1);
    expect(activeDon(g, 'p1')).toBe(9);
  });

  it("no: the Character is K.O.'d and no DON!! is rested", () => {
    const g = koGame([R, U]);
    lightning(g, at(g, 'p1', 'characters', U));
    decline(g);
    expect(chars(g, 'p1')).toEqual([R]);
    expect(restedDon(g, 'p1')).toBe(0);
  });

  it('Robin herself is a {Straw Hat Crew} Character and is protected too', () => {
    const g = koGame([R]);
    lightning(g, at(g, 'p1', 'characters', R));
    expect(kind(g)).toBe('optional');
    yes(g);
    expect(chars(g, 'p1')).toEqual([R]);
  });

  it("a Character that is not {Straw Hat Crew} is not protected (no question, it is K.O.'d)", () => {
    const g = koGame([R, VN.c3]);
    lightning(g, at(g, 'p1', 'characters', VN.c3));
    expect(chars(g, 'p1')).toEqual([R]);
    expect(restedDon(g, 'p1')).toBe(0);
  });

  it('removal other than K.O. counts: an opponent bounce effect can be replaced too', () => {
    const g = pos({ characters: [R, U] }, { hand: [BOUNCE], characters: [] }, 'p2');
    playFromHand(g, BOUNCE);
    choose(g, [at(g, 'p1', 'characters', U)]);
    expect(kind(g)).toBe('optional');
    yes(g);
    expect(chars(g, 'p1').sort()).toEqual([R, U].sort());
    expect(g.zone('p1', 'hand')).toHaveLength(0);
  });

  it('[Once Per Turn]: the second removal in the same turn is not replaced', () => {
    const g = koGame([R, U, U]);
    lightning(g, at(g, 'p1', 'characters', U, 0));
    yes(g);
    expect(chars(g, 'p1')).toHaveLength(3);
    lightning(g, at(g, 'p1', 'characters', U, 0));
    if (kind(g) === 'optional') {
      // The replacement must not be offered a second time this turn.
      throw new Error('replacement offered twice in one turn');
    }
    expect(chars(g, 'p1')).toHaveLength(2);
    expect(restedDon(g, 'p1')).toBe(1);
  });

  it('removal by a battle K.O. is not "by your opponent\'s effect": no replacement', () => {
    const g = pos({ characters: [R, { card: U, rested: true }] }, { characters: [VN.c4] }, 'p2');
    act(g, {
      type: 'attack',
      attacker: at(g, 'p2', 'characters', VN.c4),
      target: at(g, 'p1', 'characters', U),
    });
    endBattle(g);
    expect(kind(g)).not.toBe('optional');
    expect(chars(g, 'p1')).toEqual([R]);
    expect(restedDon(g, 'p1')).toBe(0);
  });

  it('with no active DON!! to rest, the Character cannot be saved', () => {
    const g = koGame([R, U], { active: 0, rested: 10 });
    lightning(g, at(g, 'p1', 'characters', U));
    if (kind(g) === 'optional') {
      expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
      decline(g);
    }
    expect(chars(g, 'p1')).toEqual([R]);
  });
});
