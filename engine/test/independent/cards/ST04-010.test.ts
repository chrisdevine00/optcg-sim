/**
 * ST04-010 Who's.Who (Character, Purple, cost 3, 3000, {Animal Kingdom Pirates}).
 * "[On Play] DON!! −1: K.O. up to 1 of your opponent's Characters with a cost of 3 or less.
 *  [Trigger] Play this card."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  attack,
  chars,
  choices,
  choose,
  chooseNone,
  decline,
  donOf,
  hand,
  kind,
  passBlock,
  payCost,
  playFromHand,
  pos,
  trash,
  VN,
} from './helpers-st0109-ind-g3.ts';

const U = 'ST04-010';

/** p2's attacker hits the Leader; p1 has Who's.Who on top of Life and reaches the Trigger decision. */
function toTrigger() {
  const g = pos({ life: [U, VN.mohji, VN.mohji] }, { characters: [VN.c3, VN.c2] }, 'p2');
  attack(g, at(g, 'p2', 'characters', VN.c3), g.leader('p1'));
  passBlock(g);
  act(g, { type: 'endCounter' });
  return g;
}

describe("ST04-010 Who's.Who", () => {
  it('[On Play]: pay DON!! −1, K.O. a cost 3 Character (the boundary)', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c3, VN.c1] });
    playFromHand(g, U);
    payCost(g, 1);
    choose(g, [at(g, 'p2', 'characters', VN.c3)]);
    expect(chars(g, 'p2')).toEqual([VN.c1]);
    expect(trash(g, 'p2')).toEqual([VN.c3]);
    expect(donOf(g, 'p1').deck).toBe(1);
  });

  it('does not offer a cost 4 Character', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c4, VN.c2] });
    playFromHand(g, U);
    payCost(g, 1);
    expect(choices(g)).toEqual([at(g, 'p2', 'characters', VN.c2)]);
  });

  it('"up to 1": may K.O. nothing', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c2] });
    playFromHand(g, U);
    payCost(g, 1);
    chooseNone(g);
    expect(chars(g, 'p2')).toEqual([VN.c2]);
  });

  it('the DON!! cost may be declined: no K.O.', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c2] });
    playFromHand(g, U);
    decline(g);
    expect(chars(g, 'p2')).toEqual([VN.c2]);
    expect(donOf(g, 'p1').deck).toBe(0);
  });

  it('my own Characters are not offered', () => {
    const g = pos({ hand: [U], characters: [VN.c1] }, { characters: [VN.c2] });
    playFromHand(g, U);
    payCost(g, 1);
    expect(choices(g)).toEqual([at(g, 'p2', 'characters', VN.c2)]);
  });

  it('[Trigger]: played from Life, its [On Play] then K.O.s a Character', () => {
    const g = toTrigger();
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    expect(chars(g, 'p1')).toEqual([U]);
    payCost(g, 1);
    choose(g, [at(g, 'p2', 'characters', VN.c2)]);
    expect(chars(g, 'p2')).toEqual([VN.c3]);
    expect(g.zone('p1', 'life')).toHaveLength(2);
  });

  it('[Trigger] declined: the card goes to the hand and nothing is K.O.d', () => {
    const g = toTrigger();
    act(g, { type: 'trigger', activate: false });
    expect(hand(g)).toEqual([U]);
    expect(chars(g, 'p2')).toHaveLength(2);
  });
});
