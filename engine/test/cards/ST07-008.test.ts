/** ST07-008 Charlotte Pudding. */
import { describe, expect, it } from 'vitest';
import { mk, V } from './helpers-st0109g4.ts';
import { dec, expectDecision, option, play } from './helpers.ts';

const ID = 'ST07-008';
const start = () => {
  const g = mk({ hand: [ID], life: [V.c1, V.c2, V.c3] }, { life: [V.c4, V.c5] });
  play(g, ID);
  expectDecision(g, 'choose', 'p1');
  return g;
};
const life = (g: ReturnType<typeof start>, p: 'p1' | 'p2') => g.zone(p, 'life').map((c) => c.card);
const where = (g: ReturnType<typeof start>, re: RegExp) =>
  dec(g)!.options!.find((o) => re.test(o.label))!.id;

describe('ST07-008 Charlotte Pudding', () => {
  it('[On Play] offers your Life, your opponent\'s Life, or neither ("up to 1")', () => {
    const g = start();
    expect(
      dec(g)!
        .options!.map((o) => o.id)
        .sort(),
    ).toEqual(['none', 'opponent', 'you']);
  });

  it('your own top Life card may be placed at the bottom', () => {
    const g = start();
    option(g, 'you');
    option(g, where(g, /bottom/i));
    expect(life(g, 'p1')).toEqual([V.c2, V.c3, V.c1]);
    expect(life(g, 'p2')).toEqual([V.c4, V.c5]);
  });

  it("the opponent's top Life card may be placed at the bottom, or left on top", () => {
    const g = start();
    option(g, 'opponent');
    option(g, where(g, /bottom/i));
    expect(life(g, 'p2')).toEqual([V.c5, V.c4]);
    expect(life(g, 'p1')).toEqual([V.c1, V.c2, V.c3]);
    const h = start();
    option(h, 'opponent');
    option(h, where(h, /top/i));
    expect(life(h, 'p2')).toEqual([V.c4, V.c5]);
  });

  it('choosing not to look changes nothing', () => {
    const g = start();
    option(g, 'none');
    expectDecision(g, 'main', 'p1');
    expect(life(g, 'p1')).toEqual([V.c1, V.c2, V.c3]);
    expect(life(g, 'p2')).toEqual([V.c4, V.c5]);
  });
});
