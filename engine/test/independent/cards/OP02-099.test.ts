/**
 * OP02-099 Sakazuki (Black Character, cost 6, 7000, no Counter, type Navy).
 *
 * Card text: "[On Play] You may trash 1 card from your hand: K.O. up to 1 of your opponent's
 * Characters with a cost of 5 or less."
 *
 * Rules: "You may" makes the trash cost optional; if it is not paid nothing else happens. "Up to 1"
 * lets the player choose none (CR 8-4-4-1) after the cost is paid. The cost limit "or less" includes
 * the boundary. Only the opponent's Characters can be chosen, never the Leader.
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import {
  accept,
  C,
  choiceCards,
  choose,
  chooseNone,
  decline,
  decisionKind,
  kind,
  mine,
  OP,
  payWith,
  sorted,
} from './helpers-op02-ind-g4.ts';

const ME = OP.sakazuki;

function start(hand: string[] = [C.c1, C.c2], p2Chars: string[] = [C.c1, C.c5, C.c6]) {
  const g = mine({ hand: [ME, ...hand] }, { characters: p2Chars });
  play(g, g.find('p1', 'hand', ME));
  return g;
}

/** Accept the optional cost and trash `card` from hand; the target question is pending. */
function pay(g: ReturnType<typeof start>, card: string = C.c1) {
  accept(g);
  payWith(g, [g.find('p1', 'hand', card)]);
}

describe('OP02-099 Sakazuki: [On Play] you may trash 1 card: K.O. up to 1 Character, cost 5 or less', () => {
  it('K.O.s the chosen Character with cost 5 (the boundary); it goes to its owner’s trash', () => {
    const g = start();
    pay(g);
    choose(g, [g.find('p2', 'characters', C.c5)]);
    expect(sorted(g, 'p2', 'characters')).toEqual([C.c1, C.c6].sort());
    expect(sorted(g, 'p2', 'trash')).toEqual([C.c5]);
  });

  it('offers only Characters with cost 5 or less (not the cost 6 one)', () => {
    const g = start();
    pay(g);
    expect(choiceCards(g)).toEqual([C.c1, C.c5].sort());
  });

  it('the trashed card is the one the player chooses, and it goes to my trash', () => {
    const g = start();
    pay(g, C.c2);
    chooseNone(g);
    expect(sorted(g, 'p1', 'trash')).toEqual([C.c2]);
    expect(sorted(g, 'p1', 'hand')).toEqual([C.c1]);
  });

  it('"up to 1": only one Character is K.O.’d even with several valid targets', () => {
    const g = start();
    pay(g);
    choose(g, [g.find('p2', 'characters', C.c1)]);
    expect(sorted(g, 'p2', 'characters')).toEqual([C.c5, C.c6].sort());
  });

  it('"up to 1": the player may K.O. nobody, but the card is already trashed', () => {
    const g = start();
    pay(g);
    chooseNone(g);
    expect(sorted(g, 'p2', 'characters')).toEqual([C.c1, C.c5, C.c6].sort());
    expect(sorted(g, 'p1', 'trash')).toEqual([C.c1]);
  });

  it('declining the cost: no card trashed, no K.O., no target question', () => {
    const g = start();
    expect(kind(g)).toBe('optional');
    decline(g);
    expect(decisionKind(g)).toBe('main');
    expect(sorted(g, 'p1', 'trash')).toEqual([]);
    expect(sorted(g, 'p1', 'hand')).toEqual([C.c1, C.c2].sort());
    expect(sorted(g, 'p2', 'characters')).toEqual([C.c1, C.c5, C.c6].sort());
  });

  it('with no other card in hand the cost cannot be paid: nobody is K.O.’d', () => {
    const g = start([]);
    if (kind(g) === 'optional' && g.legal().some((a) => a.type === 'optional' && a.accept)) {
      accept(g);
    }
    expect(sorted(g, 'p2', 'characters')).toEqual([C.c1, C.c5, C.c6].sort());
    expect(sorted(g, 'p1', 'characters')).toEqual([ME]);
  });

  it('the played card itself is not in hand and cannot be the trashed card', () => {
    const g = start([C.c1]);
    accept(g);
    expect(sorted(g, 'p1', 'hand')).toEqual([C.c1]);
    expect(sorted(g, 'p1', 'characters')).toEqual([ME]);
  });

  it('only opposing Characters are offered: not my own, not the Leader', () => {
    const g = mine({ hand: [ME, C.c1], characters: [C.c1] }, { characters: [C.c2] });
    play(g, g.find('p1', 'hand', ME));
    pay(g);
    expect(choiceCards(g)).toEqual([C.c2]);
  });
});
