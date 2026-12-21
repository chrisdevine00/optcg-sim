/**
 * P-112 Nami (Blue Character, cost 5, 6000, Counter +1000, {Straw Hat Crew}).
 * "[On Play] If your Leader is [Nami], give up to 1 rested DON!! card to your Leader. Then, play up to 1
 *  Character card with a cost of 2 or less from your hand."
 * Rule used: a "Then" after a failed "If" does not resolve (CR 4-10-1, 8-3-3).
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  chars,
  choose,
  chooseNone,
  donOf,
  hand,
  kind,
  LD,
  offered,
  playFromHand,
  pos,
  S,
  VN,
} from './helpers-prest-ind-g2.ts';

const U = 'P-112';
const HAND = [U, VN.c1, VN.c2, VN.c3];

describe('P-112 Nami', () => {
  it('Leader [Nami]: gives a rested DON!! to my Leader', () => {
    const g = pos({ leader: LD.nami, hand: HAND });
    playFromHand(g, U);
    expect(donOf(g, 'p1')).toMatchObject({ active: 5, rested: 5, given: 0 });
    choose(g, [g.leader('p1')]);
    expect(g.card(g.leader('p1')).don).toBe(1);
    expect(donOf(g, 'p1')).toMatchObject({ active: 5, rested: 4, given: 1 });
  });

  it('then offers only Characters with cost 2 or less from my hand (cost 2 is the boundary, cost 3 is out)', () => {
    const g = pos({ leader: LD.nami, hand: HAND });
    playFromHand(g, U);
    choose(g, [g.leader('p1')]);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([VN.c1, VN.c2].sort());
  });

  it('plays the chosen Character for free (no DON!! is spent on it)', () => {
    const g = pos({ leader: LD.nami, hand: HAND });
    playFromHand(g, U);
    choose(g, [g.leader('p1')]);
    choose(g, [at(g, 'p1', 'hand', VN.c2)]);
    expect(chars(g, 'p1')).toEqual([U, VN.c2]);
    expect(hand(g)).toEqual([VN.c1, VN.c3]);
    expect(donOf(g, 'p1')).toMatchObject({ active: 5, rested: 4, given: 1 });
  });

  it('"up to 1": may play nothing', () => {
    const g = pos({ leader: LD.nami, hand: HAND });
    playFromHand(g, U);
    choose(g, [g.leader('p1')]);
    chooseNone(g);
    expect(chars(g, 'p1')).toEqual([U]);
  });

  it('an Event with cost 2 or less is not a Character card and is not offered', () => {
    const g = pos({ leader: LD.nami, hand: [U, 'EB04-040', S.bm2] });
    playFromHand(g, U);
    choose(g, [g.leader('p1')]);
    expect(offered(g)).toEqual([S.bm2]);
  });

  it('Leader is not [Nami]: no DON!! is given and nothing is played', () => {
    const g = pos({ leader: LD.luffy, hand: HAND });
    playFromHand(g, U);
    expect(kind(g)).toBe('main');
    expect(donOf(g, 'p1').given).toBe(0);
    expect(chars(g, 'p1')).toEqual([U]);
    expect(hand(g)).toEqual([VN.c1, VN.c2, VN.c3]);
  });

  it('a [Nami] Character on my field is not a [Nami] Leader: still nothing happens', () => {
    const g = pos({ leader: LD.luffy, hand: HAND, characters: [U] });
    // The Leader is Luffy; the other Nami on the field must not satisfy "your Leader is [Nami]".
    playFromHand(g, U);
    expect(donOf(g, 'p1').given).toBe(0);
    expect(hand(g)).toHaveLength(3);
  });

  it('another [Nami] Leader (P-117) satisfies the condition too', () => {
    const g = pos({ leader: 'P-117', hand: HAND });
    playFromHand(g, U);
    expect(kind(g)).toBe('choose');
    choose(g, [g.leader('p1')]);
    expect(g.card(g.leader('p1')).don).toBe(1);
  });

  it('the Leader is the only target of the DON!!: no Character is offered', () => {
    const g = pos({ leader: LD.nami, hand: HAND, characters: [VN.c3] });
    playFromHand(g, U);
    expect(offered(g)).toEqual([LD.nami]);
  });
});
