/** OP06-099 Aisa. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, option, play, V } from './helpers.ts';
import { mk, names } from './helpers-op06g4.ts';

const ID = 'OP06-099';
const start = () => {
  const g = mk({ hand: [ID], life: [V.c1, V.c2, V.c3] }, { life: [V.c4, V.c5] });
  play(g, ID);
  expectDecision(g, 'choose', 'p1');
  return g;
};
const lifeOf = (g: ReturnType<typeof start>, p: 'p1' | 'p2') => names(g, p, 'life');

describe('OP06-099 Aisa', () => {
  it('[On Play] offers your Life, the opponent Life, or neither ("up to 1")', () => {
    const g = start();
    expect(
      dec(g)!
        .options!.map((o) => o.id)
        .sort(),
    ).toEqual(['none', 'opponent', 'you']);
  });
  it('looking at your own top Life card and placing it at the bottom moves it there', () => {
    const g = start();
    option(g, 'you');
    option(g, dec(g)!.options!.find((o) => /bottom/i.test(o.label))!.id);
    expect(lifeOf(g, 'p1')).toEqual([V.c2, V.c3, V.c1]);
    expect(lifeOf(g, 'p2')).toEqual([V.c4, V.c5]);
  });
  it('looking at the opponent top Life card and placing it at the top leaves the order', () => {
    const g = start();
    option(g, 'opponent');
    option(g, dec(g)!.options!.find((o) => /top/i.test(o.label))!.id);
    expect(lifeOf(g, 'p2')).toEqual([V.c4, V.c5]);
    expect(lifeOf(g, 'p1')).toEqual([V.c1, V.c2, V.c3]);
  });
  it("opponent bottom placement moves the opponent's card only", () => {
    const g = start();
    option(g, 'opponent');
    option(g, dec(g)!.options!.find((o) => /bottom/i.test(o.label))!.id);
    expect(lifeOf(g, 'p2')).toEqual([V.c5, V.c4]);
    expect(lifeOf(g, 'p1')).toEqual([V.c1, V.c2, V.c3]);
  });
  it('choosing not to look changes nothing', () => {
    const g = start();
    option(g, 'none');
    expectDecision(g, 'main');
    expect(lifeOf(g, 'p1')).toEqual([V.c1, V.c2, V.c3]);
    expect(lifeOf(g, 'p2')).toEqual([V.c4, V.c5]);
  });
});
