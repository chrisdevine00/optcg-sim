/** OP01-068 Gecko Moria. */
import { describe, expect, it } from 'vitest';
import { attackLeader, finishBattle, mk, V } from './helpers-op01g3.ts';

const ID = 'OP01-068';
const lifeAfter = (hand: number) => {
  const g = mk({ characters: [ID], hand: Array.from({ length: hand }, () => V.c1) });
  const before = g.zone('p2', 'life').length;
  attackLeader(g, g.find('p1', 'characters', ID));
  finishBattle(g);
  return before - g.zone('p2', 'life').length;
};

describe('OP01-068 Gecko Moria', () => {
  it('[Your Turn] with 5 or more cards in hand it has [Double Attack]: 2 damage', () => {
    expect(lifeAfter(5)).toBe(2);
    expect(lifeAfter(7)).toBe(2);
  });

  it('with 4 or fewer cards in hand it deals 1 damage', () => {
    expect(lifeAfter(4)).toBe(1);
    expect(lifeAfter(0)).toBe(1);
  });

  it('reads the hand now: [Double Attack] is shown only while the condition holds', () => {
    const a = mk({ characters: [ID], hand: [V.c1, V.c1, V.c1, V.c1, V.c1] });
    expect(a.card(a.find('p1', 'characters', ID)).keywords).toContain('Double Attack');
    const b = mk({ characters: [ID], hand: [V.c1] });
    expect(b.card(b.find('p1', 'characters', ID)).keywords).not.toContain('Double Attack');
  });

  it("only on your turn: not on the opponent's turn", () => {
    const g = mk(
      { characters: [ID], hand: [V.c1, V.c1, V.c1, V.c1, V.c1] },
      {},
      { turn: 4, activePlayer: 'p2' },
    );
    expect(g.card(g.find('p1', 'characters', ID)).keywords).not.toContain('Double Attack');
  });
});
