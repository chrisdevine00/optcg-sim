/**
 * OP03-090 Blueno (Black Character, cost 5, 6000, Counter +1000, {CP9}).
 * "[DON!! x1] This Character gains [Blocker]. [On K.O.] Play up to 1 Character card with a type
 * including "CP" and a cost of 4 or less from your trash rested."
 * Scenery: Jerry {CP6} cost 2, Nero {CP9} cost 3, Kumadori {CP9} cost 4, Jabra {CP9} cost 5,
 * Law (not CP) cost 5, Fullbody {Navy} cost 2; Thatch (red, cost 6, 8000) attacks.
 */
import { describe, expect, it } from 'vitest';
import { attack, blockers, passBlock, passCounter } from '../helpers.ts';
import {
  chars,
  drive,
  offeredCards,
  SC3,
  sorted,
  theirs,
  trash,
  V,
} from './helpers-op03-ind-g4.ts';

const BLUENO = 'OP03-090';

/** Blueno (rested, optional DON!!) is attacked by Thatch (8000) on the opponent's turn and K.O.d. */
function koed(trashCards: string[], don = 0) {
  const g = theirs(
    { characters: [{ card: BLUENO, don, rested: true }], trash: trashCards },
    { characters: [V.c6] },
  );
  attack(g, g.find('p2', 'characters', V.c6), g.find('p1', 'characters', BLUENO));
  passBlock(g);
  passCounter(g);
  return g;
}

describe('OP03-090 Blueno: [DON!! x1] gains [Blocker]; [On K.O.] play a {CP} Character (cost 4 or less) from the trash rested', () => {
  it('[DON!! x1]: with 1 DON!! given it can block', () => {
    const g = theirs({ characters: [{ card: BLUENO, don: 1 }] }, { characters: [V.c3] });
    attack(g, g.find('p2', 'characters', V.c3), g.leader('p1'));
    expect(blockers(g)).toEqual([g.find('p1', 'characters', BLUENO)]);
  });

  it('without a DON!! it has no [Blocker]', () => {
    const g = theirs({ characters: [BLUENO] }, { characters: [V.c3] });
    attack(g, g.find('p2', 'characters', V.c3), g.leader('p1'));
    expect(blockers(g)).toEqual([]);
  });

  it('[On K.O.]: offers {CP} Characters with cost 4 or less only', () => {
    const g = koed([SC3.jerry2, SC3.kumadori4, SC3.jabra5, SC3.law5, SC3.fullbody2]);
    expect(chars(g)).toEqual([]);
    expect(offeredCards(g)).toEqual(sorted([SC3.jerry2, SC3.kumadori4]));
  });

  it('plays the chosen card from the trash, rested', () => {
    const g = koed([SC3.jerry2, SC3.kumadori4]);
    drive(g, 'p1', { want: [g.find('p1', 'trash', SC3.kumadori4)] });
    expect(chars(g)).toEqual([SC3.kumadori4]);
    expect(g.card(g.find('p1', 'characters', SC3.kumadori4)).rested).toBe(true);
    expect(trash(g)).toContain(BLUENO);
    expect(trash(g)).toContain(SC3.jerry2);
  });

  it('a cost-4 {CP} Character (the boundary) can be played', () => {
    const g = koed([SC3.kumadori4]);
    expect(offeredCards(g)).toEqual([SC3.kumadori4]);
  });

  it('only a cost-5 {CP} Character and a non-{CP} Character in the trash: nothing to play', () => {
    const g = koed([SC3.jabra5, SC3.law5]);
    drive(g, 'p1');
    expect(chars(g)).toEqual([]);
  });

  it('"up to 1": may play nothing', () => {
    const g = koed([SC3.jerry2, SC3.nero3]);
    drive(g, 'p1');
    expect(chars(g)).toEqual([]);
    expect(trash(g)).toHaveLength(3);
  });

  it('it works without DON!! given (the [On K.O.] has no DON!! condition)', () => {
    const g = koed([SC3.nero3], 0);
    drive(g, 'p1', { want: [g.find('p1', 'trash', SC3.nero3)] });
    expect(chars(g)).toEqual([SC3.nero3]);
  });

  it('only 1 Character is played even with several in the trash', () => {
    const g = koed([SC3.jerry2, SC3.nero3, SC3.kumadori4]);
    drive(g, 'p1', {
      want: [g.find('p1', 'trash', SC3.jerry2), g.find('p1', 'trash', SC3.nero3)],
    });
    expect(chars(g)).toHaveLength(1);
    expect(trash(g)).toHaveLength(3);
  });

  it('it does not trigger when Blueno is not K.O.d (a different Character of mine is)', () => {
    const g = theirs(
      { characters: [BLUENO, { card: V.c1, rested: true }], trash: [SC3.nero3] },
      { characters: [V.c6] },
    );
    attack(g, g.find('p2', 'characters', V.c6), g.find('p1', 'characters', V.c1));
    passBlock(g);
    passCounter(g);
    drive(g, 'p1');
    expect(chars(g)).toEqual([BLUENO]);
    expect(trash(g)).toContain(SC3.nero3);
  });
});
