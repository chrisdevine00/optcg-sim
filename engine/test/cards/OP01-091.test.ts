/** OP01-091 King (Leader). */
import { describe, expect, it } from 'vitest';
import { V } from './helpers.ts';
import { mk, OPP } from './helpers-a09g1.ts';

const ID = 'OP01-091';
const start = (active: number, don = 0, extra: object = {}) =>
  mk(
    { leader: { card: ID, don }, costArea: { active, rested: 0 } },
    { characters: [V.c1, V.c4] },
    extra,
  );

describe('OP01-091 King', () => {
  it("[Your Turn]: with 10 DON!! on your field, all your opponent's Characters get -1000 power", () => {
    const g = start(10);
    expect(g.power(g.find('p2', 'characters', V.c1))).toBe(2000);
    expect(g.power(g.find('p2', 'characters', V.c4))).toBe(5000);
  });

  it('only the Characters: the opposing Leader is untouched', () => {
    const g = start(10);
    expect(g.power(g.leader('p2'))).toBe(5000);
  });

  it('with 9 DON!! on the field there is no effect', () => {
    const g = start(9);
    expect(g.power(g.find('p2', 'characters', V.c1))).toBe(3000);
  });

  it('QA-OP01 Q74: DON!! given to cards count as on your field', () => {
    const g = start(8, 2);
    expect(g.power(g.find('p2', 'characters', V.c1))).toBe(2000);
  });

  it("does not apply on the opponent's turn", () => {
    const g = start(10, 0, OPP);
    expect(g.power(g.find('p2', 'characters', V.c1))).toBe(3000);
  });
});
