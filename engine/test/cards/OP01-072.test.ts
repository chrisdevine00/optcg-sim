/** OP01-072 Smiley. */
import { describe, expect, it } from 'vitest';
import { play } from './helpers.ts';
import { mk, V } from './helpers-op01g3.ts';

const ID = 'OP01-072';
const cards = (n: number) => Array.from({ length: n }, () => V.c1);

describe('OP01-072 Smiley', () => {
  it('[DON!! x1][Your Turn] gains +1000 power for every card in your hand', () => {
    const g = mk({ characters: [{ card: ID, don: 1 }], hand: cards(3) });
    expect(g.power(g.find('p1', 'characters', ID))).toBe(1000 + 1000 + 3000);
    const h = mk({ characters: [{ card: ID, don: 1 }], hand: [] });
    expect(h.power(h.find('p1', 'characters', ID))).toBe(1000 + 1000); // the DON!! itself gives +1000
  });

  it('without a DON!! card given it has its printed power', () => {
    const g = mk({ characters: [ID], hand: cards(3) });
    expect(g.power(g.find('p1', 'characters', ID))).toBe(1000);
  });

  it("not on the opponent's turn", () => {
    const g = mk(
      { characters: [{ card: ID, don: 1 }], hand: cards(3) },
      {},
      { turn: 4, activePlayer: 'p2' },
    );
    expect(g.power(g.find('p1', 'characters', ID))).toBe(1000);
  });

  it('QA-OP01 Q57: read continuously: the power follows the hand size as it changes', () => {
    const g = mk({ characters: [{ card: ID, don: 1 }], hand: cards(2) });
    const me = g.find('p1', 'characters', ID);
    expect(g.power(me)).toBe(2000 + 2000);
    play(g, V.c1);
    expect(g.power(me)).toBe(2000 + 1000);
  });
});
