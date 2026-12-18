/** OP08-088 Duval. */
import { describe, expect, it } from 'vitest';
import { none, pick, play } from './helpers.ts';
import { canPick, costOf, mk, V } from './helpers-op08g4.ts';

const ID = 'OP08-088';

describe('OP08-088 Duval', () => {
  it('[On Play]: up to 1 of your Characters gains +1 cost until the end of your opponent\'s next turn', () => {
    const g = mk({ hand: [ID], characters: [V.c3] });
    play(g, ID);
    const t = g.find('p1', 'characters', V.c3);
    pick(g, [t]);
    expect(costOf(g, t)).toBe(4);
    g.act({ type: 'endTurn' }); // the opponent's turn: still raised
    expect(costOf(g, t)).toBe(4);
    g.act({ type: 'endTurn' }); // back to my turn: ended with the opponent's turn
    expect(costOf(g, t)).toBe(3);
  });

  it('Duval may pick himself', () => {
    const g = mk({ hand: [ID] });
    play(g, ID);
    pick(g, [g.find('p1', 'characters', ID)]);
    expect(costOf(g, g.find('p1', 'characters', ID))).toBe(2);
  });

  it('"up to 1": may choose nobody', () => {
    const g = mk({ hand: [ID], characters: [V.c3] });
    play(g, ID);
    none(g);
    expect(costOf(g, g.find('p1', 'characters', V.c3))).toBe(3);
  });

  it('only your own Characters can be chosen', () => {
    const g = mk({ hand: [ID], characters: [V.c3] }, { characters: [V.c4] });
    play(g, ID);
    expect(canPick(g, g.find('p1', 'characters', V.c3))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false);
    expect(canPick(g, g.leader('p1'))).toBe(false);
  });
});
