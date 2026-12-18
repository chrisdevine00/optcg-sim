/**
 * OP08-020 Drum Kingdom (Stage, Red, cost 1, {Drum Kingdom}).
 *
 * Card text: "[Opponent's Turn] All of your [Drum Kingdom] type Characters gain +1000 power."
 *
 * Rules: [Opponent's Turn] is a condition (CR 8-3-2-4): the bonus exists only during the opponent's
 * turn; "[Drum Kingdom] type Characters" excludes the Leader and other types; it is a continuous
 * effect, so it also applies to Characters that arrive later and stops when the Stage leaves.
 */
import { describe, expect, it } from 'vitest';
import {
  CH,
  LD,
  V,
  attack,
  decision,
  endTurn,
  hand,
  mine,
  noDefence,
  theirs,
  trash,
} from './helpers-op08-ind-g2.ts';

const STAGE = 'OP08-020';
const MARIA = V.maria; // Drum Kingdom, 5000
const MUSSHURU = 'OP08-011'; // Red, cost 6, 8000, FILM / Drum Kingdom

function theirTurnGame(spec: Parameters<typeof theirs>[1] = {}) {
  return theirs(
    LD.chopper,
    { stage: STAGE, characters: [MARIA, V.chopper], ...spec },
    { characters: [CH.kingdew] },
  );
}

describe("OP08-020 Drum Kingdom: [Opponent's Turn] all your [Drum Kingdom] type Characters +1000", () => {
  it("on the opponent's turn a Drum Kingdom Character gets +1000 (5000 -> 6000)", () => {
    const g = theirTurnGame();
    expect(g.power(g.find('p1', 'characters', MARIA))).toBe(6000);
  });

  it('"all": every Drum Kingdom Character gets it (two Marias and Musshuru)', () => {
    const g = theirTurnGame({ characters: [MARIA, MARIA, MUSSHURU] });
    expect(g.power(g.find('p1', 'characters', MARIA, 0))).toBe(6000);
    expect(g.power(g.find('p1', 'characters', MARIA, 1))).toBe(6000);
    expect(g.power(g.find('p1', 'characters', MUSSHURU))).toBe(9000);
  });

  it('not on our own turn: the same Character is 5000', () => {
    const g = mine(LD.chopper, { stage: STAGE, characters: [MARIA] });
    expect(g.power(g.find('p1', 'characters', MARIA))).toBe(5000);
  });

  it("the bonus ends with the opponent's turn and is absent on ours again", () => {
    const g = theirTurnGame();
    const maria = g.find('p1', 'characters', MARIA);
    endTurn(g); // p2 ends: p1's turn 5
    expect(decision(g)?.player).toBe('p1');
    expect(g.power(maria)).toBe(5000);
  });

  it('other types do not get it: a [Tony Tony.Chopper] Animal/Straw Hat Character stays 6000', () => {
    const g = theirTurnGame();
    expect(g.power(g.find('p1', 'characters', V.chopper))).toBe(6000);
  });

  it('only Characters: our Drum Kingdom Leader (Tony Tony.Chopper, 5000) gets nothing', () => {
    const g = theirTurnGame();
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it("only our Characters: the opponent's Characters are unchanged", () => {
    const g = theirTurnGame();
    expect(g.power(g.find('p2', 'characters', CH.kingdew))).toBe(7000);
  });

  it('it matters in battle: a rested 5000 Drum Kingdom Character survives a 5000 attack because it is 6000', () => {
    const g = theirTurnGame({ characters: [{ card: MARIA, rested: true }] });
    const maria = g.find('p1', 'characters', MARIA);
    attack(g, g.leader('p2'), maria);
    noDefence(g);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([MARIA]);
  });

  it('control: without the Stage the same attack K.O.s the 5000 Character', () => {
    const g = theirs(LD.chopper, { characters: [{ card: MARIA, rested: true }] }, {});
    attack(g, g.leader('p2'), g.find('p1', 'characters', MARIA));
    noDefence(g);
    expect(g.zone('p1', 'characters')).toEqual([]);
    expect(trash(g)).toEqual([MARIA]);
    expect(hand(g)).toEqual([]);
  });
});
