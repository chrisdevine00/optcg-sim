/** OP03-034 Buchi. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, none, pick, play, V } from './helpers.ts';
import { canPick, gone, mk, opp } from './helpers-op03g2.ts';

const ID = 'OP03-034';
const rested = (card: string) => ({ card, rested: true });

describe('OP03-034 Buchi', () => {
  it('[On Play] K.O. up to 1 rested opponent Character with a cost of 2 or less', () => {
    const g = mk({ hand: [ID] }, { characters: [rested(V.c2), rested(V.c1), rested(V.c3), V.c1] });
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, opp(g, V.c3))).toBe(false); // cost 3
    expect(canPick(g, opp(g, V.c1, 1))).toBe(false); // active
    expect(canPick(g, opp(g, V.c2))).toBe(true);
    pick(g, [opp(g, V.c2)]);
    expect(gone(g, V.c2)).toBe(true);
    expect(g.zone('p2', 'characters')).toHaveLength(3);
  });

  it('the cost 2 boundary: a cost 2 Character is eligible', () => {
    const g = mk({ hand: [ID] }, { characters: [rested(V.c2)] });
    play(g, ID);
    expect(canPick(g, opp(g, V.c2))).toBe(true);
  });

  it('"up to 1": may K.O. nobody', () => {
    const g = mk({ hand: [ID] }, { characters: [rested(V.c1)] });
    play(g, ID);
    none(g);
    expect(gone(g, V.c1)).toBe(false);
  });

  it('with no rested opponent Character with cost 2 or less nothing is asked', () => {
    const g = mk({ hand: [ID] }, { characters: [V.c1, rested(V.c4)] });
    play(g, ID);
    expect(dec(g)?.kind).toBe('main');
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });
});
