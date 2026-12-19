/**
 * OP02-117 Ice Age (Navy Event, cost 1).
 * "[Main] Give up to 1 of your opponent's Characters -5 cost during this turn."
 * "[Trigger] K.O. up to 1 of your opponent's Characters with a cost of 3 or less."
 * Scenery: vanilla Characters OP02-060 (V.c1, cost 1), OP01-023 (V.c3, cost 3), OP01-018 (V.c4,
 * cost 4), OP02-020 (V.c7, cost 7).
 */
import { describe, expect, it } from 'vitest';
import {
  C,
  canTrigger,
  choose,
  chooseNone,
  chars,
  cost,
  donOf,
  drive,
  endTurn,
  fireTrigger,
  hand,
  mine,
  offeredCards,
  play,
  playAndChoose,
  skipTrigger,
  trash,
  triggerHit,
  V,
} from './helpers-op02-ind-g5.ts';

const ICE = C.iceAge;

describe('OP02-117 Ice Age: [Main] -5 cost; [Trigger] K.O. a cost 3 or less Character', () => {
  it('[Main] a cost 7 Character becomes cost 2 and the Event costs 1 DON!!', () => {
    const g = mine({ hand: [ICE] }, { characters: [V.c7] });
    playAndChoose(g, g.find('p1', 'hand', ICE), [g.find('p2', 'characters', V.c7)]);
    expect(cost(g, g.find('p2', 'characters', V.c7))).toBe(2);
    expect(donOf(g, 'p1').rested).toBe(1);
    expect(trash(g)).toEqual([ICE]);
  });

  it('a cost 3 Character goes to cost 0 (not negative)', () => {
    const g = mine({ hand: [ICE] }, { characters: [V.c3] });
    playAndChoose(g, g.find('p1', 'hand', ICE), [g.find('p2', 'characters', V.c3)]);
    expect(cost(g, g.find('p2', 'characters', V.c3))).toBe(0);
  });

  it('"up to 1": choosing nobody leaves costs alone', () => {
    const g = mine({ hand: [ICE] }, { characters: [V.c7] });
    playAndChoose(g, g.find('p1', 'hand', ICE), []);
    expect(cost(g, g.find('p2', 'characters', V.c7))).toBe(7);
  });

  it('only 1 of 2 Characters is reduced', () => {
    const g = mine({ hand: [ICE] }, { characters: [V.c7, V.c4] });
    playAndChoose(g, g.find('p1', 'hand', ICE), [g.find('p2', 'characters', V.c7)]);
    expect(cost(g, g.find('p2', 'characters', V.c7))).toBe(2);
    expect(cost(g, g.find('p2', 'characters', V.c4))).toBe(4);
  });

  it('only opposing Characters are offered', () => {
    const g = mine({ hand: [ICE], characters: [V.c1] }, { characters: [V.c7] });
    play(g, g.find('p1', 'hand', ICE));
    expect(offeredCards(g)).toEqual([V.c7]);
  });

  it('it can be played with no opposing Character and goes to the trash', () => {
    const g = mine({ hand: [ICE] });
    playAndChoose(g, g.find('p1', 'hand', ICE), []);
    expect(trash(g)).toEqual([ICE]);
    expect(hand(g)).toEqual([]);
  });

  it('the reduction lasts only this turn', () => {
    const g = mine({ hand: [ICE] }, { characters: [V.c7] });
    playAndChoose(g, g.find('p1', 'hand', ICE), [g.find('p2', 'characters', V.c7)]);
    endTurn(g);
    expect(cost(g, g.find('p2', 'characters', V.c7))).toBe(7);
  });

  it('[Trigger] K.O.s a cost 3 Character (the boundary)', () => {
    const g = triggerHit({ life: [ICE, V.gordon, V.gordon] }, { characters: [V.c3, V.c4] });
    expect(canTrigger(g)).toBe(true);
    fireTrigger(g);
    choose(g, [g.find('p2', 'characters', V.c3)]);
    expect(chars(g, 'p2')).toEqual([V.c4]);
    expect(trash(g)).toEqual([ICE]);
  });

  it('[Trigger] cannot pick a cost 4 Character', () => {
    const g = triggerHit({ life: [ICE, V.gordon, V.gordon] }, { characters: [V.c3, V.c4] });
    fireTrigger(g);
    expect(offeredCards(g)).toEqual([V.c3]);
    chooseNone(g);
    expect(chars(g, 'p2').sort()).toEqual([V.c3, V.c4].sort());
  });

  it('[Trigger] declined: the Event goes to the hand and nothing is K.O.d', () => {
    const g = triggerHit({ life: [ICE, V.gordon, V.gordon] }, { characters: [V.c3] });
    skipTrigger(g);
    expect(hand(g)).toEqual([ICE]);
    expect(chars(g, 'p2')).toEqual([V.c3]);
  });

  it('[Trigger] with no Character of cost 3 or less nothing happens', () => {
    const g = triggerHit({ life: [ICE, V.gordon, V.gordon] }, { characters: [V.c7] });
    fireTrigger(g);
    drive(g, 'p1');
    expect(chars(g, 'p2')).toEqual([V.c7]);
  });
});
