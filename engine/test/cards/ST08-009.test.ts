/** ST08-009 Makino. No printed Character has a cost of 0, so the 0 comes from [Higuma] (ST08-008, -2 cost). */
import { describe, expect, it } from 'vitest';
import { dec, hand, mk, pick, play, V } from './helpers-st0109g5.ts';

const ID = 'ST08-009';
const HIGUMA = 'ST08-008';
const start = (p2: object = {}) =>
  mk({ hand: [HIGUMA, ID], deck: [V.c4, V.c5] }, { characters: [V.c1, V.c2], ...p2 });
/** Play Higuma and give `target` -2 cost. */
const reduce = (g: ReturnType<typeof start>, target: string) => {
  play(g, HIGUMA);
  pick(g, [g.find('p2', 'characters', target)]);
};

describe('ST08-009 Makino', () => {
  it('[On Play]: with no Character with a cost of 0 nothing is drawn', () => {
    const g = start();
    play(g, ID);
    expect(hand(g, 'p1')).toEqual([HIGUMA]);
  });

  it('[On Play]: if there is a Character with a cost of 0, draw 1 card', () => {
    const g = start();
    reduce(g, V.c2);
    expect(g.card(g.find('p2', 'characters', V.c2)).cost).toBe(0);
    play(g, ID);
    expect(hand(g, 'p1')).toEqual([V.c4]);
  });

  it('a cost of 1 does not count', () => {
    const g = start({ characters: [V.c1, V.c3] });
    reduce(g, V.c3);
    expect(g.card(g.find('p2', 'characters', V.c3)).cost).toBe(1);
    play(g, ID);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('with two Characters with a cost of 0 only 1 card is drawn', () => {
    const g = start({ characters: [V.c1, V.c2, V.c2] });
    reduce(g, V.c2);
    g.state = g.state;
    play(g, ID);
    expect(hand(g, 'p1')).toEqual([V.c4]);
    expect(dec(g)?.kind).toBe('main');
  });
});
