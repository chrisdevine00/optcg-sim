/** P-066 Boa Hancock. */
import { describe, expect, it } from 'vitest';
import { game, PLAIN_BLUE, times, V } from './helpers.ts';

const ID = 'P-066';
const KUJA = 'OP16-112'; // {Kuja Pirates} vanilla, 8000
const start = (handSize: number, turn = 3, active: 'p1' | 'p2' = 'p1') =>
  game(
    { leader: PLAIN_BLUE, hand: times(handSize, V.c2), characters: [ID, KUJA, V.c3] },
    { leader: PLAIN_BLUE },
    { turn, activePlayer: active },
  );
const pw = (g: ReturnType<typeof start>, card: string) => g.power(g.find('p1', 'characters', card));

describe('P-066 Boa Hancock', () => {
  it('[Your Turn] with 5 or less cards in hand: all your {Kuja Pirates} Characters gain +1000, herself included', () => {
    const g = start(5);
    expect(pw(g, ID)).toBe(6000);
    expect(pw(g, KUJA)).toBe(9000);
  });

  it('a Character that is not {Kuja Pirates} gets nothing', () => {
    expect(pw(start(0), V.c3)).toBe(5000);
  });

  it('boundary: with 6 cards in hand there is no bonus', () => {
    const g = start(6);
    expect(pw(g, ID)).toBe(5000);
    expect(pw(g, KUJA)).toBe(8000);
  });

  it("only on your turn: no bonus during the opponent's turn", () => {
    const g = start(2, 4, 'p2');
    expect(pw(g, ID)).toBe(5000);
    expect(pw(g, KUJA)).toBe(8000);
  });

  it("does not boost the opponent's {Kuja Pirates} Characters", () => {
    const g = game(
      { leader: PLAIN_BLUE, characters: [ID] },
      { leader: PLAIN_BLUE, characters: [KUJA] },
    );
    expect(g.power(g.find('p2', 'characters', KUJA))).toBe(8000);
  });
});
