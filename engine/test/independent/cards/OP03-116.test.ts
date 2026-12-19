/**
 * OP03-116 Shirahoshi (Yellow Character, cost 5, 0 power, Counter +1000, <Wisdom>, {Merfolk}).
 * "[On Play] Draw 3 cards and trash 2 cards from your hand."
 * "[Trigger] Play this card."
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import {
  chars,
  deck,
  drive,
  fireTrigger,
  hand,
  mine,
  skipTrigger,
  trash,
  triggerHit,
  V,
} from './helpers-op03-ind-g5.ts';
import { choose } from './kit.ts';

const SH = 'OP03-116';
const D = [V.c2, V.c3, V.c4]; // drawn, in this order

function game(hnd: string[] = [SH, V.komachiyo]) {
  const g = mine({ hand: hnd, deck: [...D, ...Array(12).fill(V.gordon)] });
  play(g, g.find('p1', 'hand', SH));
  return g;
}

describe('OP03-116 Shirahoshi: [On Play] draw 3, trash 2; [Trigger] play this card', () => {
  it('draws 3 then trashes 2: the hand ends with 1 (old) + 3 - 2 = 2 cards', () => {
    const g = game();
    drive(g, 'p1');
    expect(hand(g)).toHaveLength(2);
    expect(trash(g)).toHaveLength(2);
    expect(deck(g)).toHaveLength(12);
  });

  it('draws first: a just-drawn card can be chosen for the trash', () => {
    const g = game();
    choose(g, [g.find('p1', 'hand', V.c2), g.find('p1', 'hand', V.c3)]);
    drive(g, 'p1');
    expect(trash(g).sort()).toEqual([V.c2, V.c3].sort());
    expect(hand(g).sort()).toEqual([V.komachiyo, V.c4].sort());
  });

  it('an original hand card can be chosen for the trash', () => {
    const g = game();
    choose(g, [g.find('p1', 'hand', V.komachiyo), g.find('p1', 'hand', V.c4)]);
    drive(g, 'p1');
    expect(trash(g).sort()).toEqual([V.komachiyo, V.c4].sort());
  });

  it('with an otherwise empty hand: draws 3, trashes 2, keeps 1', () => {
    const g = game([SH]);
    drive(g, 'p1');
    expect(hand(g)).toHaveLength(1);
    expect(trash(g)).toHaveLength(2);
  });

  it('Shirahoshi is on the field and has 0 power', () => {
    const g = game();
    drive(g, 'p1');
    expect(chars(g)).toEqual([SH]);
    expect(g.power(g.find('p1', 'characters', SH))).toBe(0);
  });

  it('exactly 3 cards come from the deck, in order', () => {
    const g = game();
    drive(g, 'p1');
    expect(deck(g)[0]).toBe(V.gordon);
    expect([...hand(g), ...trash(g)].sort()).toEqual([V.komachiyo, ...D].sort());
  });

  it('[Trigger] activated: Shirahoshi is played with no cost and its [On Play] runs', () => {
    const g = triggerHit({ life: [SH, V.gordon, V.gordon], hand: [V.komachiyo] });
    fireTrigger(g);
    drive(g, 'p1');
    expect(chars(g)).toEqual([SH]);
    expect(trash(g)).toHaveLength(2);
    expect(hand(g)).toHaveLength(2);
  });

  it('[Trigger] declined: Shirahoshi goes to the hand and nothing is drawn', () => {
    const g = triggerHit({ life: [SH, V.gordon, V.gordon], hand: [V.komachiyo] });
    const before = deck(g).length;
    skipTrigger(g);
    expect(hand(g).sort()).toEqual([SH, V.komachiyo].sort());
    expect(deck(g)).toHaveLength(before);
    expect(chars(g)).toEqual([]);
  });
});
