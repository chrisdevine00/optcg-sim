/**
 * OP02-102 Smoker (Navy Character, cost 3, 4000, Counter +1000, <Special>).
 * "This Character cannot be K.O.'d by effects. [When Attacking] If there is a Character with a cost
 *  of 0, this Character gains +2000 power during this battle."
 * Scenery: OP02-112 Bell-mere (-1 cost, so Mohji costs 0), OP02-121 Kuzan ([Your Turn] all opposing
 * Characters -5 cost), OP18-115 Ten Finger Pistol (Event, [Main] K.O. up to 1 Character with a
 * cost of 5 or less), OP01-023 (V.c3, 5000, cost 3), OP02-006 (V.c5, 7000).
 */
import { describe, expect, it } from 'vitest';
import type { TestGame } from '../../fixtures/index.ts';
import {
  attack,
  attackLeader,
  bellmere,
  C,
  chars,
  mine,
  noDefence,
  playAndChoose,
  power,
  SC,
  theirs,
  V,
} from './helpers-op02-ind-g5.ts';

const SM = C.smoker;
const BELL = C.bellmere;
const smoker = (g: TestGame) => g.find('p1', 'characters', SM);

function zeroGame(p1: object = {}, p2: object = {}) {
  const g = mine({ characters: [SM, BELL], ...p1 }, { characters: [V.c1], ...p2 });
  bellmere(g, g.find('p2', 'characters', V.c1), g.find('p1', 'characters', BELL));
  return g;
}

describe('OP02-102 Smoker: cannot be K.O.d by effects; [When Attacking] cost 0 Character: +2000', () => {
  it('[When Attacking] with a cost 0 Character on the field: 6000 this battle', () => {
    const g = zeroGame();
    attackLeader(g, smoker(g));
    expect(power(g, smoker(g))).toBe(6000);
  });

  it('with no cost 0 Character: stays 4000', () => {
    const g = mine({ characters: [SM] }, { characters: [V.c1] });
    attackLeader(g, smoker(g));
    expect(power(g, smoker(g))).toBe(4000);
  });

  it('Q&A: two cost 0 Characters still give only +2000 (not +4000)', () => {
    const g = mine({ characters: [SM, C.kuzan] }, { characters: [V.c1, V.c2] });
    expect(g.card(g.find('p2', 'characters', V.c1)).cost).toBe(0);
    expect(g.card(g.find('p2', 'characters', V.c2)).cost).toBe(0);
    attackLeader(g, smoker(g));
    expect(power(g, smoker(g))).toBe(6000);
  });

  it('the bonus lasts only this battle', () => {
    const g = zeroGame();
    attackLeader(g, smoker(g));
    noDefence(g);
    expect(power(g, smoker(g))).toBe(4000);
  });

  it('the bonus decides: 6000 K.O.s a rested 5000 Character, 4000 would not', () => {
    const g = zeroGame({}, { characters: [V.c1, { card: V.c3, rested: true }] });
    attack(g, smoker(g), g.find('p2', 'characters', V.c3));
    noDefence(g);
    expect(chars(g, 'p2')).toEqual([V.c1]);
  });

  it('without a cost 0 Character a rested 5000 Character survives the 4000 attack', () => {
    const g = mine({ characters: [SM] }, { characters: [{ card: V.c3, rested: true }] });
    attack(g, smoker(g), g.find('p2', 'characters', V.c3));
    noDefence(g);
    expect(chars(g, 'p2')).toEqual([V.c3]);
  });

  it('cannot be K.O.d by effects: Ten Finger Pistol targets Smoker but it stays', () => {
    const g = mine({ hand: [SC.pistol] }, { characters: [SM] });
    playAndChoose(g, g.find('p1', 'hand', SC.pistol), [g.find('p2', 'characters', SM)]);
    expect(chars(g, 'p2')).toEqual([SM]);
  });

  it('...but it can be K.O.d in battle: a 7000 attacker K.O.s a rested Smoker', () => {
    const g = theirs({ characters: [{ card: SM, rested: true }] }, { characters: [V.c5] });
    attack(g, g.find('p2', 'characters', V.c5), g.find('p1', 'characters', SM));
    noDefence(g);
    expect(chars(g, 'p1')).toEqual([]);
  });

  it('no DON!! is needed for the [When Attacking] bonus', () => {
    const g = zeroGame();
    expect(g.card(smoker(g)).don).toBe(0);
    attackLeader(g, smoker(g));
    expect(power(g, smoker(g))).toBe(6000);
  });
});
