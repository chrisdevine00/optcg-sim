/** OP01-078 Boa Hancock. */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, times, V } from './helpers.ts';
import { attackLeader, canBlockWith, mk, p2Attacks } from './helpers-op01g4.ts';

const ID = 'OP01-078';
const attackWith = (don: number, handSize: number) => {
  const g = mk({ characters: [{ card: ID, don }], hand: times(handSize, V.c1) });
  attackLeader(g, g.find('p1', 'characters', ID));
  return g;
};
const blockWith = (don: number, handSize: number) => {
  const g = p2Attacks(
    { leader: 'ST01-001', characters: [{ card: ID, don }], hand: times(handSize, V.c1) },
    V.c4,
  );
  g.act({ type: 'block', blocker: g.find('p1', 'characters', ID) });
  return g;
};

describe('OP01-078 Boa Hancock', () => {
  it('[DON!! x1][When Attacking]: draws 1 card with 5 or fewer cards in hand (boundary 5)', () => {
    const g = attackWith(1, 5);
    expect(hand(g, 'p1')).toHaveLength(6);
  });

  it('with 6 cards in hand nothing is drawn', () => {
    const g = attackWith(1, 6);
    expect(hand(g, 'p1')).toHaveLength(6);
    expectDecision(g, 'block', 'p2');
  });

  it('without a DON!! card given there is no [When Attacking] draw', () => {
    const g = attackWith(0, 2);
    expect(hand(g, 'p1')).toHaveLength(2);
  });

  it('[DON!! x1][On Block]: draws 1 card with 5 or fewer cards in hand, not with 6, not without DON!!', () => {
    expect(hand(blockWith(1, 3), 'p1')).toHaveLength(4);
    expect(hand(blockWith(1, 5), 'p1')).toHaveLength(6);
    expect(hand(blockWith(1, 6), 'p1')).toHaveLength(6);
    expect(hand(blockWith(0, 3), 'p1')).toHaveLength(3);
  });

  it('[Blocker]: can block an attack on your Leader', () => {
    const g = p2Attacks({ leader: 'ST01-001', characters: [ID] }, V.c4);
    expect(canBlockWith(g, g.find('p1', 'characters', ID))).toBe(true);
  });
});
