/**
 * OP03-032 Buggy (Green Character, cost 3, 5000, {Buggy Pirates}/{East Blue}, Slash).
 * "This Character cannot be K.O.'d in battle by "Slash" attribute cards."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  AT,
  charsOf,
  choose,
  finishBattle,
  LD3,
  OPP,
  playFromHand,
  pos,
  restedC,
  trashOf,
} from './helpers-op03-ind-g2.ts';

const X = 'OP03-032';

/** p2's Character `atk` attacks my rested Buggy. */
function attackBuggy(atk: string, p2: object = {}) {
  const g = pos({ characters: [restedC(X)] }, { characters: [atk], ...p2 }, 'p2');
  act(g, {
    type: 'attack',
    attacker: at(g, 'p2', 'characters', atk),
    target: at(g, 'p1', 'characters', X),
  });
  finishBattle(g);
  return g;
}

describe('OP03-032 Buggy', () => {
  it('a Slash attacker with more power does not K.O. Buggy in battle', () => {
    const g = attackBuggy(AT.slash6);
    expect(charsOf(g, 'p1')).toEqual([X]);
    expect(trashOf(g, 'p1')).toEqual([]);
  });

  it('even a 10000-power Slash attacker cannot K.O. it', () => {
    const g = attackBuggy(AT.slash10);
    expect(charsOf(g, 'p1')).toEqual([X]);
  });

  it('a Strike attacker (6000) K.O.s it as normal', () => {
    const g = attackBuggy(AT.strike6);
    expect(charsOf(g, 'p1')).toEqual([]);
    expect(trashOf(g, 'p1')).toEqual([X]);
  });

  it('a Wisdom attacker (8000) K.O.s it as normal', () => {
    const g = attackBuggy(AT.wis8);
    expect(charsOf(g, 'p1')).toEqual([]);
  });

  it('a Special attacker (Marco, 5000) K.O.s it as normal', () => {
    const g = attackBuggy(OPP.c3);
    expect(charsOf(g, 'p1')).toEqual([]);
  });

  it('a Slash Leader (Kuro) attacking it cannot K.O. it either', () => {
    const g = pos({ characters: [restedC(X)] }, { leader: LD3.kuro }, 'p2');
    act(g, { type: 'attack', attacker: g.leader('p2'), target: at(g, 'p1', 'characters', X) });
    finishBattle(g);
    expect(charsOf(g, 'p1')).toEqual([X]);
  });

  it('a Slash attacker with less power than Buggy leaves it alone anyway', () => {
    const g = attackBuggy(AT.slash4);
    expect(charsOf(g, 'p1')).toEqual([X]);
  });

  it('it is "in battle" only: a K.O. by effect still works (Chew K.O.s a rested Buggy)', () => {
    const g = pos({ characters: [restedC(X)] }, { hand: ['OP03-029'] }, 'p2');
    playFromHand(g, 'OP03-029');
    choose(g, [at(g, 'p1', 'characters', X)]);
    expect(charsOf(g, 'p1')).toEqual([]);
  });

  it('as an attacker, Buggy itself is untouched by a Slash defender', () => {
    const g = pos({ characters: [X] }, { characters: [restedC(AT.slash6)] });
    act(g, {
      type: 'attack',
      attacker: at(g, 'p1', 'characters', X),
      target: at(g, 'p2', 'characters', AT.slash6),
    });
    finishBattle(g);
    expect(charsOf(g, 'p1')).toEqual([X]);
  });
});
