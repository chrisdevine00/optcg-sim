/**
 * P-115 Boa Hancock (Yellow Character, cost 6, 7000, Counter +1000, {Kuja Pirates}/{The Seven Warlords of the Sea}).
 * "[On Play] Give up to 1 rested DON!! card to your Leader or 1 of your Characters.
 *  [Trigger] Play up to 1 yellow Character card with 5000 power or less and a [Trigger] from your hand."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  attack,
  chars,
  choose,
  chooseNone,
  donOf,
  hand,
  kind,
  offered,
  passBlock,
  playFromHand,
  pos,
  S,
  trash,
  VN,
} from './helpers-prest-ind-g2.ts';

const U = 'P-115';

/** p2 attacks p1's Leader; P-115 is the top Life card. Stops at the Trigger decision. */
function revealed(handCards: string[]) {
  const g = pos({ life: [U, VN.mohji, VN.mohji], hand: handCards }, { characters: [VN.c3] }, 'p2');
  attack(g, at(g, 'p2', 'characters', VN.c3), g.leader('p1'));
  passBlock(g);
  act(g, { type: 'endCounter' });
  return g;
}

const HAND = [S.yTrig5000, S.yTrig6000, S.yPlain5000, S.rTrig3000, S.yTrig2000];

describe('P-115 Boa Hancock', () => {
  it('[On Play]: gives a rested DON!! to my Leader', () => {
    const g = pos({ hand: [U] });
    playFromHand(g, U);
    expect(donOf(g, 'p1')).toMatchObject({ active: 4, rested: 6, given: 0 });
    choose(g, [g.leader('p1')]);
    expect(g.card(g.leader('p1')).don).toBe(1);
    expect(donOf(g, 'p1')).toMatchObject({ active: 4, rested: 5, given: 1 });
  });

  it('[On Play]: or to one of my Characters', () => {
    const g = pos({ hand: [U], characters: [VN.c3] });
    playFromHand(g, U);
    choose(g, [at(g, 'p1', 'characters', VN.c3)]);
    expect(g.card(at(g, 'p1', 'characters', VN.c3)).don).toBe(1);
    expect(g.card(g.leader('p1')).don).toBe(0);
  });

  it('[On Play] "up to 1": may give none', () => {
    const g = pos({ hand: [U] });
    playFromHand(g, U);
    chooseNone(g);
    expect(donOf(g, 'p1').given).toBe(0);
  });

  it('[Trigger] offers only yellow Characters with 5000 power or less and a [Trigger]', () => {
    const g = revealed(HAND);
    act(g, { type: 'trigger', activate: true });
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([S.yTrig5000, S.yTrig2000].sort());
  });

  it('[Trigger] plays the chosen card for free (5000 power is the boundary), Hancock goes to the trash', () => {
    const g = revealed(HAND);
    act(g, { type: 'trigger', activate: true });
    choose(g, [at(g, 'p1', 'hand', S.yTrig5000)]);
    expect(chars(g, 'p1')).toEqual([S.yTrig5000]);
    expect(hand(g)).not.toContain(S.yTrig5000);
    expect(donOf(g, 'p1').active).toBe(10);
    expect(trash(g, 'p1')).toContain(U);
  });

  it('[Trigger] "up to 1": may play nothing', () => {
    const g = revealed(HAND);
    act(g, { type: 'trigger', activate: true });
    chooseNone(g);
    expect(chars(g, 'p1')).toEqual([]);
    expect(hand(g)).toHaveLength(5);
  });

  it('[Trigger] with no eligible card in hand: nothing is played', () => {
    const g = revealed([S.yTrig6000, S.yPlain5000, S.rTrig3000]);
    act(g, { type: 'trigger', activate: true });
    expect(chars(g, 'p1')).toEqual([]);
    expect(hand(g)).toHaveLength(3);
  });

  it('declining the [Trigger] adds Hancock to my hand and plays nothing', () => {
    const g = revealed(HAND);
    act(g, { type: 'trigger', activate: false });
    expect(hand(g)).toContain(U);
    expect(chars(g, 'p1')).toEqual([]);
  });

  it('the [Trigger] does not give DON!! (that is the [On Play]): no DON!! is given when it is revealed', () => {
    const g = revealed(HAND);
    act(g, { type: 'trigger', activate: true });
    choose(g, [at(g, 'p1', 'hand', S.yTrig2000)]);
    expect(donOf(g, 'p1').given).toBe(0);
  });
});
