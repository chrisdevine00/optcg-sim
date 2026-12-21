/** P-078 Adio. */
import { describe, expect, it } from 'vitest';
import { game, PLAIN_BLUE, PLAIN_PURPLE, V } from './helpers.ts';

const ID = 'P-078';
const LUCCI = 'OP09-038'; // vanilla {ODYSSEY}
const mk = (chars: (string | { card: string; rested?: boolean })[]) =>
  game({ leader: PLAIN_PURPLE, characters: chars }, { leader: PLAIN_BLUE });
const rested = (card: string) => ({ card, rested: true });

describe('P-078 Adio', () => {
  it('with 2 or more rested {ODYSSEY} Characters it gains +1000 power', () => {
    const g = mk([ID, rested(LUCCI), rested(LUCCI)]);
    expect(g.power(g.find('p1', 'characters', ID))).toBe(6000);
  });

  it('with only 1 rested {ODYSSEY} Character it does not', () => {
    const g = mk([ID, rested(LUCCI)]);
    expect(g.power(g.find('p1', 'characters', ID))).toBe(5000);
  });

  it('a rested Adio counts itself', () => {
    const g = mk([rested(ID), rested(LUCCI)]);
    expect(g.power(g.find('p1', 'characters', ID))).toBe(6000);
  });

  it('active {ODYSSEY} Characters and rested Characters of other types do not count', () => {
    const g = mk([ID, LUCCI, LUCCI, rested(V.c1), rested(V.c2)]);
    expect(g.power(g.find('p1', 'characters', ID))).toBe(5000);
  });

  it("only your Characters count, not the opponent's", () => {
    const g = game(
      { leader: PLAIN_PURPLE, characters: [ID, rested(LUCCI)] },
      { leader: PLAIN_BLUE, characters: [rested(LUCCI)] },
    );
    expect(g.power(g.find('p1', 'characters', ID))).toBe(5000);
  });
});
