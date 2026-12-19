/**
 * OP06-109 Denjiro (Yellow Character, cost 5, 6000, no Counter, {Land of Wano}/{The Akazaya Nine}).
 * Text: "[DON!! x2] If your opponent has 3 or less Life cards, this Character cannot be K.O.'d by effects.
 * [Trigger] If your opponent has 3 or less Life cards, play this card."
 * Rules: "by effects" does not cover battle; [DON!! x2] needs 2 DON!! given to this card.
 * Opposing Event used as the effect: OP18-115 Ten Finger Pistol (cost 4, K.O. up to 1 Character with cost 5 or less).
 */
import { describe, expect, it } from 'vitest';
import { act, attack } from '../helpers.ts';
import {
  C,
  EV,
  theirs,
  zone,
  drive,
  hitAndTrigger,
  noDefence,
  choices,
} from './helpers-op06-ind-g4.ts';

const DEN = 'OP06-109';
const LIFE3 = [C.c1, C.c2, C.c3];

/** The opponent plays the K.O. Event and picks Denjiro when it is offered. */
function shoot(don: number, oppLife: string[]) {
  const g = theirs(
    { characters: [{ card: DEN, don, rested: false }] },
    { hand: [EV.jet], life: oppLife },
  );
  act(g, { type: 'playCard', card: g.find('p2', 'hand', EV.jet) });
  const den = g.find('p1', 'characters', DEN);
  if (choices(g).includes(den)) drive(g, 'p2', { picks: [[den]] });
  else drive(g, 'p2');
  return g;
}

describe("OP06-109 Denjiro: with 2 DON!! and an opponent at 3 or less Life it cannot be K.O.'d by effects", () => {
  it('2 DON!!, opponent at 3 Life: the effect K.O. fails', () => {
    const g = shoot(2, LIFE3);
    expect(zone(g, 'p1', 'characters')).toEqual([DEN]);
  });

  it("only 1 DON!!: it is K.O.'d", () => {
    const g = shoot(1, LIFE3);
    expect(zone(g, 'p1', 'characters')).toEqual([]);
  });

  it("no DON!!: it is K.O.'d", () => {
    const g = shoot(0, LIFE3);
    expect(zone(g, 'p1', 'characters')).toEqual([]);
  });

  it("opponent at 4 Life: it is K.O.'d even with 2 DON!!", () => {
    const g = shoot(2, [C.c1, C.c2, C.c3, C.c4]);
    expect(zone(g, 'p1', 'characters')).toEqual([]);
  });

  it('3 or less includes 0: the opponent with no Life cannot K.O. it by effects', () => {
    const g = shoot(2, []);
    expect(zone(g, 'p1', 'characters')).toEqual([DEN]);
  });

  it("battle is not an effect: it is K.O.'d in battle by a stronger attacker", () => {
    const g = theirs(
      { characters: [{ card: DEN, don: 2, rested: true }] },
      { characters: [C.c7], life: LIFE3 },
    );
    attack(g, g.find('p2', 'characters', C.c7), g.find('p1', 'characters', DEN));
    noDefence(g);
    expect(zone(g, 'p1', 'characters')).toEqual([]);
  });

  it("the protection is Denjiro's own: another of our Characters is still K.O.'d by the same effect", () => {
    const g = theirs(
      { characters: [{ card: DEN, don: 2 }, C.c4] },
      { hand: [EV.jet], life: LIFE3 },
    );
    act(g, { type: 'playCard', card: g.find('p2', 'hand', EV.jet) });
    drive(g, 'p2', { picks: [[g.find('p1', 'characters', C.c4)]] });
    expect(zone(g, 'p1', 'characters')).toEqual([DEN]);
  });

  it('[Trigger]: the attacker has 3 or less Life, so it is played from Life', () => {
    const g = theirs({ life: [DEN, C.c1, C.c2, C.c3] }, { life: LIFE3 });
    hitAndTrigger(g, g.leader('p2'), g.leader('p1'), true);
    expect(zone(g, 'p1', 'characters')).toEqual([DEN]);
  });

  it('[Trigger]: the attacker has 4 Life, so it is not played', () => {
    const g = theirs({ life: [DEN, C.c1, C.c2, C.c3] }, {});
    hitAndTrigger(g, g.leader('p2'), g.leader('p1'), true);
    expect(zone(g, 'p1', 'characters')).toEqual([]);
  });
});
void attack;
