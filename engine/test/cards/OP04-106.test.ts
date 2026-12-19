/** OP04-106 Charlotte Bavarois. */
import { describe, expect, it } from 'vitest';
import { hand, pick, V } from './helpers.ts';
import { mk } from './helpers-a09g1.ts';
import { cardsOf, trigGame } from './helpers-a10g4.ts';

const ID = 'OP04-106';
const board = (don: number, p1life: number, p2life: number) =>
  mk(
    {
      characters: [{ card: ID, don } as never],
      costArea: { active: 10 - don, rested: 0 },
      life: Array.from({ length: p1life }, () => V.c1),
    },
    { life: Array.from({ length: p2life }, () => V.c2) },
  );
const pw = (g: ReturnType<typeof board>) => g.power(g.find('p1', 'characters', ID));

describe('OP04-106 Charlotte Bavarois', () => {
  it('[DON!! x1] (the given DON!! itself is +1000): +1000 power with less Life than the opponent', () => {
    expect(pw(board(1, 2, 3))).toBe(6000);
  });

  it('no bonus with equal or more Life', () => {
    expect(pw(board(1, 3, 3))).toBe(5000);
    expect(pw(board(1, 4, 3))).toBe(5000);
  });

  it('no bonus without a DON!! given', () => {
    expect(pw(board(0, 1, 3))).toBe(4000);
  });

  it('[Trigger]: trash 1 card from your hand: play this card', () => {
    const g = trigGame(ID, { hand: [V.c1] });
    g.act({ type: 'trigger', activate: true });
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(cardsOf(g, 'p1', 'characters')).toEqual([ID]);
    expect(hand(g, 'p1')).toEqual([]);
  });
});
