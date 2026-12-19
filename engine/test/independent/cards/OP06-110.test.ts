/**
 * OP06-110 Nekomamushi (Yellow Character, cost 4, 5000, Counter +1000, Slash, {Land of Wano}/{Minks}/
 * {The Akazaya Nine}).
 * Text: "[DON!! x2] This Character can also attack your opponent's active Characters."
 * "[Trigger] If your opponent has 3 or less Life cards, play this card."
 */
import { describe, expect, it } from 'vitest';
import {
  attack,
  C,
  drive,
  hitAndTrigger,
  mayAttack,
  mine,
  noDefence,
  theirs,
  zone,
} from './helpers-op06-ind-g5.ts';

const NEK = 'OP06-110';

function game(don: number, p2: Parameters<typeof mine>[1] = {}) {
  return mine(
    {
      characters: [
        { card: NEK, don },
        { card: C.gordon, don },
      ],
    },
    { characters: [C.c3, { card: C.c2, rested: true }], ...p2 },
  );
}

describe('OP06-110 Nekomamushi: with 2 DON!! it can attack active Characters; [Trigger] play at 3 or less opposing Life', () => {
  it('with 2 DON!! attached it may attack an active opposing Character', () => {
    const g = game(2);
    expect(mayAttack(g, g.find('p1', 'characters', NEK), g.find('p2', 'characters', C.c3))).toBe(
      true,
    );
  });

  it('with 1 DON!! attached it may not attack an active Character (needs 2)', () => {
    const g = game(1);
    expect(mayAttack(g, g.find('p1', 'characters', NEK), g.find('p2', 'characters', C.c3))).toBe(
      false,
    );
  });

  it('with no DON!! attached it may not attack an active Character', () => {
    const g = game(0);
    expect(mayAttack(g, g.find('p1', 'characters', NEK), g.find('p2', 'characters', C.c3))).toBe(
      false,
    );
  });

  it('it can still attack a rested Character and the Leader with and without DON!!', () => {
    for (const don of [0, 2]) {
      const g = game(don);
      const nek = g.find('p1', 'characters', NEK);
      expect(mayAttack(g, nek, g.find('p2', 'characters', C.c2))).toBe(true);
      expect(mayAttack(g, nek, g.leader('p2'))).toBe(true);
    }
  });

  it('only Nekomamushi gains it: another Character with 2 DON!! cannot attack an active Character', () => {
    const g = game(2);
    expect(
      mayAttack(g, g.find('p1', 'characters', C.gordon), g.find('p2', 'characters', C.c3)),
    ).toBe(false);
  });

  it('our own Characters are never legal targets', () => {
    const g = mine({ characters: [{ card: NEK, don: 2 }, C.c3] }, {});
    expect(mayAttack(g, g.find('p1', 'characters', NEK), g.find('p1', 'characters', C.c3))).toBe(
      false,
    );
  });

  it('the attack on an active Character is a real battle: 5000 against a 3000 power Character K.O.s it', () => {
    const g = mine({ characters: [{ card: NEK, don: 2 }] }, { characters: [C.c1] });
    attack(g, g.find('p1', 'characters', NEK), g.find('p2', 'characters', C.c1));
    noDefence(g);
    expect(zone(g, 'p2', 'characters')).toEqual([]);
    expect(zone(g, 'p2', 'trash')).toEqual([C.c1]);
  });

  it('a Character played this turn still cannot attack (the ability only widens targets)', () => {
    const g = mine(
      { characters: [{ card: NEK, don: 2, playedThisTurn: true }] },
      { characters: [C.c3] },
    );
    expect(mayAttack(g, g.find('p1', 'characters', NEK), g.find('p2', 'characters', C.c3))).toBe(
      false,
    );
  });

  it('[Trigger]: opponent at 3 Life, it is played', () => {
    const g = theirs(
      { hand: [], life: [NEK, C.c1] },
      { life: [C.c1, C.c2, C.c3], characters: [C.c4] },
    );
    hitAndTrigger(g, g.find('p2', 'characters', C.c4), g.leader('p1'), true);
    drive(g, 'p1');
    expect(zone(g, 'p1', 'characters')).toEqual([NEK]);
  });

  it('[Trigger]: opponent at 4 Life, it is not played (our own Life does not count)', () => {
    const g = theirs(
      { hand: [], life: [NEK, C.c1] },
      { life: [C.c1, C.c2, C.c3, C.c4], characters: [C.c4] },
    );
    hitAndTrigger(g, g.find('p2', 'characters', C.c4), g.leader('p1'), true);
    drive(g, 'p1');
    expect(zone(g, 'p1', 'characters')).toEqual([]);
  });
});
