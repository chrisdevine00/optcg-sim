/**
 * EB01-020 Chambres (Event, Green, cost 1, {Heart Pirates}/{Supernovas}).
 * "[Main] If your Leader has the [Supernovas] type, return 1 of your Characters to the owner's hand,
 *  and play up to 1 Character card with a cost of 2 or less from your hand that is a different color
 *  than the returned Character.
 *  [Trigger] Activate this card's [Main] effect."
 * Q&A Q6: with no Characters you cannot use the [Main] effect (nothing to return, nothing played).
 *
 * Scenery: ST02-001 Kid (Supernovas); ST03-001 Crocodile (not Supernovas); Marco (Red, cost 3);
 * Mohji (Blue, 1); Gordon (Purple, 1); Sai (Red, 2); Sunny-Kun (Red, 1); Hajrudin (Red, 4).
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  attack,
  CH,
  chars,
  choose,
  chooseIfAsked,
  chooseNone,
  game,
  gameTheirs,
  hand,
  kind,
  LD3,
  offeredCards,
  passBlock,
  play,
  trash,
  VN,
} from './helpers-eb01-ind-g3.ts';

const ME = 'EB01-020';

function main(chars_: string[], handExtra: string[], leader: string = LD3.supernovas) {
  const g = game(leader, { hand: [ME, ...handExtra], characters: chars_ });
  // Instance ids are stable: look them up before the Event is played (a returned card leaves the field).
  const field = new Map(chars_.map((c) => [c, g.find('p1', 'characters', c)]));
  const inHand = new Map(handExtra.map((c) => [c, g.find('p1', 'hand', c)]));
  play(g, g.find('p1', 'hand', ME));
  return Object.assign(g, {
    onField: (c: string) => field.get(c)!,
    inHand: (c: string) => inHand.get(c)!,
  });
}

describe('EB01-020 Chambres', () => {
  it('[Main]: returns my Character to hand and plays a cost 2 or less different-color Character from hand', () => {
    const g = main([CH.red3], [CH.blue1]);
    chooseIfAsked(g, [g.onField(CH.red3)]);
    if (kind(g) === 'choose') choose(g, [g.inHand(CH.blue1)]);
    expect(chars(g)).toEqual([CH.blue1]);
    expect(hand(g)).toEqual([CH.red3]);
    expect(trash(g)).toEqual([ME]);
  });

  it('only a different color than the RETURNED Character is offered (a Red card is not, a Blue one is)', () => {
    const g = main([CH.red3], [CH.red2, CH.blue1, CH.purple1]);
    chooseIfAsked(g, [g.onField(CH.red3)]);
    expect(kind(g)).toBe('choose');
    expect(offeredCards(g)).toEqual([CH.blue1, CH.purple1].sort());
  });

  it('the color is compared with the returned Character, not with my Leader (Blue returned: Red and Purple ok, the returned Blue not)', () => {
    const g = main([CH.blue1], [CH.red1, CH.purple1]);
    chooseIfAsked(g, [g.onField(CH.blue1)]);
    // The returned Mohji (Blue) is in hand now and is not offered.
    expect(offeredCards(g)).toEqual([CH.purple1, CH.red1].sort());
  });

  it('cost 2 is allowed (the boundary), cost 3 and 4 are not', () => {
    const g = main([CH.blue1], [CH.red2, CH.red3, CH.red4]);
    chooseIfAsked(g, [g.onField(CH.blue1)]);
    expect(offeredCards(g)).toEqual([CH.red2]);
  });

  it('"up to 1": may play nothing; the Character is still returned', () => {
    const g = main([CH.red3], [CH.blue1]);
    chooseIfAsked(g, [g.onField(CH.red3)]);
    chooseNone(g);
    expect(chars(g)).toEqual([]);
    expect(hand(g)).toEqual([CH.blue1, CH.red3].sort());
  });

  it('no eligible Character in hand (all too expensive or the same color): the return still happens', () => {
    const g = main([CH.red3], [CH.red2, CH.red4]);
    chooseIfAsked(g, [g.onField(CH.red3)]);
    if (kind(g) === 'choose') chooseNone(g);
    expect(chars(g)).toEqual([]);
    expect(hand(g)).toEqual([CH.red2, CH.red3, CH.red4].sort());
  });

  it('with two Characters I choose which one returns; the other stays', () => {
    const g = main([CH.red3, CH.purple1], [CH.blue1]);
    expect(offeredCards(g)).toEqual([CH.purple1, CH.red3].sort());
    chooseIfAsked(g, [g.onField(CH.purple1)]);
    if (kind(g) === 'choose') choose(g, [g.inHand(CH.blue1)]);
    expect(chars(g)).toEqual([CH.blue1, CH.red3].sort());
    expect(hand(g)).toEqual([CH.purple1]);
  });

  it('Leader without {Supernovas}: nothing is returned and nothing is played', () => {
    const g = main([CH.red3], [CH.blue1], LD3.baroque);
    expect(kind(g)).not.toBe('choose');
    expect(chars(g)).toEqual([CH.red3]);
    expect(hand(g)).toEqual([CH.blue1]);
  });

  it('Q6: with no Characters I cannot return one, so no Character is played from hand', () => {
    const g = main([], [CH.blue1]);
    expect(chars(g)).toEqual([]);
    expect(hand(g)).toEqual([CH.blue1]);
  });

  it('[Trigger]: activates the [Main] effect when revealed from Life', () => {
    const g = gameTheirs(
      LD3.supernovas,
      { life: [ME, VN.mohji, VN.mohji], hand: [CH.blue1], characters: [CH.red3] },
      { characters: [CH.red4] },
    );
    const red3 = g.find('p1', 'characters', CH.red3);
    const blue1 = g.find('p1', 'hand', CH.blue1);
    attack(g, g.find('p2', 'characters', CH.red4), g.leader('p1'));
    passBlock(g);
    if (kind(g) === 'counter') act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    chooseIfAsked(g, [red3]);
    if (kind(g) === 'choose') choose(g, [blue1]);
    expect(chars(g)).toEqual([CH.blue1]);
    expect(hand(g)).toEqual([CH.red3]);
  });
});
