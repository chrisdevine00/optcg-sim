/** OP05-092 Saint Rosward: [Your Turn] if the only Characters on your field are {Celestial Dragons}, all your opponent's Characters get -6 cost. */
import { describe, expect, it } from 'vitest';
import { V } from './helpers.ts';
import { game, PLAIN_BLUE, mk, OPP } from './helpers-a09g1.ts';
import { play } from './helpers.ts';

const ID = 'OP05-092';
const CD = 'OP13-085'; // Saint Jalmac, {Celestial Dragons}, cost 2

describe('OP05-092 Saint Rosward', () => {
  it('on your turn with only {Celestial Dragons} Characters, the opponent Characters get -6 cost', () => {
    const g = mk({ characters: [ID, CD] }, { characters: [V.c7, V.c1] });
    expect(g.card(g.find('p2', 'characters', V.c7)).cost).toBe(1);
    expect(g.card(g.find('p2', 'characters', V.c1)).cost).toBe(0);
  });

  it('alone it counts (it is a {Celestial Dragons} Character itself)', () => {
    const g = mk({ characters: [ID] }, { characters: [V.c7] });
    expect(g.card(g.find('p2', 'characters', V.c7)).cost).toBe(1);
  });

  it('a Character that is not {Celestial Dragons} turns it off (Q&A OP05 Q35)', () => {
    const g = mk({ characters: [ID, V.c1] }, { characters: [V.c7] });
    expect(g.card(g.find('p2', 'characters', V.c7)).cost).toBe(7);
  });

  it('playing a non-{Celestial Dragons} Character switches it off at once', () => {
    const g = mk(
      { hand: [V.c1], characters: [ID], costArea: { active: 5, rested: 0 } },
      { characters: [V.c7] },
    );
    expect(g.card(g.find('p2', 'characters', V.c7)).cost).toBe(1);
    play(g, V.c1);
    expect(g.card(g.find('p2', 'characters', V.c7)).cost).toBe(7);
  });

  it("does nothing on the opponent's turn", () => {
    const g = game(
      { leader: PLAIN_BLUE, characters: [ID] },
      { leader: PLAIN_BLUE, characters: [V.c7] },
      OPP,
    );
    expect(g.card(g.find('p2', 'characters', V.c7)).cost).toBe(7);
  });
});
