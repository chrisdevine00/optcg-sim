/**
 * OP03-119 Buzz Cut Mochi (Yellow Event, cost 2, {Big Mom Pirates}).
 * "[Main] If you have less Life cards than your opponent, K.O. up to 1 of your opponent's Characters
 *  with a cost of 4 or less."
 * "[Trigger] Play up to 1 Character card with a cost of 4 or less and a [Trigger] from your hand."
 * Official Q&A (OP03-119): "less Life cards" is the number of Life cards when the [Main] was activated.
 * Scenery: OP01-104 Speed (cost 2, [Trigger]); OP09-105 Sanji (cost 5, [Trigger]); V.c2 (cost 2, no [Trigger]).
 * Opponent: V.c4 Hajrudin (cost 4), V.c5 Kingdew (cost 5), V.c3 Marco (cost 3).
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import {
  canTrigger,
  chars,
  chooseNone,
  donOf,
  drive,
  fireTrigger,
  hand,
  mine,
  offeredCards,
  skipTrigger,
  trash,
  triggerHit,
  V,
} from './helpers-op03-ind-g5.ts';
import { choose } from './kit.ts';

const MO = 'OP03-119';
const SAN5 = 'OP09-105';
const lifeOf = (n: number) => Array(n).fill(V.gordon);

function game(mylife: number, theirlife: number) {
  const g = mine(
    { hand: [MO], life: lifeOf(mylife), characters: [V.c2] },
    { life: lifeOf(theirlife), characters: [V.c4, V.c5, V.c3] },
  );
  play(g, g.find('p1', 'hand', MO));
  return g;
}

describe('OP03-119 Buzz Cut Mochi: [Main] fewer Life: K.O. a cost 4 or less; [Trigger] play a cost 4 or less [Trigger] Character', () => {
  it('fewer Life (3 vs 4): offers the opposing cost 4 and cost 3 Characters, not cost 5', () => {
    const g = game(3, 4);
    expect(offeredCards(g)).toEqual([V.c3, V.c4].sort());
  });

  it('fewer Life: K.O. the cost 4 Character (boundary)', () => {
    const g = game(3, 4);
    choose(g, [g.find('p2', 'characters', V.c4)]);
    expect(chars(g, 'p2').sort()).toEqual([V.c5, V.c3].sort());
    expect(trash(g, 'p2')).toEqual([V.c4]);
  });

  it('equal Life (4 vs 4): nothing is K.O.’d', () => {
    const g = game(4, 4);
    drive(g, 'p1');
    expect(chars(g, 'p2')).toHaveLength(3);
  });

  it('more Life (4 vs 3): nothing is K.O.’d', () => {
    const g = game(4, 3);
    drive(g, 'p1');
    expect(chars(g, 'p2')).toHaveLength(3);
  });

  it('Q&A: the Life counts at the time of activation decide (0 vs 1 counts as fewer)', () => {
    const g = game(0, 1);
    expect(offeredCards(g)).toEqual([V.c3, V.c4].sort());
  });

  it('own Characters are not offered (the own cost 2 Character is on the field but not a target)', () => {
    const g = game(3, 4);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([V.c2]);
    expect(offeredCards(g)).not.toContain(V.c2);
  });

  it('"up to 1": may K.O. nothing', () => {
    const g = game(3, 4);
    chooseNone(g);
    expect(chars(g, 'p2')).toHaveLength(3);
  });

  it('the Event costs 2 DON!! and goes to the trash', () => {
    const g = game(3, 4);
    choose(g, [g.find('p2', 'characters', V.c4)]);
    expect(donOf(g, 'p1').rested).toBe(2);
    expect(trash(g)).toEqual([MO]);
  });

  it('[Trigger] plays a cost 4 or less Character with a [Trigger] from hand (only Speed is offered)', () => {
    const g = triggerHit({ life: [MO, V.gordon, V.gordon], hand: [V.speed, SAN5, V.c2] });
    expect(canTrigger(g)).toBe(true);
    fireTrigger(g);
    expect(offeredCards(g)).toEqual([V.speed]);
    choose(g, [g.find('p1', 'hand', V.speed)]);
    expect(chars(g)).toEqual([V.speed]);
    expect(hand(g).sort()).toEqual([SAN5, V.c2].sort());
  });

  it('[Trigger] "up to 1": may play nothing', () => {
    const g = triggerHit({ life: [MO, V.gordon, V.gordon], hand: [V.speed] });
    fireTrigger(g);
    chooseNone(g);
    expect(chars(g)).toEqual([]);
    expect(hand(g)).toEqual([V.speed]);
  });

  it('[Trigger] with no cost 4 or less [Trigger] Character in hand: nothing is played', () => {
    const g = triggerHit({ life: [MO, V.gordon, V.gordon], hand: [SAN5, V.c2] });
    fireTrigger(g);
    drive(g, 'p1');
    expect(chars(g)).toEqual([]);
  });

  it('[Trigger] declined: the Event goes to the hand', () => {
    const g = triggerHit({ life: [MO, V.gordon, V.gordon], hand: [V.speed] });
    skipTrigger(g);
    expect(hand(g)).toContain(MO);
    expect(chars(g)).toEqual([]);
  });
});
