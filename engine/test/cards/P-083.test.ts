/** P-083 Shanks. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  decline,
  expectDecision,
  game,
  hand,
  none,
  pick,
  PLAIN_BLUE,
  PLAIN_PURPLE,
  trash,
  V,
} from './helpers.ts';
import { canPick } from './helpers-w3s.ts';

const ID = 'P-083';
const EVENT = 'OP03-056';
const mk = (don = 1, handCards: string[] = [V.c2, EVENT]) =>
  game(
    {
      leader: PLAIN_PURPLE,
      characters: [{ card: ID, don }],
      hand: handCards,
      deck: [V.c1, V.c3, V.c4],
    },
    { leader: PLAIN_BLUE, characters: [V.c5] },
  );
const attack = (g: ReturnType<typeof mk>) =>
  g.act({ type: 'attack', attacker: g.find('p1', 'characters', ID), target: g.leader('p2') });

describe('P-083 Shanks', () => {
  it('[DON!! x1] [When Attacking] trash 1 Character card from hand: -1000 power to an opponent Character, then draw 1', () => {
    const g = mk();
    attack(g);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c2)]);
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(g.power(g.find('p2', 'characters', V.c5))).toBe(6000);
    expect(trash(g, 'p1')).toEqual([V.c2]);
    expect(hand(g, 'p1')).toEqual([EVENT, V.c1]);
  });

  it('"you may": declined, no cost, no power change, no draw', () => {
    const g = mk();
    attack(g);
    decline(g);
    expect(g.power(g.find('p2', 'characters', V.c5))).toBe(7000);
    expect(hand(g, 'p1')).toEqual([V.c2, EVENT]);
    expectDecision(g, 'block', 'p2');
  });

  it('only a Character card can be trashed: with only an Event in hand the cost cannot be paid', () => {
    const g = mk(1, [EVENT]);
    attack(g);
    // The engine offers the ability but says the cost cannot be paid: accepting is not legal.
    expectDecision(g, 'optional', 'p1');
    expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
    decline(g);
    expect(hand(g, 'p1')).toEqual([EVENT]);
    expect(g.power(g.find('p2', 'characters', V.c5))).toBe(7000);
  });

  it('without a DON!! card given the ability does not fire', () => {
    const g = mk(0);
    attack(g);
    expectDecision(g, 'block', 'p2');
    expect(hand(g, 'p1')).toEqual([V.c2, EVENT]);
  });

  it('"up to 1": the power target may be skipped; the draw still happens', () => {
    const g = mk();
    attack(g);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c2)]);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(true);
    none(g);
    expect(g.power(g.find('p2', 'characters', V.c5))).toBe(7000);
    expect(hand(g, 'p1')).toEqual([EVENT, V.c1]);
  });
});
