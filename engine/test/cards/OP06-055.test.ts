/** OP06-055 Monkey.D.Garp. */
import { describe, expect, it } from 'vitest';
import { endCounter, expectDecision, game, PLAIN_BLUE, takeDamage, times, V } from './helpers.ts';
import { RED_LEADER } from './helpers-op06g2.ts';

const ID = 'OP06-055';
const BLOCKER = 'OP06-032';

/** p1 attacks p2's Leader with Garp (`don` DON!! given, `n` cards in hand); p2 has a [Blocker]. */
const attack = (n: number, don: number) => {
  const g = game(
    { leader: RED_LEADER, characters: [{ card: ID, don }], hand: times(n, V.c1) },
    { leader: PLAIN_BLUE, characters: [BLOCKER] },
  );
  g.act({ type: 'attack', attacker: g.find('p1', 'characters', ID), target: g.leader('p2') });
  return g;
};
const canBlock = (g: ReturnType<typeof attack>) => {
  expectDecision(g, 'block', 'p2');
  return g.isLegal({ type: 'block', blocker: g.find('p2', 'characters', BLOCKER), player: 'p2' });
};

describe('OP06-055 Monkey.D.Garp', () => {
  it('[DON!! x2][When Attacking] with 4 or less cards in hand, your opponent cannot activate [Blocker] during this battle', () => {
    expect(canBlock(attack(4, 2))).toBe(false);
  });

  it('boundary: 5 cards in hand does not stop [Blocker]', () => {
    expect(canBlock(attack(5, 2))).toBe(true);
  });

  it('needs 2 DON!! given: with 1 the opponent can block', () => {
    expect(canBlock(attack(2, 1))).toBe(true);
  });

  it('the restriction lasts only for that battle: a later attack by another Character can be blocked', () => {
    const g = game(
      { leader: RED_LEADER, characters: [{ card: ID, don: 2 }, V.c4] },
      { leader: PLAIN_BLUE, characters: [BLOCKER] },
    );
    g.act({ type: 'attack', attacker: g.find('p1', 'characters', ID), target: g.leader('p2') });
    g.act({ type: 'block', blocker: null });
    endCounter(g);
    takeDamage(g);
    g.act({ type: 'attack', attacker: g.find('p1', 'characters', V.c4), target: g.leader('p2') });
    expect(canBlock(g as never)).toBe(true);
  });
});
