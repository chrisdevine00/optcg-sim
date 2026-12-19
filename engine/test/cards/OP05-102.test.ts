/** OP05-102 Gedatsu: [On Play] K.O. up to 1 opposing Character with a cost equal to or less than the number of your opponent's Life cards. */
import { describe, expect, it } from 'vitest';
import { expectDecision, none, pick, play, times, PURPLE, V } from './helpers.ts';
import { canPick, mk } from './helpers-a09g1.ts';

const ID = 'OP05-102';
const start = (life: number) =>
  mk(
    { hand: [ID], costArea: { active: 5, rested: 0 } },
    { characters: [V.c1, V.c3, V.c4], life: times(life, PURPLE) },
  );

describe('OP05-102 Gedatsu', () => {
  it("K.O.s a Character with cost up to the opponent's Life count", () => {
    const g = start(3);
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c1, V.c4]);
  });

  it('a Character costing more than their Life is not a candidate', () => {
    const g = start(3);
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false);
  });

  it('the limit follows the Life count (1 Life: cost 1 only)', () => {
    const g = start(1);
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false);
  });

  it('with no Life nothing can be chosen', () => {
    const g = start(0);
    play(g, ID);
    expectDecision(g, 'main', 'p1');
    expect(g.zone('p2', 'characters')).toHaveLength(3);
  });

  it('"up to 1": may K.O. nobody', () => {
    const g = start(4);
    play(g, ID);
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(3);
  });
});
