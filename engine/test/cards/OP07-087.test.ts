/** OP07-087 Baskerville. */
import { describe, expect, it } from 'vitest';
import { costMod, mk, OPP, V } from './helpers-op07g3.ts';

const ID = 'OP07-087';

describe('OP07-087 Baskerville', () => {
  it('[Your Turn]: with an opponent Character that has a cost of 0, gains +3000 power', () => {
    const g = mk({ characters: [ID] }, { characters: [V.c1] });
    expect(g.power(g.find('p1', 'characters', ID))).toBe(3000);
    costMod(g, g.find('p2', 'characters', V.c1), -1);
    expect(g.power(g.find('p1', 'characters', ID))).toBe(6000);
  });

  it('a cost of 1 is not enough', () => {
    const g = mk({ characters: [ID] }, { characters: [V.c1, V.c2] });
    expect(g.power(g.find('p1', 'characters', ID))).toBe(3000);
  });

  it("only on your turn: on the opponent's turn no bonus", () => {
    const g = mk({ characters: [ID] }, { characters: [V.c1] }, OPP);
    expect(g.power(g.find('p1', 'characters', ID))).toBe(3000);
  });

  it("only the opponent's Characters count: your own cost 0 Character does not", () => {
    const g = mk({ characters: [ID, V.c1] });
    costMod(g, g.find('p1', 'characters', V.c1), -1);
    expect(g.power(g.find('p1', 'characters', ID))).toBe(3000);
  });
});
