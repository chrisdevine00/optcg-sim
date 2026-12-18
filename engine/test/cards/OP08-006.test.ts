/** OP08-006 Chessmarimo. */
import { describe, expect, it } from 'vitest';
import { V } from './helpers.ts';
import { mk } from './helpers-op08g1.ts';

const ID = 'OP08-006';
const KURO = 'OP08-004';
const CHESS = 'OP08-005';
const power = (trashCards: string[], opts: { opponentsTurn?: boolean } = {}) => {
  const g = opts.opponentsTurn
    ? mk({ characters: [ID], trash: trashCards }, {}, { turn: 4, activePlayer: 'p2' })
    : mk({ characters: [ID], trash: trashCards });
  return g.power(g.find('p1', 'characters', ID));
};

describe('OP08-006 Chessmarimo', () => {
  it('[Your Turn]: with [Kuromarimo] and [Chess] in your trash, gains +2000 power', () => {
    expect(power([KURO, CHESS])).toBe(8000);
  });

  it('QA-OP08 Q2: by card name; extra copies and other cards in the trash change nothing', () => {
    expect(power([V.c1, CHESS, KURO, KURO])).toBe(8000);
  });

  it('needs both names: one alone or neither gives no bonus', () => {
    expect(power([KURO])).toBe(6000);
    expect(power([CHESS])).toBe(6000);
    expect(power([V.c1])).toBe(6000);
  });

  it("only on your turn: no bonus during your opponent's turn", () => {
    expect(power([KURO, CHESS], { opponentsTurn: true })).toBe(6000);
  });

  it('only your own trash counts', () => {
    const g = mk({ characters: [ID] }, { trash: [KURO, CHESS] });
    expect(g.power(g.find('p1', 'characters', ID))).toBe(6000);
  });
});
