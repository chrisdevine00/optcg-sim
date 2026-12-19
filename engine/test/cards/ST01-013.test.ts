/** ST01-013 Roronoa Zoro. */
import { describe, expect, it } from 'vitest';
import { game, PLAIN_BLUE, PLAIN_PURPLE } from './helpers.ts';

const ID = 'ST01-013';
const zoro = (don: number, turn: 'p1' | 'p2' = 'p1') =>
  game(
    { leader: PLAIN_PURPLE, characters: [{ card: ID, don }], costArea: { active: 7, rested: 0 } },
    { leader: PLAIN_BLUE },
    turn === 'p2' ? { turn: 4, activePlayer: 'p2' } : {},
  );

describe('ST01-013 Roronoa Zoro', () => {
  it('[DON!! x1]: with a DON!! given he gains +1000 power (on top of the DON!! +1000)', () => {
    const g = zoro(1);
    expect(g.power(g.find('p1', 'characters', ID))).toBe(7000);
  });

  it('"x1" means 1 or more: 2 DON!! give +1000 from the effect (plus 1000 each from the DON!!)', () => {
    const g = zoro(2);
    // +1000 per DON!! on your own turn, and +1000 from the effect.
    expect(g.power(g.find('p1', 'characters', ID))).toBe(8000);
  });

  it('with no DON!! given he stays at 5000', () => {
    const g = zoro(0);
    expect(g.power(g.find('p1', 'characters', ID))).toBe(5000);
  });

  it("Q10: the +1000 also applies during the opponent's turn", () => {
    const g = zoro(1, 'p2');
    expect(g.power(g.find('p1', 'characters', ID))).toBe(6000);
  });
});
