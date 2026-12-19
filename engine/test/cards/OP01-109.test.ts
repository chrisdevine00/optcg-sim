/** OP01-109 Who's.Who. */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import { V } from './helpers.ts';
import { dn, mk } from './helpers-op06g3.ts';

const ID = 'OP01-109';
const board = (given: number, active: number, rested = 0, extra: Partial<PlayerSpec> = {}) =>
  mk({ characters: [{ card: ID, don: given }], costArea: dn(active, rested), ...extra }, {});
const pw = (g: ReturnType<typeof board>) => g.power(g.find('p1', 'characters', ID));

describe("OP01-109 Who's.Who", () => {
  it('[DON!! x1][Your Turn] with 8 DON!! on the field it gains +1000 (the given DON!! counts: QA-OP01 Q89)', () => {
    const g = board(1, 7);
    expect(pw(g)).toBe(5000); // 3000 + 1000 for the given DON!! + 1000 from the ability
  });

  it('with 7 DON!! on the field there is no bonus', () => {
    const g = board(1, 6);
    expect(pw(g)).toBe(4000); // only the given DON!!'s +1000
  });

  it('rested DON!! count as well', () => {
    const g = board(1, 3, 4);
    expect(pw(g)).toBe(5000);
  });

  it('without a DON!! given to it there is no bonus even with 10 DON!!', () => {
    const g = board(0, 10);
    expect(pw(g)).toBe(3000);
  });

  it("on the opponent's turn it has no bonus", () => {
    const g = mk(
      { characters: [{ card: ID, don: 1 }], costArea: dn(7) },
      { characters: [V.c1] },
      { turn: 4, activePlayer: 'p2' },
    );
    expect(pw(g)).toBe(3000); // a given DON!! only counts on its controller's turn
  });

  it('DON!! given to another card of yours counts toward the 8', () => {
    const g = mk({
      characters: [
        { card: ID, don: 1 },
        { card: V.c1, don: 1 },
      ],
      costArea: dn(6),
    });
    expect(pw(g)).toBe(5000);
  });
});
