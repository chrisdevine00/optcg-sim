/** ST14-006 Nami. */
import { describe, expect, it } from 'vitest';
import { BLUE, expectDecision, hand, play, V } from './helpers.ts';
import { C8, mk, p2Attacks } from './helpers-st1214g2.ts';

const ID = 'ST14-006';
const rest = (n: number) => Array(n).fill(V.c1);

describe('ST14-006 Nami', () => {
  it('[On Play]: with 6 or less cards in hand and a Character with a cost of 8 or more, draws 1', () => {
    const g = mk({ hand: [ID, ...rest(6)], characters: [C8] });
    play(g, ID);
    expect(hand(g, 'p1')).toHaveLength(7); // 6 left in hand + 1 drawn
    expect(hand(g, 'p1').at(-1)).toBe(BLUE);
  });

  it('with 7 cards in hand (after playing Nami) nothing is drawn', () => {
    const g = mk({ hand: [ID, ...rest(7)], characters: [C8] });
    play(g, ID);
    expect(hand(g, 'p1')).toHaveLength(7);
  });

  it('without a Character with a cost of 8 or more nothing is drawn', () => {
    const g = mk({ hand: [ID, ...rest(2)], characters: [V.c7] });
    play(g, ID);
    expect(hand(g, 'p1')).toHaveLength(2);
  });

  it('[Blocker]: can block an attack on the Leader', () => {
    const g = p2Attacks({ leader: 'ST01-001', characters: [ID] });
    expectDecision(g, 'block', 'p1');
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
  });
});
