/** P-047 Monkey.D.Luffy (Leader). */
import { describe, expect, it } from 'vitest';
import { BLUE, game, hand, PLAIN_BLUE, times } from './helpers.ts';

const ID = 'P-047';

describe('P-047 Monkey.D.Luffy (Leader): [DON!! x1] [When Attacking] draw 1 if you have 3 or less cards in hand', () => {
  const start = (handSize: number, don = 1) =>
    game(
      {
        leader: { card: ID, don },
        hand: times(handSize, BLUE),
        costArea: { active: 3, rested: 0 },
      },
      { leader: PLAIN_BLUE },
    );
  const attack = (g: ReturnType<typeof start>) =>
    g.act({ type: 'attack', attacker: g.leader('p1'), target: g.leader('p2') });

  it('with 3 cards in hand draws 1', () => {
    const g = start(3);
    attack(g);
    expect(hand(g, 'p1')).toHaveLength(4);
    expect(g.zone('p1', 'deck')).toHaveLength(9);
  });

  it('boundary: with 4 cards in hand draws nothing', () => {
    const g = start(4);
    attack(g);
    expect(hand(g, 'p1')).toHaveLength(4);
    expect(g.zone('p1', 'deck')).toHaveLength(10);
  });

  it('with an empty hand draws 1', () => {
    const g = start(0);
    attack(g);
    expect(hand(g, 'p1')).toHaveLength(1);
  });

  it('without a DON!! given to the Leader nothing happens', () => {
    const g = start(2, 0);
    attack(g);
    expect(hand(g, 'p1')).toHaveLength(2);
    expect(g.zone('p1', 'deck')).toHaveLength(10);
  });

  it('draws only 1 whatever the hand size, and a second DON!! changes nothing', () => {
    const g = start(1, 2);
    attack(g);
    expect(hand(g, 'p1')).toHaveLength(2);
  });
});
