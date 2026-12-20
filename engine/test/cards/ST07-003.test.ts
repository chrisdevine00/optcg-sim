/** ST07-003 Charlotte Katakuri. */
import { describe, expect, it } from 'vitest';
import { canAttackLeader, mk, V } from './helpers-st0109g4.ts';
import { dec, option, play } from './helpers.ts';

const ID = 'ST07-003';
const start = (p1Life: string[], p2Life: string[]) => {
  const g = mk({ hand: [ID], life: p1Life }, { life: p2Life });
  const id = play(g, ID);
  return { g, id };
};
const rush = (g: ReturnType<typeof mk>, id: string) => g.card(id).keywords.includes('Rush');
const where = (g: ReturnType<typeof mk>, re: RegExp) =>
  dec(g)!.options!.find((o) => re.test(o.label))!.id;

describe('ST07-003 Charlotte Katakuri', () => {
  it('[On Play] look at a top Life card, place it on top or bottom; fewer Life than the opponent: [Rush]', () => {
    const { g, id } = start([V.c1, V.c2], [V.c4, V.c5, V.c6]);
    option(g, 'you');
    option(g, where(g, /bottom/i));
    expect(g.zone('p1', 'life').map((c) => c.card)).toEqual([V.c2, V.c1]);
    expect(rush(g, id)).toBe(true);
    expect(canAttackLeader(g, id)).toBe(true);
  });

  it("the opponent's Life card may be looked at and moved", () => {
    const { g, id } = start([V.c1], [V.c4, V.c5]);
    option(g, 'opponent');
    option(g, where(g, /bottom/i));
    expect(g.zone('p2', 'life').map((c) => c.card)).toEqual([V.c5, V.c4]);
    expect(rush(g, id)).toBe(true);
  });

  it('with the same number of Life cards there is no [Rush]', () => {
    const { g, id } = start([V.c1, V.c2], [V.c4, V.c5]);
    option(g, 'you');
    option(g, where(g, /top/i));
    expect(rush(g, id)).toBe(false);
    expect(canAttackLeader(g, id)).toBe(false);
  });

  it('with more Life cards than the opponent there is no [Rush]', () => {
    const { g, id } = start([V.c1, V.c2, V.c3], [V.c4]);
    option(g, 'none');
    expect(rush(g, id)).toBe(false);
  });

  it('"up to 1": choosing not to look still lets the Life comparison give [Rush]', () => {
    const { g, id } = start([V.c1], [V.c4, V.c5]);
    option(g, 'none');
    expect(rush(g, id)).toBe(true);
    expect(g.zone('p1', 'life').map((c) => c.card)).toEqual([V.c1]);
  });
});
