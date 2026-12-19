/** OP03-025 Krieg. */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, expectDecision, pick, play, V } from './helpers.ts';
import { canPick, gone, mk, opp } from './helpers-op03g2.ts';

const ID = 'OP03-025';
const rested = (card: string) => ({ card, rested: true });
const board = () => [rested(V.c3), rested(V.c1), rested(V.c5), V.c2];

describe('OP03-025 Krieg', () => {
  it('[On Play] trash 1 card from your hand: K.O. up to 2 rested opponent Characters with a cost of 4 or less', () => {
    const g = mk({ hand: [ID, V.c6, V.c7] }, { characters: board() });
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c6)]);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([V.c6]);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, opp(g, V.c5))).toBe(false); // cost 5
    expect(canPick(g, opp(g, V.c2))).toBe(false); // active
    pick(g, [opp(g, V.c3), opp(g, V.c1)]);
    expect(gone(g, V.c3)).toBe(true);
    expect(gone(g, V.c1)).toBe(true);
    expect(gone(g, V.c5)).toBe(false);
    expect(gone(g, V.c2)).toBe(false);
  });

  it('the cost is optional: declining trashes nothing and K.O.s nothing', () => {
    const g = mk({ hand: [ID, V.c6] }, { characters: board() });
    play(g, ID);
    decline(g);
    expect(g.zone('p1', 'trash')).toHaveLength(0);
    expect(g.zone('p2', 'characters')).toHaveLength(4);
  });

  it('with no other card in hand the cost cannot be paid', () => {
    const g = mk({ hand: [ID] }, { characters: board() });
    play(g, ID);
    expect(
      dec(g)?.kind === 'optional'
        ? g.isLegal({ type: 'optional', accept: true, player: 'p1' })
        : false,
    ).toBe(false);
  });

  it('"up to 2": may K.O. just one, or none', () => {
    const g = mk({ hand: [ID, V.c6] }, { characters: board() });
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c6)]);
    pick(g, [opp(g, V.c3)]);
    expect(gone(g, V.c3)).toBe(true);
    expect(gone(g, V.c1)).toBe(false);
  });

  it('[DON!! x1]: gains [Double Attack] with 1 DON!! given, not without', () => {
    const g = mk({ characters: [{ card: ID, don: 1 }], costArea: { active: 9, rested: 0 } });
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Double Attack');
    const h = mk({ characters: [ID] });
    expect(h.card(h.find('p1', 'characters', ID)).keywords).not.toContain('Double Attack');
  });
});
