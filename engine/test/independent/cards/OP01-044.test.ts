/**
 * OP01-044 Shachi (Green Character, cost 3, 4000, Counter +1000, Strike, {Heart Pirates}).
 * "[Blocker] [On Play] If you don't have [Penguin], play up to 1 [Penguin] from your hand."
 * Official Q&A: "Shachi & Penguin" (ST10-008) is not the same card name as [Penguin], so it cannot be played by this.
 */
import { describe, expect, it } from 'vitest';
import { attack } from '../helpers.ts';
import {
  at,
  blockers,
  chars,
  choices,
  choose,
  chooseNone,
  closeEmptyPick,
  donOf,
  hand,
  kind,
  NF,
  playFromHand,
  pos,
  SC1,
  times,
} from './helpers-op01-ind-g2.ts';

const S = 'OP01-044';
const P = 'OP01-050'; // Penguin: Green, cost 3, 2000, [Blocker], [On Play] if you don't have [Shachi], play [Shachi] from hand
const SP = 'ST10-008'; // Shachi & Penguin

function play(h: string[], chars: string[] = []) {
  const g = pos({ hand: [S, ...h], characters: chars });
  playFromHand(g, S);
  return g;
}

describe('OP01-044 Shachi', () => {
  it('[Blocker]: when the opponent attacks my Leader, Shachi is offered as a blocker', () => {
    const g = pos({ characters: [S] }, { characters: [NF.p5000] }, 'p2');
    attack(g, at(g, 'p2', 'characters', NF.p5000), g.leader('p1'));
    expect(blockers(g)).toEqual([at(g, 'p1', 'characters', S)]);
  });

  it('[Blocker]: blocking makes Shachi the target, so my Leader takes no damage (Shachi, 4000, is K.O.’d by a 5000 attacker)', () => {
    const g = pos({ characters: [S] }, { characters: [NF.p5000] }, 'p2');
    attack(g, at(g, 'p2', 'characters', NF.p5000), g.leader('p1'));
    g.act({ type: 'block', blocker: at(g, 'p1', 'characters', S) });
    for (let i = 0; i < 4 && kind(g) === 'counter'; i++) g.act({ type: 'endCounter' });
    expect(g.life('p1')).toBe(3);
    expect(chars(g, 'p1')).toEqual([]);
  });

  it('[On Play] with no [Penguin] on my field: plays [Penguin] from my hand for free', () => {
    const g = play([P]);
    choose(g, [at(g, 'p1', 'hand', P)]);
    expect(chars(g).sort()).toEqual([P, S].sort());
    expect(hand(g)).toEqual([]);
    // Only Shachi's own 3 DON!! are rested.
    expect(donOf(g, 'p1')).toMatchObject({ active: 7, rested: 3 });
  });

  it('the Penguin played this way does not play a second Shachi (I already have [Shachi])', () => {
    const g = play([P, S]);
    choose(g, [at(g, 'p1', 'hand', P)]);
    expect(chars(g).sort()).toEqual([P, S].sort());
    expect(hand(g)).toEqual([S]);
  });

  it('if I already have [Penguin] the effect does nothing: nothing is asked and the Penguin in hand stays', () => {
    const g = play([P], [P]);
    expect(kind(g)).toBe('main');
    expect(hand(g)).toEqual([P]);
    expect(chars(g).sort()).toEqual([P, S].sort());
  });

  it('"up to 1": may decline to play the [Penguin]', () => {
    const g = play([P]);
    chooseNone(g);
    expect(chars(g)).toEqual([S]);
    expect(hand(g)).toEqual([P]);
  });

  it('"up to 1": only one [Penguin] is played from a hand with two', () => {
    const g = play(times(2, P));
    choose(g, [at(g, 'p1', 'hand', P)]);
    expect(chars(g).filter((c) => c === P)).toHaveLength(1);
    expect(hand(g)).toEqual([P]);
  });

  it('only a card named [Penguin] is offered: other cards in hand are not', () => {
    const g = play([P, SC1.c1, NF.p3000]);
    expect(choices(g)).toEqual([at(g, 'p1', 'hand', P)]);
  });

  it('Q&A: [Shachi & Penguin] cannot be played with it (different card name)', () => {
    const g = play([SP]);
    expect(choices(g)).toEqual([]);
    closeEmptyPick(g);
    expect(kind(g)).toBe('main');
    expect(hand(g)).toEqual([SP]);
  });

  it('Q&A: a [Shachi & Penguin] on my field is not a [Penguin]: the effect still plays [Penguin] from hand', () => {
    const g = play([P], [SP]);
    expect(kind(g)).toBe('choose');
    choose(g, [at(g, 'p1', 'hand', P)]);
    expect(chars(g)).toContain(P);
  });

  it('[Penguin] must come from my hand: one in my deck is not played', () => {
    const g = pos({ hand: [S], deck: [P, ...times(9, 'ST05-007')] });
    playFromHand(g, S);
    closeEmptyPick(g);
    expect(kind(g)).toBe('main');
    expect(chars(g)).toEqual([S]);
  });

  it('with an empty hand otherwise, playing Shachi just puts it on the field', () => {
    const g = play([]);
    closeEmptyPick(g);
    expect(kind(g)).toBe('main');
    expect(chars(g)).toEqual([S]);
  });
});
