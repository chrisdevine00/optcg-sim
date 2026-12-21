/**
 * OP12-020 Roronoa Zoro (Leader, Green, 5000, 5 Life, {Straw Hat Crew}/{Supernovas}).
 * "[DON!! x3] [Activate: Main] [Once Per Turn] If this Leader battles your opponent's Character
 * during this turn, set this Leader as active. Then, this Leader cannot attack your opponent's
 * Characters with a base cost of 7 or less during this turn."
 * Q&A (OP12): works after a battle against a Blocker Character (when attacking a Leader); not when
 * the Blocker was a Leader (OP05-022); DON!! can be given after the battle to reach x3; not if the
 * opponent's Character left the field mid-battle; OP16-079 Yamato redirect to Leader: no.
 */
import { describe, expect, it } from 'vitest';
import {
  abilities,
  act,
  at,
  atMain,
  blockWith,
  COST3,
  COST7,
  COST8,
  endBattle,
  kind,
  pos,
  ZORO,
} from './helpers-held-ind-gB.ts';
import { attackTargets, canAttack } from '../helpers.ts';
import type { TestGame } from '../../fixtures/index.ts';

const RESTED = (card: string) => ({ card, rested: true });

/** Zoro (3 DON!! given unless stated) attacks `target`; the battle runs without block or counter. */
function zoroAttacks(g: TestGame, target: ReturnType<TestGame['leader']>) {
  act(g, { type: 'attack', attacker: g.leader('p1'), target });
  endBattle(g);
}

function useEffect(g: TestGame) {
  const z = g.leader('p1');
  const [ab] = abilities(g, z);
  expect(ab).toBeDefined();
  act(g, { type: 'activate', card: z, ability: ab! });
  if (kind(g) === 'optional') act(g, { type: 'optional', accept: true });
}

/** Zoro with `n` DON!! given and the rest of 10 DON!! active; p2 as given. */
function zpos(n: number, p2: Parameters<typeof pos>[1], p1: Parameters<typeof pos>[0] = {}) {
  return pos(
    { leader: { card: ZORO, don: n }, costArea: { active: 10 - n, rested: 0 }, ...p1 },
    p2,
  );
}

const isRested = (g: TestGame) => g.card(g.leader('p1')).rested;

