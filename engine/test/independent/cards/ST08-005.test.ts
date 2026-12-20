/**
 * ST08-005 Shanks (Black Character, cost 9, 10000, {Red-Haired Pirates}).
 * "[On Play] You may trash 1 card from your hand: K.O. all Characters with a cost of 1 or less."
 * Official Q&A: it K.O.s ALL such Characters, yours and your opponent's; you cannot choose which.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  atMain,
  chars,
  choose,
  decline,
  hand,
  kind,
  playFromHand,
  pos,
  trash,
  VN,
} from './helpers-st0109-ind-g5.ts';

const U = 'ST08-005';
const HIGUMA = 'ST08-008';

/** p1 plays Shanks (cost 9) with `handExtra` also in hand; the trash cost is paid with the first of them. */
function play(p1: Parameters<typeof pos>[0] = {}, p2: Parameters<typeof pos>[1] = {}) {
  const g = pos({ hand: [U, VN.c5, VN.c6], ...p1 }, p2);
  playFromHand(g, U);
  return g;
}

function payCost(g: ReturnType<typeof pos>, card: string) {
  expect(kind(g)).toBe('optional');
  act(g, { type: 'optional', accept: true });
  choose(g, [at(g, 'p1', 'hand', card)]);
}

describe('ST08-005 Shanks', () => {
  it("trash 1 card from hand: every Character with cost 1 or less is K.O.'d on both sides", () => {
    const g = play({ characters: [VN.c1, VN.c2] }, { characters: [VN.c1, VN.c3] });
    payCost(g, VN.c5);
    expect(chars(g, 'p1').sort()).toEqual([VN.c2, U].sort());
    expect(chars(g, 'p2')).toEqual([VN.c3]);
    expect(trash(g, 'p1').sort()).toEqual([VN.c1, VN.c5].sort());
    expect(trash(g, 'p2')).toEqual([VN.c1]);
  });

  it("Q&A: you cannot pick which Characters are K.O.'d (no choice is offered)", () => {
    const g = play({ characters: [VN.c1] }, { characters: [VN.c1, VN.c1] });
    payCost(g, VN.c5);
    expect(kind(g)).toBe('main');
    expect(chars(g, 'p2')).toEqual([]);
    expect(chars(g, 'p1')).toEqual([U]);
  });

  it('cost 2 is the boundary: it survives', () => {
    const g = play({}, { characters: [VN.c2, VN.mohji] });
    payCost(g, VN.c5);
    expect(chars(g, 'p2')).toEqual([VN.c2]);
  });

  it('"you may": declining the trash cost K.O.s nothing and keeps the hand', () => {
    const g = play({ characters: [VN.c1] }, { characters: [VN.c1] });
    expect(kind(g)).toBe('optional');
    decline(g);
    expect(chars(g, 'p2')).toEqual([VN.c1]);
    expect(chars(g, 'p1').sort()).toEqual([VN.c1, U].sort());
    expect(hand(g)).toHaveLength(2);
    expect(atMain(g)).toBe(true);
  });

  it('only the chosen hand card is trashed, the other stays', () => {
    const g = play({}, { characters: [VN.mohji] });
    payCost(g, VN.c6);
    expect(trash(g, 'p1')).toEqual([VN.c6]);
    expect(hand(g)).toEqual([VN.c5]);
  });

  it("with an empty hand the cost cannot be paid: nothing is K.O.'d", () => {
    const g = pos({ hand: [U], characters: [VN.c1] }, { characters: [VN.c1] });
    playFromHand(g, U);
    if (kind(g) === 'optional') {
      expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
      decline(g);
    }
    expect(chars(g, 'p2')).toEqual([VN.c1]);
    expect(chars(g, 'p1').sort()).toEqual([VN.c1, U].sort());
  });

  it("Shanks himself (cost 9) is not K.O.'d and stays with 10000 power", () => {
    const g = play({}, { characters: [VN.c1] });
    payCost(g, VN.c5);
    const s = g.card(at(g, 'p1', 'characters', U));
    expect(s.power).toBe(10000);
    expect(s.cost).toBe(9);
  });

  it('"cost of 1 or less" is the current cost: a cost 2 Character lowered to 0 is K.O.\'d too', () => {
    const g = pos({ hand: [HIGUMA, U, VN.c5], characters: [] }, { characters: [VN.c2, VN.c3] });
    playFromHand(g, HIGUMA);
    choose(g, [at(g, 'p2', 'characters', VN.c2)]);
    playFromHand(g, U);
    payCost(g, VN.c5);
    expect(chars(g, 'p2')).toEqual([VN.c3]);
    // Higuma himself (cost 1) is K.O.'d as well.
    expect(chars(g, 'p1')).toEqual([U]);
  });

  it('nothing to K.O.: the effect resolves without error', () => {
    const g = play({}, { characters: [VN.c4] });
    payCost(g, VN.c5);
    expect(atMain(g)).toBe(true);
    expect(chars(g, 'p2')).toEqual([VN.c4]);
  });
});
