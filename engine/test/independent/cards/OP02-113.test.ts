/**
 * OP02-113 Helmeppo (Navy Character, cost 3, 3000, Counter +1000, <Slash>).
 * "[When Attacking] Give up to 1 of your opponent's Characters -2 cost during this turn. Then, if
 *  there is a Character with a cost of 0, this Character gains +2000 power during this battle."
 * "[Trigger] Play this card."
 * Official Q&A: with 2 Characters of cost 0 the bonus is +2000, not +4000.
 * Scenery: vanilla Characters OP02-060 (V.c1, cost 1), OP01-012 (V.c2, cost 2), OP01-023 (V.c3,
 * cost 3), OP02-006 (V.c5, cost 5); OP02-121 Kuzan makes opposing Characters cost 5 less.
 */
import { describe, expect, it } from 'vitest';
import type { TestGame } from '../../fixtures/index.ts';
import {
  attackLeader,
  C,
  canTrigger,
  choose,
  chooseNone,
  chars,
  cost,
  fireTrigger,
  hand,
  kind,
  mine,
  noDefence,
  power,
  skipTrigger,
  triggerHit,
  V,
} from './helpers-op02-ind-g5.ts';

const HM = C.helmeppo;
const hm = (g: TestGame) => g.find('p1', 'characters', HM);
const game = (p2: object, p1: object = {}) => mine({ characters: [HM], ...p1 }, p2);

describe('OP02-113 Helmeppo: [When Attacking] -2 cost, then cost 0 Character: +2000; [Trigger] Play', () => {
  it('a cost 2 Character becomes cost 0 and Helmeppo attacks as 5000', () => {
    const g = game({ characters: [V.c2] });
    attackLeader(g, hm(g));
    choose(g, [g.find('p2', 'characters', V.c2)]);
    expect(cost(g, g.find('p2', 'characters', V.c2))).toBe(0);
    expect(power(g, hm(g))).toBe(5000);
  });

  it('a cost 1 Character also ends at cost 0 (+2000)', () => {
    const g = game({ characters: [V.c1] });
    attackLeader(g, hm(g));
    choose(g, [g.find('p2', 'characters', V.c1)]);
    expect(power(g, hm(g))).toBe(5000);
  });

  it('a cost 5 Character only gets to cost 3: no cost 0 Character, no bonus (3000)', () => {
    const g = game({ characters: [V.c5] });
    attackLeader(g, hm(g));
    choose(g, [g.find('p2', 'characters', V.c5)]);
    expect(cost(g, g.find('p2', 'characters', V.c5))).toBe(3);
    expect(power(g, hm(g))).toBe(3000);
  });

  it('no opposing Characters: nothing to reduce and no bonus', () => {
    const g = game({});
    attackLeader(g, hm(g));
    expect(kind(g)).toBe('block');
    expect(power(g, hm(g))).toBe(3000);
  });

  it('Q&A: two cost 0 Characters give +2000 only (5000, not 7000)', () => {
    const g = mine({ characters: [HM, C.kuzan] }, { characters: [V.c1, V.c2] });
    attackLeader(g, hm(g));
    choose(g, [g.find('p2', 'characters', V.c1)]);
    expect(power(g, hm(g))).toBe(5000);
  });

  it('the bonus is "if there is a Character with a cost of 0" afterwards: one already at 0 counts', () => {
    const g = mine({ characters: [HM, C.kuzan] }, { characters: [V.c1, V.c5] });
    attackLeader(g, hm(g));
    choose(g, [g.find('p2', 'characters', V.c5)]);
    expect(power(g, hm(g))).toBe(5000);
  });

  it('"up to 1": choosing nobody with a cost 2 Character around: no cost 0, no bonus', () => {
    const g = game({ characters: [V.c2] });
    attackLeader(g, hm(g));
    chooseNone(g);
    expect(cost(g, g.find('p2', 'characters', V.c2))).toBe(2);
    expect(power(g, hm(g))).toBe(3000);
  });

  it('the bonus lasts this battle only; the cost reduction lasts this turn', () => {
    const g = game({ characters: [V.c2] });
    attackLeader(g, hm(g));
    choose(g, [g.find('p2', 'characters', V.c2)]);
    noDefence(g);
    expect(power(g, hm(g))).toBe(3000);
    expect(cost(g, g.find('p2', 'characters', V.c2))).toBe(0);
  });

  it('it needs no DON!!: it works with none given', () => {
    const g = game({ characters: [V.c2] });
    expect(g.card(hm(g)).don).toBe(0);
    attackLeader(g, hm(g));
    expect(kind(g)).toBe('choose');
  });

  it('[Trigger] activated: Helmeppo is played', () => {
    const g = triggerHit({ life: [HM, V.gordon, V.gordon] });
    expect(canTrigger(g)).toBe(true);
    fireTrigger(g);
    expect(chars(g)).toEqual([HM]);
  });

  it('[Trigger] declined: Helmeppo goes to the hand', () => {
    const g = triggerHit({ life: [HM, V.gordon, V.gordon] });
    skipTrigger(g);
    expect(hand(g)).toEqual([HM]);
    expect(chars(g)).toEqual([]);
  });
});