describe('OP12-020 Roronoa Zoro', () => {
  it('[DON!! x3]: with only 2 DON!! given the [Activate: Main] is not offered', () => {
    const g = zpos(2, { characters: [RESTED(COST3)] });
    expect(abilities(g, g.leader('p1'))).toEqual([]);
  });

  it('[DON!! x3]: with 3 DON!! given and a battle with a Character it is offered', () => {
    const g = zpos(3, { characters: [RESTED(COST3)] });
    expect(abilities(g, g.leader('p1'))).toEqual([]); // no battle yet (QA-OP12 Q25)
    zoroAttacks(g, at(g, 'p2', 'characters', COST3));
    expect(abilities(g, g.leader('p1'))).toHaveLength(1);
  });

  it('after battling a Character, activating sets the rested Leader active', () => {
    const g = zpos(3, { characters: [RESTED(COST8)] });
    zoroAttacks(g, at(g, 'p2', 'characters', COST8));
    expect(atMain(g, 'p1')).toBe(true);
    expect(isRested(g)).toBe(true);
    useEffect(g);
    expect(isRested(g)).toBe(false);
  });

  it('then it cannot attack Characters with a base cost of 7 or less this turn, but can attack cost 8 and the Leader', () => {
    const g = zpos(3, { characters: [RESTED(COST8), RESTED(COST7), RESTED(COST3)] });
    zoroAttacks(g, at(g, 'p2', 'characters', COST8));
    useEffect(g);
    const targets = attackTargets(g, g.leader('p1'));
    expect(targets).not.toContain(at(g, 'p2', 'characters', COST7));
    expect(targets).not.toContain(at(g, 'p2', 'characters', COST3));
    expect(targets).toContain(g.leader('p2'));
    // The cost-8 Character is gone (K.O.'d by 5000+3000 power vs 10000? no: it survives) so check it is still a target.
    expect(targets).toContain(at(g, 'p2', 'characters', COST8));
  });

  it('the restriction ends with the turn: next turn Zoro may attack a rested cost 3 Character', () => {
    const g = zpos(3, { characters: [RESTED(COST8), COST3] });
    zoroAttacks(g, at(g, 'p2', 'characters', COST8));
    useEffect(g);
    act(g, { type: 'endTurn' });
    // p2's cost 3 Character attacks p1's Leader and ends rested; then p2 ends the turn.
    act(g, { type: 'attack', attacker: at(g, 'p2', 'characters', COST3), target: g.leader('p1') });
    endBattle(g);
    act(g, { type: 'endTurn' });
    expect(atMain(g, 'p1')).toBe(true);
    expect(g.card(at(g, 'p2', 'characters', COST3)).rested).toBe(true);
    expect(canAttack(g, g.leader('p1'), at(g, 'p2', 'characters', COST3))).toBe(true);
  });

  it('"If this Leader battles your opponent\'s Character": a battle with the Leader does not count', () => {
    const g = zpos(3, { characters: [RESTED(COST3)] });
    zoroAttacks(g, g.leader('p2'));
    expect(isRested(g)).toBe(true);
    expect(abilities(g, g.leader('p1'))).toEqual([]);
  });

  it('Q&A: attacking the Leader but battling a [Blocker] Character counts', () => {
    const g = zpos(
      3,
      { characters: ['OP01-044'] }, // Shachi, [Blocker], 4000
    );
    act(g, { type: 'attack', attacker: g.leader('p1'), target: g.leader('p2') });
    expect(kind(g)).toBe('block');
    blockWith(g, at(g, 'p2', 'characters', 'OP01-044'));
    expect(atMain(g, 'p1')).toBe(true);
    useEffect(g);
    expect(isRested(g)).toBe(false);
  });

  it("Q&A: attacking a Character but the opponent's Leader [Blocker] (OP05-022) takes the battle: no", () => {
    const g = zpos(3, { leader: 'OP05-022', characters: [RESTED(COST8)] });
    act(g, { type: 'attack', attacker: g.leader('p1'), target: at(g, 'p2', 'characters', COST8) });
    blockWith(g, g.leader('p2'));
    expect(atMain(g, 'p1')).toBe(true);
    expect(abilities(g, g.leader('p1'))).toEqual([]);
    expect(isRested(g)).toBe(true);
  });

  it('Q&A: DON!! given after the battle to reach x3 lets the effect be used', () => {
    const g = zpos(2, { characters: [RESTED(COST8)] });
    zoroAttacks(g, at(g, 'p2', 'characters', COST8));
    expect(abilities(g, g.leader('p1'))).toEqual([]);
    act(g, { type: 'giveDon', target: g.leader('p1') });
    expect(abilities(g, g.leader('p1'))).toHaveLength(1);
    useEffect(g);
    expect(isRested(g)).toBe(false);
  });

  it('[Once Per Turn]: after a second battle it cannot be used again', () => {
    const g = zpos(3, { characters: [RESTED(COST8), RESTED(COST8)] });
    zoroAttacks(g, at(g, 'p2', 'characters', COST8, 0));
    useEffect(g);
    zoroAttacks(g, at(g, 'p2', 'characters', COST8, 1));
    expect(isRested(g)).toBe(true);
    expect(abilities(g, g.leader('p1'))).toEqual([]);
  });

  it('QA-OP12 Q25: before any battle the effect is not offered, and no attack restriction applies', () => {
    const g = zpos(3, { characters: [RESTED(COST3)] });
    expect(abilities(g, g.leader('p1'))).toEqual([]);
    expect(canAttack(g, g.leader('p1'), at(g, 'p2', 'characters', COST3))).toBe(true);
  });

  it('[Once Per Turn] is not spent before a battle: it is used after the first battle', () => {
    const g = zpos(3, { characters: [RESTED(COST8), RESTED(COST8)] });
    expect(abilities(g, g.leader('p1'))).toEqual([]);
    zoroAttacks(g, at(g, 'p2', 'characters', COST8, 0));
    expect(isRested(g)).toBe(true);
    useEffect(g);
    expect(isRested(g)).toBe(false);
  });
});
