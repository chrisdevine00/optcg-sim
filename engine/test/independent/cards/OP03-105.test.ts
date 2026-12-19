/**
 * OP03-105 Charlotte Oven (Yellow Character, cost 3, 4000, Counter +1000, {Big Mom Pirates}).
 * "[DON!! x1] [When Attacking] You may trash 1 card with a [Trigger] from your hand: This Character
 *  gains +3000 power during this battle."
 * Scenery: OP01-104 Speed and OP09-105 Sanji have a [Trigger]; OP01-023 (V.c3) has none.
 * The given DON!! itself adds +1000 power on its controller's turn.
 */
import { describe, expect, it } from 'vitest';
import type { TestGame } from '../../fixtures/index.ts';
import {
  attack,
  attackLeader,
  chars,
  drive,
  hand,
  kind,
  mine,
  noDefence,
  offeredCards,
  power,
  script,
  trash,
  V,
} from './helpers-op03-ind-g5.ts';

const OVEN = 'OP03-105';
const TRIG2 = 'OP09-105';

function game(don = 1, p1: object = {}, p2: object = {}) {
  return mine({ characters: [{ card: OVEN, don }], hand: [V.speed, V.c3], ...p1 }, p2);
}
const oven = (g: TestGame) => g.find('p1', 'characters', OVEN);

describe('OP03-105 Charlotte Oven: [DON!! x1] [When Attacking] trash a [Trigger] card: +3000 power this battle', () => {
  it('paying with a [Trigger] card: +3000 (4000 + 1000 DON!! + 3000 = 8000) and the card is trashed', () => {
    const g = game();
    attackLeader(g, oven(g));
    drive(g, 'p1');
    expect(power(g, oven(g))).toBe(8000);
    expect(trash(g)).toEqual([V.speed]);
    expect(hand(g)).toEqual([V.c3]);
  });

  it('only cards with a [Trigger] can pay: the card without one is not offered', () => {
    const g = game(1, { hand: [V.speed, TRIG2, V.c3] });
    attackLeader(g, oven(g));
    script(g, 'p1', ['yes']);
    expect(offeredCards(g)).toEqual([V.speed, TRIG2].sort());
  });

  it('no [Trigger] card in hand: no bonus (5000 with the DON!!)', () => {
    const g = game(1, { hand: [V.c3, V.c2] });
    attackLeader(g, oven(g));
    drive(g, 'p1');
    expect(power(g, oven(g))).toBe(5000);
    expect(hand(g).sort()).toEqual([V.c3, V.c2].sort());
  });

  it('"You may": declining keeps the card and the power stays 5000', () => {
    const g = game();
    attackLeader(g, oven(g));
    script(g, 'p1', ['no']);
    expect(power(g, oven(g))).toBe(5000);
    expect(hand(g)).toEqual([V.speed, V.c3]);
    expect(trash(g)).toEqual([]);
  });

  it('without a DON!! the [DON!! x1] ability does not trigger: the hand stays and power is 4000', () => {
    const g = game(0);
    attackLeader(g, oven(g));
    expect(kind(g)).toBe('block');
    expect(power(g, oven(g))).toBe(4000);
    expect(hand(g)).toEqual([V.speed, V.c3]);
  });

  it('the +3000 lasts only during this battle', () => {
    const g = game();
    attackLeader(g, oven(g));
    drive(g, 'p1');
    noDefence(g);
    expect(power(g, oven(g))).toBe(5000);
  });

  it('the bonus decides a battle: 8000 K.O.s a rested 7000 Character that 5000 would not', () => {
    const target = { card: V.c5, rested: true };
    const g = game(1, {}, { characters: [target] });
    attack(g, oven(g), g.find('p2', 'characters', V.c5));
    drive(g, 'p1');
    noDefence(g);
    expect(chars(g, 'p2')).toEqual([]);
  });

  it('control: without paying, 5000 does not K.O. the rested 7000 Character', () => {
    const target = { card: V.c5, rested: true };
    const g = game(1, {}, { characters: [target] });
    attack(g, oven(g), g.find('p2', 'characters', V.c5));
    script(g, 'p1', ['no']);
    noDefence(g);
    expect(chars(g, 'p2')).toEqual([V.c5]);
  });

  it('only 1 card is trashed per attack', () => {
    const g = game(1, { hand: [V.speed, TRIG2] });
    attackLeader(g, oven(g));
    drive(g, 'p1');
    expect(trash(g)).toHaveLength(1);
    expect(hand(g)).toHaveLength(1);
  });
});
