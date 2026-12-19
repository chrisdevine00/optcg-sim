/** OP05-084 Saint Charlos. */
import { describe, expect, it } from 'vitest';
import { game, mk, PLAIN_BLUE, play, V } from './helpers-op05g3.ts';

const ID = 'OP05-084';
const CD = 'OP05-089'; // Saint Mjosgard, {Celestial Dragons}
const cost = (g: ReturnType<typeof mk>, c: string) => g.card(g.find('p2', 'characters', c)).cost;

describe('OP05-084 Saint Charlos', () => {
  it('[Your Turn] with only {Celestial Dragons} Characters: all opponent Characters get -4 cost', () => {
    const g = mk({ characters: [ID] }, { characters: [V.c4, V.c6] });
    expect(cost(g, V.c4)).toBe(0);
    expect(cost(g, V.c6)).toBe(2);
  });
  it('another {Celestial Dragons} Character keeps the reduction', () => {
    const g = mk({ characters: [ID, CD] }, { characters: [V.c4] });
    expect(cost(g, V.c4)).toBe(0);
  });
  it('a Character of another type removes it', () => {
    const g = mk({ characters: [ID, V.c1] }, { characters: [V.c4] });
    expect(cost(g, V.c4)).toBe(4);
  });
  it('Q30: playing a non-{Celestial Dragons} Character removes it at once', () => {
    const g = mk({ characters: [ID], hand: [V.c1] }, { characters: [V.c4] });
    expect(cost(g, V.c4)).toBe(0);
    play(g, V.c1);
    expect(cost(g, V.c4)).toBe(4);
  });
  it("on the opponent's turn there is no reduction", () => {
    const g = game(
      { leader: 'ST01-001', characters: [ID] },
      { leader: PLAIN_BLUE, characters: [V.c4] },
      { turn: 4, activePlayer: 'p2' },
    );
    expect(cost(g, V.c4)).toBe(4);
  });
});
