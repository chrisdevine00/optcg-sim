/** ST38-004 Miss.Goldenweek(Marianne). */
import { describe, expect, it } from 'vitest';
import { hand, pick, PLAIN_BLUE, play, V } from './helpers.ts';
import { char, koByBattle, mine, offered } from './helpers-st37.ts';

const ID = 'ST38-004';

describe('ST38-004 Miss.Goldenweek(Marianne)', () => {
  it("[On Play] returns up to 1 Character with a cost of 2 or less, either player's, to its owner's hand", () => {
    const g = mine(
      { leader: PLAIN_BLUE, hand: [ID], characters: [V.c1] },
      { characters: [V.c2, V.c3] },
    );
    play(g, ID);
    expect(offered(g)).toEqual([V.c1, V.c2].sort());
    pick(g, [char(g, 'p2', V.c2)]);
    expect(hand(g, 'p2')).toEqual([V.c2]);
  });
  it('[On K.O.] does the same', () => {
    const g = koByBattle({ leader: PLAIN_BLUE }, ID, { characters: [V.c2] });
    pick(g, [char(g, 'p2', V.c2)]);
    expect(hand(g, 'p2')).toEqual([V.c2]);
  });
});
