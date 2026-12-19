/** P-051 Shanks. */
import { describe, expect, it } from 'vitest';
import {
  BLUE,
  dec,
  expectDecision,
  game,
  hand,
  none,
  passBlock,
  endCounter,
  PLAIN_BLUE,
  pick,
  PURPLE,
  takeDamage,
  trash,
  V,
} from './helpers.ts';

const ID = 'P-051';

describe('P-051 Shanks: [When Attacking] you may trash any number of cards from hand: +1000 power during this battle for every card trashed', () => {
  const start = (handCards: string[]) =>
    game({ leader: PLAIN_BLUE, characters: [ID], hand: handCards }, { leader: PLAIN_BLUE });
  const attack = (g: ReturnType<typeof start>) =>
    g.act({ type: 'attack', attacker: g.find('p1', 'characters', ID), target: g.leader('p2') });
  const power = (g: ReturnType<typeof start>) => g.power(g.find('p1', 'characters', ID));

  it('trashing 2 of 3 gives +2000 until the end of the battle only', () => {
    const g = start([BLUE, PURPLE, V.c1]);
    attack(g);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'hand', BLUE), g.find('p1', 'hand', PURPLE)]);
    expect(trash(g, 'p1').sort()).toEqual([BLUE, PURPLE].sort());
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expectDecision(g, 'block', 'p2');
    expect(power(g)).toBe(11000);
    passBlock(g);
    endCounter(g);
    takeDamage(g);
    expect(power(g)).toBe(9000);
  });

  it('"any number": trashing none gives +0 and keeps the hand', () => {
    const g = start([BLUE, PURPLE]);
    attack(g);
    none(g);
    expect(power(g)).toBe(9000);
    expect(hand(g, 'p1')).toHaveLength(2);
  });

  it('the whole hand may be trashed (+1000 each)', () => {
    const g = start([BLUE, PURPLE, V.c1, V.c2]);
    attack(g);
    pick(g, [
      g.find('p1', 'hand', BLUE),
      g.find('p1', 'hand', PURPLE),
      g.find('p1', 'hand', V.c1),
      g.find('p1', 'hand', V.c2),
    ]);
    expect(hand(g, 'p1')).toHaveLength(0);
    expect(power(g)).toBe(13000);
  });

  it('with an empty hand nothing is asked', () => {
    const g = start([]);
    attack(g);
    expect(dec(g)?.kind).toBe('block');
    expect(power(g)).toBe(9000);
  });

  it('only this Character gains the power, not the Leader', () => {
    const g = start([BLUE]);
    attack(g);
    pick(g, [g.find('p1', 'hand', BLUE)]);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(power(g)).toBe(10000);
  });
});
