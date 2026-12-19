/** OP02-019 Rakuyo. */
import { describe, expect, it } from 'vitest';
import { V } from './helpers.ts';
import { mk5, withDon } from './helpers-op14g1.ts';

const ID = 'OP02-019';
const WB = 'OP02-003'; // {Whitebeard Pirates}, 6000
const FORMER = 'OP01-023'; // {Former Whitebeard Pirates}, 5000
const start = (don: number, extra: Parameters<typeof mk5>[2] = {}) =>
  mk5({ characters: [withDon(ID, don), WB, FORMER, V.c1] }, { characters: [WB] }, extra);
const pw = (g: ReturnType<typeof start>, p: 'p1' | 'p2', c: string) =>
  g.power(g.find(p, 'characters', c));

describe('OP02-019 Rakuyo', () => {
  it('[DON!! x1][Your Turn]: your "Whitebeard Pirates" Characters gain +1000 power', () => {
    const g = start(1);
    expect(pw(g, 'p1', WB)).toBe(7000);
  });

  it('it counts itself (a given DON!! adds its own +1000)', () => {
    const g = start(1);
    expect(pw(g, 'p1', ID)).toBe(4000 + 1000 + 1000);
  });

  it('a type including the name counts ({Former Whitebeard Pirates}); other types do not', () => {
    const g = start(1);
    expect(pw(g, 'p1', FORMER)).toBe(6000);
    expect(pw(g, 'p1', V.c1)).toBe(3000);
  });

  it('must not apply without a DON!! card given', () => {
    const g = start(0);
    expect(pw(g, 'p1', WB)).toBe(6000);
  });

  it("must not apply on the opponent's turn, nor to the opponent's Characters", () => {
    const g = start(1);
    expect(pw(g, 'p2', WB)).toBe(6000);
    const h = start(1, { turn: 4, activePlayer: 'p2' });
    expect(pw(h, 'p1', WB)).toBe(6000);
  });
});
