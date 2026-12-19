/**
 * OP05-028 Donquixote Doflamingo (Character, Green, cost 1, 2000, Counter +1000, Donquixote Pirates).
 *
 * Card text: "[Activate: Main] You may trash this Character: K.O. up to 1 of your opponent's rested
 * Characters with a cost of 2 or less."
 */
import { describe, expect, it } from 'vitest';
import {
  activate,
  canActivate,
  chooseNone,
  choose,
  choiceCards,
  choices,
  charsOf,
  LD,
  mine,
  rested,
  trashOf,
  V,
} from './helpers-op05-ind-g2.ts';

const ME = 'OP05-028';

function game(oppChars: (string | { card: string; rested: boolean })[], mineExtra: object = {}) {
  return mine(LD.kid, { characters: [ME], ...mineExtra }, { characters: oppChars });
}

describe('OP05-028 Donquixote Doflamingo: [Activate: Main] trash this: K.O. a rested cost <=2 Character', () => {
  it('happy path: trashes itself and K.O.s a rested cost-2 opposing Character', () => {
    const g = game([rested(V.c2)]);
    activate(g, g.find('p1', 'characters', ME));
    choose(g, [g.find('p2', 'characters', V.c2)]);
    expect(charsOf(g, 'p2')).toEqual([]);
    expect(trashOf(g, 'p2')).toEqual([V.c2]);
    expect(charsOf(g, 'p1')).toEqual([]);
    expect(trashOf(g, 'p1')).toEqual([ME]);
  });

  it('a rested cost-1 Character is also a valid target', () => {
    const g = game([rested(V.c1)]);
    activate(g, g.find('p1', 'characters', ME));
    expect(choiceCards(g)).toEqual([V.c1]);
  });

  it('a rested cost-3 Character is not offered (cost 2 or less)', () => {
    const g = game([rested(V.c3), rested(V.c2)]);
    activate(g, g.find('p1', 'characters', ME));
    expect(choiceCards(g)).toEqual([V.c2]);
  });

  it('an active (not rested) cost-2 Character is not offered', () => {
    const g = game([V.c2, rested(V.c1)]);
    activate(g, g.find('p1', 'characters', ME));
    expect(choiceCards(g)).toEqual([V.c1]);
  });

  it('"up to 1": with two eligible targets only one can be chosen', () => {
    const g = game([rested(V.c2), rested(V.c1)]);
    activate(g, g.find('p1', 'characters', ME));
    expect(choiceCards(g)).toEqual([V.c1, V.c2].sort());
    choose(g, [g.find('p2', 'characters', V.c2), g.find('p2', 'characters', V.c1)].slice(0, 1));
    expect(charsOf(g, 'p2')).toHaveLength(1);
  });

  it('"up to 1": choosing nobody still trashes this Character (the cost was paid) and K.O.s nothing', () => {
    const g = game([rested(V.c2)]);
    activate(g, g.find('p1', 'characters', ME));
    chooseNone(g);
    expect(charsOf(g, 'p2')).toEqual([V.c2]);
    expect(trashOf(g, 'p1')).toEqual([ME]);
  });

  it('the cost is trashing, not resting: a rested Doflamingo can still activate', () => {
    const g = mine(LD.kid, { characters: [rested(ME)] }, { characters: [rested(V.c2)] });
    activate(g, g.find('p1', 'characters', ME));
    choose(g, [g.find('p2', 'characters', V.c2)]);
    expect(charsOf(g, 'p2')).toEqual([]);
    expect(trashOf(g, 'p1')).toEqual([ME]);
  });

  it('only Characters are targets: the opposing Leader is never offered', () => {
    const g = mine(LD.kid, { characters: [ME] }, { characters: [rested(V.c2)] });
    activate(g, g.find('p1', 'characters', ME));
    expect(choices(g)).not.toContain(g.leader('p2'));
    expect(choices(g)).not.toContain(g.leader('p1'));
  });

  it('it can be activated the turn it is played (an [Activate: Main] has no summoning sickness)', () => {
    const g = mine(
      LD.kid,
      { characters: [{ card: ME, playedThisTurn: true }] },
      { characters: [rested(V.c2)] },
    );
    expect(canActivate(g, g.find('p1', 'characters', ME))).toBe(true);
  });

  it('my own rested Characters are not targets (only the opponent’s)', () => {
    const g = game([rested(V.c2)], { characters: [ME, rested(V.c1)] });
    activate(g, g.find('p1', 'characters', ME));
    expect(choiceCards(g)).toEqual([V.c2]);
  });
});
