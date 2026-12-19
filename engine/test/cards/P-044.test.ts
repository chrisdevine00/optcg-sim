/** P-044 Sabo. */
import { describe, expect, it } from 'vitest';
import { game, PLAIN_BLUE, times, V } from './helpers.ts';

const ID = 'P-044';
// On your own turn each given DON!! is +1000 on top of the printed 4000.
const start = (don: number, handSize: number, turn = 3, active: 'p1' | 'p2' = 'p1') =>
  game(
    { leader: PLAIN_BLUE, hand: times(handSize, V.c2), characters: [{ card: ID, don }] },
    { leader: PLAIN_BLUE },
    { turn, activePlayer: active },
  );
const power = (g: ReturnType<typeof start>) => g.power(g.find('p1', 'characters', ID));

describe('P-044 Sabo', () => {
  it('[DON!! x1] with 4 or less cards in hand: +2000 power', () => {
    expect(power(start(1, 4))).toBe(4000 + 1000 + 2000);
    expect(power(start(1, 0))).toBe(4000 + 1000 + 2000);
  });

  it('boundary: with 5 cards in hand there is no bonus', () => {
    expect(power(start(1, 5))).toBe(4000 + 1000);
  });

  it('without a DON!! given to it there is no bonus', () => {
    expect(power(start(0, 0))).toBe(4000);
  });

  it('more DON!! do not add more: the +2000 is once', () => {
    expect(power(start(2, 3))).toBe(4000 + 2000 + 2000);
  });

  it("applies on the opponent's turn too (the DON!! condition is not a turn condition)", () => {
    const g = start(1, 2, 4, 'p2');
    expect(power(g)).toBe(4000 + 2000);
  });
});
