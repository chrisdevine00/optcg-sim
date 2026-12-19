/**
 * OP03-066 Paulie (Purple Character, cost 5, 6000, no Counter, {Galley-La Company}/{Water Seven}).
 * "[On Play] (2) (You may rest the specified number of DON!! cards in your cost area.): Add up to 1 DON!!
 * card from your DON!! deck and set it as active. Then, if you have 8 or more DON!! cards on your field,
 * K.O. up to 1 of your opponent's Characters with a cost of 4 or less."
 * Q&A: with 7 DON!! on the field, adding one makes 8 and the K.O. may be done.
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  addDonCount,
  canFinish,
  charIds,
  choiceCards,
  choose,
  chooseNone,
  choices,
  decline,
  donOf,
  handIds,
  kind,
  mine,
  offered,
  payDon,
  playCard,
  SC,
  trashIds,
} from './helpers-op03-ind-g3.ts';

const ME = 'OP03-066';
/** n active DON!! (the rest of the 10 stay in the DON!! deck). */
const game = (active: number, opp: string[] = [SC.c4]) =>
  mine({ hand: [ME], costArea: { active, rested: 0 } }, { characters: opp });
const onField = (g: ReturnType<typeof game>) => {
  const d = donOf(g, 'p1');
  return d.active + d.rested + d.given;
};
function usePaulie(g: ReturnType<typeof game>, add: 0 | 1 = 1) {
  playCard(g, ME);
  accept(g);
  payDon(g, 2);
  addDonCount(g, add);
}

describe('OP03-066 Paulie', () => {
  it('Q&A: 7 DON!! on the field, rest 2, add 1 (8 on the field): the K.O. is done', () => {
    const g = game(7);
    usePaulie(g);
    expect(onField(g)).toBe(8);
    choose(g, [g.find('p2', 'characters', SC.c4)]);
    expect(charIds(g, 'p2')).toEqual([]);
    expect(trashIds(g, 'p2')).toEqual([SC.c4]);
  });

  it('the DON!! card added from the DON!! deck is set as active', () => {
    const g = game(7);
    usePaulie(g);
    choose(g, [g.find('p2', 'characters', SC.c4)]);
    // 7 active - 5 (cost) - 2 (rested for the effect) = 0 active, then +1 active
    expect(donOf(g, 'p1')).toMatchObject({ active: 1, rested: 7, deck: 2 });
  });

  it('resting 2 DON!! is a cost: two DON!! are rested for it in addition to the 5 for playing', () => {
    const g = game(10);
    playCard(g, ME);
    accept(g);
    payDon(g, 2);
    expect(donOf(g, 'p1').rested).toBe(7);
    expect(donOf(g, 'p1').active).toBe(3);
  });

  it('K.O. limit: a cost 5 Character is not offered, a cost 4 and a cost 1 are', () => {
    const g = game(7, [SC.c5, SC.c4, SC.c1]);
    usePaulie(g);
    expect(choiceCards(g).sort()).toEqual([SC.c1, SC.c4].sort());
  });

  it('"up to 1": the K.O. may be skipped', () => {
    const g = game(7);
    usePaulie(g);
    expect(canFinish(g)).toBe(true);
    chooseNone(g);
    expect(charIds(g, 'p2')).toEqual([SC.c4]);
  });

  it('"up to 1": two valid targets, only one is K.O.d', () => {
    const g = game(7, [SC.c4, SC.c3]);
    usePaulie(g);
    choose(g, [g.find('p2', 'characters', SC.c3)]);
    expect(charIds(g, 'p2')).toEqual([SC.c4]);
  });

  it("only the opponent's Characters can be K.O.d: my own Characters are not offered", () => {
    const g = mine(
      { hand: [ME], characters: [SC.c1], costArea: { active: 7, rested: 0 } },
      { characters: [SC.c2] },
    );
    usePaulie(g);
    expect(choiceCards(g)).toEqual([SC.c2]);
  });

  it('adding no DON!! (up to 1: none) leaves 7 on the field: the "8 or more" condition fails, no K.O.', () => {
    const g = game(7);
    usePaulie(g, 0);
    expect(onField(g)).toBe(7);
    if (kind(g) === 'choose') expect(choices(g)).toEqual([]);
    expect(charIds(g, 'p2')).toEqual([SC.c4]);
  });

  it('declining the (2) cost: no DON!! is added and nothing is K.O.d', () => {
    const g = game(7);
    playCard(g, ME);
    decline(g);
    expect(onField(g)).toBe(7);
    expect(donOf(g, 'p1').deck).toBe(3);
    expect(charIds(g, 'p2')).toEqual([SC.c4]);
    expect(charIds(g)).toEqual([ME]);
  });

  it('with only 6 DON!! the (2) cannot be paid after the 5 for playing: no effect', () => {
    const g = game(6);
    playCard(g, ME);
    if (kind(g) === 'optional') expect(offered(g, 'p1')).toBe(false);
    expect(charIds(g, 'p2')).toEqual([SC.c4]);
    expect(donOf(g, 'p1').deck).toBe(4);
    expect(handIds(g)).toEqual([]);
  });
});
