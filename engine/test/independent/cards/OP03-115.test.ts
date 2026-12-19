/**
 * OP03-115 Streusen (Yellow Character, cost 1, 1000, Counter +2000, <Slash>, {Big Mom Pirates}).
 * "[On Play] You may trash 1 card with a [Trigger] from your hand: K.O. up to 1 of your opponent's
 *  Characters with a cost of 1 or less."
 * Scenery: OP01-104 Speed has a [Trigger]; OP09-105 Sanji has a [Trigger]; V.c3 has none.
 * P-015 Sunny-Kun and ST05-007 Gordon: cost 1. OP01-012 Sai: cost 2.
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import {
  chars,
  chooseNone,
  drive,
  hand,
  mine,
  offeredCards,
  payWith,
  script,
  trash,
  V,
} from './helpers-op03-ind-g5.ts';
import { choose } from './kit.ts';

const ST = 'OP03-115';
const TRIG2 = 'OP09-105';

function game(p1: object = {}, p2: object = {}) {
  const g = mine(
    { hand: [ST, V.speed, V.c3], ...p1 },
    { characters: [V.sunny, V.c2, { card: V.gordon, rested: true }], ...p2 },
  );
  play(g, g.find('p1', 'hand', ST));
  return g;
}

describe('OP03-115 Streusen: [On Play] trash a [Trigger] card: K.O. a cost 1 or less Character', () => {
  it('pays with the [Trigger] card and K.O.s a cost 1 Character; the card is trashed', () => {
    const g = game();
    script(g, 'p1', ['yes']);
    payWith(g, [g.find('p1', 'hand', V.speed)]);
    choose(g, [g.find('p2', 'characters', V.sunny)]);
    expect(chars(g, 'p2').sort()).toEqual([V.c2, V.gordon].sort());
    expect(trash(g)).toEqual([V.speed]);
    expect(trash(g, 'p2')).toEqual([V.sunny]);
  });

  it('offers only opposing Characters with cost 1 or less (the cost 2 Character is not offered)', () => {
    const g = game();
    script(g, 'p1', ['yes']);
    payWith(g, [g.find('p1', 'hand', V.speed)]);
    expect(offeredCards(g)).toEqual([V.gordon, V.sunny].sort());
  });

  it('own Characters with cost 1 are not offered', () => {
    const g = game({ characters: [V.komachiyo] });
    script(g, 'p1', ['yes']);
    payWith(g, [g.find('p1', 'hand', V.speed)]);
    expect(offeredCards(g)).not.toContain(V.komachiyo);
  });

  it('a rested cost 1 Character can be K.O.’d', () => {
    const g = game();
    script(g, 'p1', ['yes']);
    payWith(g, [g.find('p1', 'hand', V.speed)]);
    choose(g, [g.find('p2', 'characters', V.gordon)]);
    expect(chars(g, 'p2')).not.toContain(V.gordon);
  });

  it('only cards with a [Trigger] can pay the cost', () => {
    const g = game({ hand: [ST, V.speed, TRIG2, V.c3] });
    script(g, 'p1', ['yes']);
    // The cost pick offers only the cards with a [Trigger].
    expect(offeredCards(g)).toEqual([V.speed, TRIG2].sort());
  });

  it('no [Trigger] card in hand: nothing is K.O.’d and the hand is unchanged', () => {
    const g = game({ hand: [ST, V.c3] });
    drive(g, 'p1');
    expect(chars(g, 'p2')).toHaveLength(3);
    expect(hand(g)).toEqual([V.c3]);
  });

  it('"You may": declining keeps the card in hand and K.O.s nothing', () => {
    const g = game();
    script(g, 'p1', ['no']);
    expect(chars(g, 'p2')).toHaveLength(3);
    expect(hand(g)).toEqual([V.speed, V.c3]);
  });

  it('"up to 1": paying and choosing no target still trashes the card but K.O.s nothing', () => {
    const g = game();
    script(g, 'p1', ['yes']);
    payWith(g, [g.find('p1', 'hand', V.speed)]);
    chooseNone(g);
    expect(chars(g, 'p2')).toHaveLength(3);
    expect(trash(g)).toEqual([V.speed]);
  });

  it('only 1 Character is K.O.’d even with two cost 1 targets', () => {
    const g = game();
    script(g, 'p1', ['yes']);
    payWith(g, [g.find('p1', 'hand', V.speed)]);
    choose(g, [g.find('p2', 'characters', V.sunny)]);
    expect(chars(g, 'p2')).toHaveLength(2);
  });
});
