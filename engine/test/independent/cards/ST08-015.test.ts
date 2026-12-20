/**
 * ST08-015 Gum-Gum Pistol (Black Event, cost 3, {Straw Hat Crew}).
 * "[Main] K.O. up to 1 of your opponent's Characters with a cost of 2 or less. [Trigger] Draw 1 card."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  atMain,
  attack,
  chars,
  choose,
  chooseNone,
  dons,
  hand,
  kind,
  offered,
  passBlock,
  playFromHand,
  pos,
  trash,
  VN,
} from './helpers-st0109-ind-g5.ts';

const U = 'ST08-015';

describe('ST08-015 Gum-Gum Pistol', () => {
  it('[Main] offers only opponent Characters with cost 2 or less (cost 2 included, cost 3 not)', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c1, VN.c2, VN.c3, VN.c4] });
    playFromHand(g, U);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([VN.c1, VN.c2].sort());
  });

  it("K.O.s the chosen Character into its owner's trash", () => {
    const g = pos({ hand: [U] }, { characters: [VN.c1, VN.c2, VN.c3] });
    playFromHand(g, U);
    choose(g, [at(g, 'p2', 'characters', VN.c2)]);
    expect(chars(g, 'p2').sort()).toEqual([VN.c1, VN.c3].sort());
    expect(trash(g, 'p2')).toEqual([VN.c2]);
  });

  it('"up to 1": may K.O. nobody', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c1] });
    playFromHand(g, U);
    chooseNone(g);
    expect(chars(g, 'p2')).toEqual([VN.c1]);
    expect(atMain(g)).toBe(true);
  });

  it("only 1 Character is K.O.'d", () => {
    const g = pos({ hand: [U] }, { characters: [VN.c1, VN.c2] });
    playFromHand(g, U);
    choose(g, [at(g, 'p2', 'characters', VN.c1)]);
    expect(chars(g, 'p2')).toEqual([VN.c2]);
  });

  it('never offers your own Characters', () => {
    const g = pos({ hand: [U], characters: [VN.c1] }, { characters: [VN.c2] });
    playFromHand(g, U);
    expect(offered(g)).toEqual([VN.c2]);
  });

  it('costs 3 DON!! and the Event goes to the trash', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c1] });
    playFromHand(g, U);
    chooseNone(g);
    expect(dons(g, 'p1').rested).toBe(3);
    expect(trash(g, 'p1')).toEqual([U]);
  });

  it("with no valid target the Event can still be played and nothing is K.O.'d", () => {
    const g = pos({ hand: [U] }, { characters: [VN.c4] });
    playFromHand(g, U);
    if (kind(g) === 'choose') expect(offered(g)).toEqual([]);
    expect(chars(g, 'p2')).toEqual([VN.c4]);
  });

  it("the opponent's Characters whose cost was lowered to 2 count (cost 4 with -2)", () => {
    const g = pos({ hand: ['ST08-008', U] }, { characters: [VN.c3] });
    playFromHand(g, 'ST08-008');
    choose(g, [at(g, 'p2', 'characters', VN.c3)]);
    playFromHand(g, U);
    expect(offered(g)).toEqual([VN.c3]);
  });

  it('[Trigger] Draw 1 card: activating from Life draws 1 and the Event is trashed', () => {
    const g = pos({ life: [U, VN.c1, VN.c2], deck: [VN.c5, VN.c6] }, { characters: [VN.c4] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c4), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    expect(hand(g)).toEqual([VN.c5]);
    expect(trash(g, 'p1')).toEqual([U]);
  });

  it('[Trigger] declined: the Event goes to hand and nothing is drawn', () => {
    const g = pos({ life: [U, VN.c1, VN.c2], deck: [VN.c5, VN.c6] }, { characters: [VN.c4] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c4), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: false });
    expect(hand(g)).toEqual([U]);
  });
});
