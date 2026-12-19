/**
 * ST10-012 Bepo (Character, Purple, cost 4, 5000, Counter +1000, {Heart Pirates}/{Minks}).
 * "[On Play] / [When Attacking] If your opponent has more DON!! cards on their field than you, add up
 *  to 1 DON!! card from your DON!! deck and rest it."
 */
import { describe, expect, it } from 'vitest';
import {
  addDon,
  at,
  atMain,
  chars,
  don,
  endBattle,
  kind,
  onFieldDon,
  playFromHand,
  pos,
  VN,
} from './helpers-st10-14-ind-g1.ts';
import { attack } from '../helpers.ts';

const U = 'ST10-012';

/** Bepo in hand: p1 has `mine` DON!! (4 pay the cost, all stay on the field), p2 has `theirs`. */
const onPlay = (mine: number, theirs: number, p2: Record<string, unknown> = {}) =>
  pos(
    { hand: [U], costArea: { active: mine, rested: 0 } },
    { costArea: { active: theirs, rested: 0 }, ...p2 },
  );

/** Bepo ready on the field. */
const onField = (mine: number, theirs: number, p2: Record<string, unknown> = {}) =>
  pos(
    { characters: [U], costArea: { active: mine, rested: 0 } },
    { costArea: { active: theirs, rested: 0 }, ...p2 },
  );

describe('ST10-012 Bepo', () => {
  it('[On Play] opponent has more DON!! (6 vs 5): adds 1 DON!! from the DON!! deck, rested', () => {
    const g = onPlay(5, 6);
    playFromHand(g, U);
    expect(kind(g)).toBe('choose');
    addDon(g, 1);
    expect(onFieldDon(g, 'p1')).toBe(6);
    expect(don(g, 'p1')).toMatchObject({ active: 1, rested: 5, deck: 4 });
  });

  it('[On Play] equal DON!! (5 vs 5): nothing is added', () => {
    const g = onPlay(5, 5);
    playFromHand(g, U);
    expect(atMain(g, 'p1')).toBe(true);
    expect(don(g, 'p1')).toMatchObject({ active: 1, rested: 4, deck: 5 });
  });

  it('[On Play] opponent has fewer DON!! (4 vs 5): nothing is added', () => {
    const g = onPlay(5, 4);
    playFromHand(g, U);
    expect(atMain(g, 'p1')).toBe(true);
    expect(don(g, 'p1').deck).toBe(5);
  });

  it('[On Play] "up to 1": may add none', () => {
    const g = onPlay(5, 10);
    playFromHand(g, U);
    addDon(g, 0);
    expect(don(g, 'p1').deck).toBe(5);
    expect(chars(g, 'p1')).toEqual([U]);
  });

  it("DON!! given to the opponent's Characters count as on their field (3 in cost area + 2 given vs my 4)", () => {
    const g = onPlay(4, 3, { characters: [{ card: VN.c3, don: 2 }] });
    playFromHand(g, U);
    expect(kind(g)).toBe('choose');
    addDon(g, 1);
    expect(onFieldDon(g, 'p1')).toBe(5);
  });

  it('rested DON!! of the opponent count too', () => {
    const g = pos(
      { hand: [U], costArea: { active: 4, rested: 0 } },
      { costArea: { active: 0, rested: 5 } },
    );
    playFromHand(g, U);
    expect(kind(g)).toBe('choose');
    addDon(g, 1);
    expect(don(g, 'p1').rested).toBe(5);
  });

  it('[When Attacking] opponent has more DON!!: adds 1 rested DON!!', () => {
    const g = onField(5, 8);
    attack(g, at(g, 'p1', 'characters', U), g.leader('p2'));
    expect(kind(g)).toBe('choose');
    addDon(g, 1);
    expect(don(g, 'p1')).toMatchObject({ active: 5, rested: 1, deck: 4 });
  });

  it('[When Attacking] equal DON!!: nothing is added, the attack goes to the Block Step', () => {
    const g = onField(5, 5);
    attack(g, at(g, 'p1', 'characters', U), g.leader('p2'));
    expect(kind(g)).toBe('block');
    expect(don(g, 'p1').deck).toBe(5);
  });

  it('[When Attacking] adds at most 1 per attack and the battle continues afterwards', () => {
    const g = onField(1, 10);
    attack(g, at(g, 'p1', 'characters', U), g.leader('p2'));
    addDon(g, 1);
    expect(kind(g)).toBe('block');
    endBattle(g);
    expect(don(g, 'p1').deck).toBe(8);
    expect(atMain(g, 'p1')).toBe(true);
  });
});
