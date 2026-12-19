/** OP06-085 Kumacy. */
import { describe, expect, it } from 'vitest';
import { game, PLAIN_PURPLE, times, V } from './helpers.ts';
import { dn, mk } from './helpers-op06g3.ts';

const ID = 'OP06-085';
const start = (trash: number, don = 2, p1: object = {}) =>
  mk(
    { characters: [{ card: ID, don } as never], trash: times(trash, V.c1), costArea: dn(5), ...p1 },
    {},
  );
const kumacy = (g: ReturnType<typeof start>) => g.find('p1', 'characters', ID);

describe('OP06-085 Kumacy', () => {
  it('[DON!! x2][Your Turn] gains +1000 power for every 5 cards in your trash', () => {
    const g = start(5);
    expect(g.power(kumacy(g))).toBe(4000 + 2000); // 3000 + 1000 + 2 DON!!
  });

  it('is a step function: 4 cards give nothing, 10 give +2000', () => {
    const a = start(4);
    expect(a.power(kumacy(a))).toBe(3000 + 2000);
    const b = start(10);
    expect(b.power(kumacy(b))).toBe(3000 + 2000 + 2000);
    const c = start(9);
    expect(c.power(kumacy(c))).toBe(3000 + 2000 + 1000);
  });

  it('with only 1 DON!! given there is no bonus', () => {
    const g = start(10, 1);
    expect(g.power(kumacy(g))).toBe(3000 + 1000);
  });

  it("on the opponent's turn there is no bonus", () => {
    const g = game(
      {
        leader: PLAIN_PURPLE,
        characters: [{ card: ID, don: 2 } as never],
        trash: times(10, V.c1),
        costArea: dn(5),
      },
      { leader: PLAIN_PURPLE },
      { turn: 4, activePlayer: 'p2' },
    );
    expect(g.power(kumacy(g))).toBe(3000); // given DON!! add power only on their owner's turn
  });

  it('only your own trash counts, and it is counted live', () => {
    const g = mk(
      { characters: [{ card: ID, don: 2 } as never], costArea: dn(5) },
      { trash: times(10, V.c1) },
    );
    expect(g.power(kumacy(g))).toBe(3000 + 2000);
  });
});
