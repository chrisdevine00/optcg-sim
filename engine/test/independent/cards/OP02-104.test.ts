/**
 * OP02-104 Sentomaru (Navy Character, cost 2, 3000, Counter +1000, <Slash>).
 * No effect text. "[Trigger] Play this card."
 * Scenery: OP01-012 (V.c2) and the other V.* are vanilla Characters used as fillers.
 */
import { describe, expect, it } from 'vitest';
import {
  attack,
  C,
  canTrigger,
  chars,
  donOf,
  drive,
  mine,
  play,
  fireTrigger,
  hand,
  lifeCards,
  passBlock,
  passCounter,
  skipTrigger,
  theirs,
  triggerHit,
  trash,
  useCounter,
  V,
} from './helpers-op02-ind-g5.ts';

const SEN = C.sentomaru;

describe('OP02-104 Sentomaru: [Trigger] Play this card', () => {
  it('[Trigger] activated: Sentomaru is played to the Character area', () => {
    const g = triggerHit({ life: [SEN, V.gordon, V.gordon] });
    expect(canTrigger(g)).toBe(true);
    fireTrigger(g);
    expect(chars(g)).toEqual([SEN]);
    expect(hand(g)).toEqual([]);
  });

  it('the played Sentomaru is a 3000 Character with cost 2', () => {
    const g = triggerHit({ life: [SEN, V.gordon, V.gordon] });
    fireTrigger(g);
    const s = g.find('p1', 'characters', SEN);
    expect(g.power(s)).toBe(3000);
    expect(g.card(s).cost).toBe(2);
    expect(g.card(s).rested).toBe(false);
  });

  it('[Trigger] declined: the card goes to the hand and is not played', () => {
    const g = triggerHit({ life: [SEN, V.gordon, V.gordon] });
    skipTrigger(g);
    expect(hand(g)).toEqual([SEN]);
    expect(chars(g)).toEqual([]);
  });

  it('playing it by [Trigger] costs no DON!!', () => {
    const g = triggerHit({ life: [SEN, V.gordon, V.gordon] });
    const before = donOf(g, 'p1');
    fireTrigger(g);
    expect(donOf(g, 'p1')).toEqual(before);
  });

  it('the Life card is gone from Life either way: 2 Life cards left after the hit', () => {
    const g = triggerHit({ life: [SEN, V.gordon, V.gordon] });
    fireTrigger(g);
    expect(lifeCards(g)).toEqual([V.gordon, V.gordon]);
  });

  it('with 5 Characters already, playing it lets you trash one to make room', () => {
    const g = triggerHit({
      life: [SEN, V.gordon, V.gordon],
      characters: [V.c1, V.c2, V.c3, V.c4, V.c5],
    });
    fireTrigger(g);
    drive(g, 'p1');
    expect(chars(g)).toContain(SEN);
    expect(chars(g).length).toBe(5);
    expect(trash(g).length).toBe(1);
  });

  it('played from the hand on your turn it costs 2 DON!! and has no effect', () => {
    const g = mine({ hand: [SEN] });
    play(g, g.find('p1', 'hand', SEN));
    expect(chars(g)).toEqual([SEN]);
    expect(donOf(g, 'p1').rested).toBe(2);
    expect(donOf(g, 'p1').active).toBe(8);
    expect(g.life('p1')).toBe(4);
  });

  it('Counter +1000 from the hand: a 5000 Leader attack on a 5000 Leader fails', () => {
    const g = theirs({ hand: [SEN] });
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    useCounter(g, g.find('p1', 'hand', SEN), g.leader('p1'));
    passCounter(g);
    expect(g.life('p1')).toBe(4);
    expect(trash(g)).toEqual([SEN]);
  });

  it('without the Counter the same attack takes a Life card', () => {
    const g = theirs({ hand: [SEN] });
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    passCounter(g);
    expect(g.life('p1')).toBe(3);
  });
});
