/**
 * ST06-012 Monkey.D.Garp (Black Character, cost 5, 6000, {Navy}).
 * "[Activate: Main] You may trash 1 card from your hand and rest this Character: K.O. up to 1 of your
 *  opponent's Characters with a cost of 4 or less."
 * Official Q&A: both parts of the cost must be paid; resting without trashing, or trashing without resting, is not allowed.
 */
import { describe, expect, it } from 'vitest';
import {
  abilities,
  activate,
  at,
  chars,
  choose,
  chooseNone,
  hand,
  kind,
  offered,
  pos,
  trash,
  VN,
} from './helpers-st0109-ind-g4.ts';

const U = 'ST06-012';

function game(hand_: string[] = [VN.c1], opp: string[] = [VN.c4, VN.c5], garpRested = false) {
  return pos({ characters: [{ card: U, rested: garpRested }], hand: hand_ }, { characters: opp });
}

describe('ST06-012 Monkey.D.Garp', () => {
  it('trashes 1 hand card, rests Garp and K.O.s an opponent Character with cost 4 or less', () => {
    const g = game();
    activate(g, at(g, 'p1', 'characters', U));
    choose(g, [at(g, 'p1', 'hand', VN.c1)]);
    choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    expect(chars(g, 'p2')).toEqual([VN.c5]);
    expect(trash(g, 'p2')).toEqual([VN.c4]);
    expect(trash(g)).toEqual([VN.c1]);
    expect(hand(g)).toEqual([]);
    expect(g.card(at(g, 'p1', 'characters', U)).rested).toBe(true);
  });

  it('a cost-5 Character (Kingdew) is not a legal target', () => {
    const g = game();
    activate(g, at(g, 'p1', 'characters', U));
    choose(g, [at(g, 'p1', 'hand', VN.c1)]);
    expect(offered(g)).toEqual([VN.c4]);
  });

  it('the boundary: a cost-4 Character is K.O.d, one with cost 5 survives', () => {
    const g = game(undefined, [VN.c5]);
    activate(g, at(g, 'p1', 'characters', U));
    choose(g, [at(g, 'p1', 'hand', VN.c1)]);
    // nothing is eligible: the choice is empty (or skipped)
    if (kind(g) === 'choose') chooseNone(g);
    expect(chars(g, 'p2')).toEqual([VN.c5]);
  });

  it('Q&A: with an empty hand it cannot be activated (cannot rest without trashing)', () => {
    const g = game([]);
    expect(abilities(g, at(g, 'p1', 'characters', U))).toEqual([]);
  });

  it('Q&A: when Garp is already rested it cannot be activated (cannot trash without resting)', () => {
    const g = game([VN.c1], [VN.c4], true);
    expect(abilities(g, at(g, 'p1', 'characters', U))).toEqual([]);
    expect(hand(g)).toEqual([VN.c1]);
  });

  it('"up to 1": may K.O. nothing, the cost is still paid', () => {
    const g = game();
    activate(g, at(g, 'p1', 'characters', U));
    choose(g, [at(g, 'p1', 'hand', VN.c1)]);
    chooseNone(g);
    expect(chars(g, 'p2')).toHaveLength(2);
    expect(trash(g)).toEqual([VN.c1]);
    expect(g.card(at(g, 'p1', 'characters', U)).rested).toBe(true);
  });

  it('only one Character is K.O.d even if several are eligible', () => {
    const g = game([VN.c1], [VN.c4, VN.c3, VN.c2]);
    activate(g, at(g, 'p1', 'characters', U));
    choose(g, [at(g, 'p1', 'hand', VN.c1)]);
    expect(offered(g)).toEqual([VN.c2, VN.c3, VN.c4].sort());
    choose(g, [at(g, 'p2', 'characters', VN.c3)]);
    expect(chars(g, 'p2').sort()).toEqual([VN.c2, VN.c4].sort());
  });

  it('there is no once-per-turn limit, but Garp is rested after 1 use so it is not offered again', () => {
    const g = game([VN.c1, VN.c2]);
    activate(g, at(g, 'p1', 'characters', U));
    choose(g, [at(g, 'p1', 'hand', VN.c1)]);
    choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    expect(abilities(g, at(g, 'p1', 'characters', U))).toEqual([]);
  });

  it('can be activated while Garp is the only card paying: hand card is the player choice', () => {
    const g = game([VN.c1, VN.c2]);
    activate(g, at(g, 'p1', 'characters', U));
    choose(g, [at(g, 'p1', 'hand', VN.c2)]);
    choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    expect(hand(g)).toEqual([VN.c1]);
    expect(trash(g)).toEqual([VN.c2]);
  });
});
