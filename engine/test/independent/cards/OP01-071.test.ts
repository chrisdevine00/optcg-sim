/**
 * OP01-071 Jinbe (Blue Character, cost 4, 2000, {Fish-Man}/{Straw Hat Crew}).
 * Card text: "[On Play] Place up to 1 Character with a cost of 3 or less at the bottom of the owner's deck.
 * [Trigger] Play this card."
 * Q&A: it can place your own Character.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  atMain,
  chars,
  choose,
  chooseNone,
  deck,
  hand,
  hitRevealsTrigger,
  kind,
  offered,
  playFromHand,
  pos,
  restedDon,
  trash,
  VN,
} from './helpers-op01-ind-g3.ts';

const U = 'OP01-071';

describe('OP01-071 Jinbe: [On Play]', () => {
  it('places an opponent Character with cost 3 (the boundary) at the bottom of its owner’s deck', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c3], deck: [VN.c1, VN.c2] });
    playFromHand(g, U);
    choose(g, [at(g, 'p2', 'characters', VN.c3)]);
    expect(chars(g, 'p2')).toEqual([]);
    expect(deck(g, 'p2')).toEqual([VN.c1, VN.c2, VN.c3]);
    expect(hand(g, 'p2')).toEqual([]);
  });

  it('a Character with cost 4 is not offered', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c4, VN.c2] });
    playFromHand(g, U);
    expect(offered(g)).toEqual([VN.c2]);
  });

  it('Q&A: it can place your own Character at the bottom of your own deck', () => {
    const g = pos({ hand: [U], characters: [VN.c1], deck: [VN.c2, VN.c3] });
    playFromHand(g, U);
    choose(g, [at(g, 'p1', 'characters', VN.c1)]);
    expect(chars(g)).toEqual([U]);
    expect(deck(g)).toEqual([VN.c2, VN.c3, VN.c1]);
  });

  it('Jinbe himself (cost 4) is not a legal target', () => {
    const g = pos({ hand: [U] });
    playFromHand(g, U);
    if (kind(g) === 'choose') {
      expect(offered(g)).toEqual([]);
      chooseNone(g);
    }
    expect(chars(g)).toEqual([U]);
  });

  it('"up to 1": may place nothing', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c1] });
    playFromHand(g, U);
    chooseNone(g);
    expect(chars(g, 'p2')).toEqual([VN.c1]);
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('"up to 1": only one of two eligible Characters is placed', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c1, VN.c2] });
    playFromHand(g, U);
    choose(g, [at(g, 'p2', 'characters', VN.c1)]);
    expect(chars(g, 'p2')).toEqual([VN.c2]);
  });

  it('costs 4 DON!!', () => {
    const g = pos({ hand: [U] }, {});
    playFromHand(g, U);
    if (kind(g) === 'choose') chooseNone(g);
    expect(restedDon(g, 'p1')).toBe(4);
  });
});

describe('OP01-071 Jinbe: [Trigger] Play this card', () => {
  // p2's 5000 power Marco hits p1's 5000 Leader and reveals Jinbe as a Life card.
  const A = VN.c3;
  const trig = (p2others: string[] = []) =>
    pos({ life: [U, VN.mohji, VN.mohji] }, { characters: [A, ...p2others] }, 'p2');

  it('activating the [Trigger] plays Jinbe from the Life area for free', () => {
    const g = trig();
    hitRevealsTrigger(g, A);
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    expect(chars(g, 'p1')).toEqual([U]);
    expect(restedDon(g, 'p1')).toBe(0);
    expect(g.life('p1')).toBe(2);
  });

  it('the played Jinbe’s own [On Play] runs: it can place an opponent Character (cost 3 or less)', () => {
    const g = trig([VN.c2]);
    hitRevealsTrigger(g, A);
    act(g, { type: 'trigger', activate: true });
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p1');
    expect(offered(g)).toEqual([A, VN.c2].sort());
    choose(g, [at(g, 'p2', 'characters', VN.c2)]);
    expect(chars(g, 'p2')).toEqual([A]);
    expect(deck(g, 'p2').at(-1)).toBe(VN.c2);
  });

  it('declining the [Trigger]: Jinbe is added to the hand instead', () => {
    const g = trig();
    hitRevealsTrigger(g, A);
    act(g, { type: 'trigger', activate: false });
    expect(hand(g, 'p1')).toEqual([U]);
    expect(chars(g, 'p1')).toEqual([]);
    expect(trash(g, 'p1')).toEqual([]);
  });
});
