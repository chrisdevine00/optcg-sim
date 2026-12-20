/**
 * P-038 Trafalgar Law (Black Character, cost 4, 5000, Counter +1000, Slash, {Heart Pirates}/{Dressrosa}).
 * "[On Play] You may rest your 1 Leader: K.O. up to 1 of your opponent's Characters with a cost of 1 or less."
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  at,
  atMain,
  chars,
  choose,
  chooseNone,
  decline,
  isLegal,
  kind,
  offered,
  playFromHand,
  pos,
  trash,
  VN,
} from './helpers-st0109-ind-g7.ts';

const LAW = 'P-038';

function play(p2chars: string[], leaderRested = false) {
  const g = pos(
    { hand: [LAW], leader: { card: 'ST01-001', rested: leaderRested } },
    { characters: p2chars },
  );
  playFromHand(g, LAW);
  return g;
}

describe('P-038 Trafalgar Law', () => {
  it('asks whether to rest the Leader', () => {
    const g = play([VN.mohji]);
    expect(kind(g)).toBe('optional');
  });

  it('accepting rests the Leader and K.O.s the chosen cost 1 Character', () => {
    const g = play([VN.mohji]);
    accept(g);
    choose(g, [at(g, 'p2', 'characters', VN.mohji)]);
    expect(g.card(g.leader('p1')).rested).toBe(true);
    expect(chars(g, 'p2')).toEqual([]);
    expect(trash(g, 'p2')).toEqual([VN.mohji]);
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('only cost 1 or less is offered: cost 1 yes, cost 2 no', () => {
    const g = play([VN.mohji, VN.c2, VN.c3]);
    accept(g);
    expect(offered(g)).toEqual([VN.mohji]);
  });

  it('declining the cost: the Leader stays active and nothing is K.O.d', () => {
    const g = play([VN.mohji]);
    decline(g);
    expect(g.card(g.leader('p1')).rested).toBe(false);
    expect(chars(g, 'p2')).toEqual([VN.mohji]);
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('a rested Leader cannot pay the cost, so there is no K.O.', () => {
    const g = play([VN.mohji], true);
    if (kind(g) === 'optional') {
      expect(isLegal(g, { type: 'optional', accept: true })).toBe(false);
      decline(g);
    }
    expect(chars(g, 'p2')).toEqual([VN.mohji]);
  });

  it('"up to 1": after resting the Leader, may choose no target', () => {
    const g = play([VN.mohji]);
    accept(g);
    chooseNone(g);
    expect(g.card(g.leader('p1')).rested).toBe(true);
    expect(chars(g, 'p2')).toEqual([VN.mohji]);
  });

  it('K.O.s only one Character even when two qualify', () => {
    const g = play([VN.mohji, VN.mohji]);
    accept(g);
    choose(g, [at(g, 'p2', 'characters', VN.mohji, 0)]);
    expect(chars(g, 'p2')).toEqual([VN.mohji]);
  });

  it('a rested opponent Character with cost 1 can be K.O.d', () => {
    const g = pos({ hand: [LAW] }, { characters: [{ card: VN.mohji, rested: true }] });
    playFromHand(g, LAW);
    accept(g);
    choose(g, [at(g, 'p2', 'characters', VN.mohji)]);
    expect(chars(g, 'p2')).toEqual([]);
  });

  it('own Characters are never offered', () => {
    const g = pos({ hand: [LAW], characters: [VN.mohji] }, { characters: [VN.mohji] });
    playFromHand(g, LAW);
    accept(g);
    choose(g, [at(g, 'p2', 'characters', VN.mohji)]);
    expect(chars(g, 'p1').sort()).toEqual([LAW, VN.mohji].sort());
  });
});
