/**
 * ST02-010 Basil Hawkins (Green Character, cost 5, 6000, no Counter, {Hawkins Pirates}/{Supernovas}).
 * "[DON!! x1] [Once Per Turn] [Your Turn] If this Character battles your opponent's Character, set this
 * card as active."
 * Official Q&A: becomes active at the end of the battle; also when it attacks the Leader and the
 * opponent blocks with a Character; not when the battle is cut short.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  atMain,
  BL,
  chars,
  endBattle,
  endTurn,
  kind,
  passBlock,
  pos,
  VN,
} from './helpers-st0109-ind-g1.ts';

const H = 'ST02-010';
const rested = (card: string) => ({ card, rested: true });

const hawkins = (don: number, opp: unknown[], rest = false) =>
  pos(
    { characters: [{ card: H, don, rested: rest }], costArea: { active: 10 - don, rested: 0 } },
    { characters: opp as string[] },
  );

const attackChar = (g: ReturnType<typeof pos>, target: string) =>
  act(g, {
    type: 'attack',
    attacker: at(g, 'p1', 'characters', H),
    target: at(g, 'p2', 'characters', target),
  });

describe('ST02-010 Basil Hawkins', () => {
  it('with 1 DON!!: after battling a Character he is active again (he rested to attack)', () => {
    const g = hawkins(1, [rested(VN.c1)]);
    attackChar(g, VN.c1);
    endBattle(g);
    expect(chars(g, 'p2')).toEqual([]);
    expect(g.card(at(g, 'p1', 'characters', H)).rested).toBe(false);
  });

  it('with no DON!!: he stays rested after battling a Character', () => {
    const g = hawkins(0, [rested(VN.c1)]);
    attackChar(g, VN.c1);
    endBattle(g);
    expect(g.card(at(g, 'p1', 'characters', H)).rested).toBe(true);
  });

  it('attacking the Leader without a block is not a battle with a Character: stays rested', () => {
    const g = hawkins(1, [VN.c1]);
    act(g, { type: 'attack', attacker: at(g, 'p1', 'characters', H), target: g.leader('p2') });
    passBlock(g);
    endBattle(g);
    expect(g.card(at(g, 'p1', 'characters', H)).rested).toBe(true);
  });

  it('Q&A: attacking the Leader and being blocked by a Character makes him active', () => {
    const g = hawkins(1, [BL.b4000]);
    act(g, { type: 'attack', attacker: at(g, 'p1', 'characters', H), target: g.leader('p2') });
    expect(kind(g)).toBe('block');
    act(g, { type: 'block', blocker: at(g, 'p2', 'characters', BL.b4000) });
    endBattle(g);
    expect(g.card(at(g, 'p1', 'characters', H)).rested).toBe(false);
  });

  it('[Once Per Turn]: the second Character battle in the same turn does not set him active again', () => {
    const g = hawkins(1, [rested(VN.c1), rested(VN.c2)]);
    attackChar(g, VN.c1);
    endBattle(g);
    expect(g.card(at(g, 'p1', 'characters', H)).rested).toBe(false);
    attackChar(g, VN.c2);
    endBattle(g);
    expect(chars(g, 'p2')).toEqual([]);
    expect(g.card(at(g, 'p1', 'characters', H)).rested).toBe(true);
  });

  it("[Your Turn]: on the opponent's turn a battle with a Character does not set him active", () => {
    const g = pos(
      { characters: [{ card: H, don: 1, rested: true }], costArea: { active: 9, rested: 0 } },
      { characters: [VN.c1] },
      'p2',
    );
    act(g, {
      type: 'attack',
      attacker: at(g, 'p2', 'characters', VN.c1),
      target: at(g, 'p1', 'characters', H),
    });
    endBattle(g);
    expect(g.card(at(g, 'p1', 'characters', H)).rested).toBe(true);
    expect(atMain(g, 'p2')).toBe(true);
  });

  it('works with more than 1 DON!! given (x1 means at least 1)', () => {
    const g = hawkins(2, [rested(VN.c1)]);
    attackChar(g, VN.c1);
    endBattle(g);
    expect(g.card(at(g, 'p1', 'characters', H)).rested).toBe(false);
  });

  it('an active Hawkins that is attacked (blocking and battling on my turn is not possible) keeps no effect on turn end', () => {
    const g = hawkins(1, [rested(VN.c1)]);
    attackChar(g, VN.c1);
    endBattle(g);
    endTurn(g);
    expect(atMain(g, 'p2')).toBe(true);
    expect(g.card(at(g, 'p1', 'characters', H)).rested).toBe(false);
  });

  it("the result of the battle does not matter: attacking a stronger rested Character (nobody K.O.'d) still sets him active", () => {
    const g = hawkins(1, [rested('OP12-005')]);
    attackChar(g, 'OP12-005');
    endBattle(g);
    expect(chars(g, 'p2')).toEqual(['OP12-005']);
    expect(chars(g, 'p1')).toEqual([H]);
    expect(g.card(at(g, 'p1', 'characters', H)).rested).toBe(false);
  });
});
