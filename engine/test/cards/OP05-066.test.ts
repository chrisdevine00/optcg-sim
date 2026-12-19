/** OP05-066 Jinbe. */
import { describe, expect, it } from 'vitest';
import { ca, canBlockWith, game, PLAIN_BLUE, p2Attacks, V } from './helpers-op05g3.ts';

const ID = 'OP05-066';
const board = (don: number, turn: 3 | 4) =>
  game(
    { leader: 'ST01-001', characters: [ID], costArea: ca(don) },
    { leader: PLAIN_BLUE, characters: [V.c4] },
    turn === 4 ? { turn: 4, activePlayer: 'p2' } : {},
  );

describe('OP05-066 Jinbe', () => {
  it('[Blocker]: may block an attack', () => {
    const g = p2Attacks({ leader: 'ST01-001', characters: [ID] }, V.c4, [V.c4]);
    expect(canBlockWith(g, g.find('p1', 'characters', ID))).toBe(true);
  });
  it("[Opponent's Turn] with 10 DON!! on your field: +1000 power", () => {
    const g = board(10, 4);
    expect(g.power(g.find('p1', 'characters', ID))).toBe(7000);
  });
  it('boundary: 9 DON!! gives no bonus', () => {
    const g = board(9, 4);
    expect(g.power(g.find('p1', 'characters', ID))).toBe(6000);
  });
  it('on your own turn there is no bonus even with 10 DON!!', () => {
    const g = board(10, 3);
    expect(g.power(g.find('p1', 'characters', ID))).toBe(6000);
  });
});
