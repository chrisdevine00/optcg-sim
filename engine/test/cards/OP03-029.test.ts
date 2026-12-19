/** OP03-029 Chew. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, none, pick, play, V } from './helpers.ts';
import { canPick, damageGame, gone, mk, opp } from './helpers-op03g2.ts';

const ID = 'OP03-029';
const rested = (card: string) => ({ card, rested: true });

describe('OP03-029 Chew', () => {
  it('[On Play] K.O. up to 1 rested opponent Character with a cost of 4 or less', () => {
    const g = mk({ hand: [ID] }, { characters: [rested(V.c4), rested(V.c1), rested(V.c5), V.c2] });
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, opp(g, V.c5))).toBe(false); // cost 5
    expect(canPick(g, opp(g, V.c2))).toBe(false); // active
    expect(canPick(g, opp(g, V.c4))).toBe(true);
    pick(g, [opp(g, V.c4)]);
    expect(gone(g, V.c4)).toBe(true);
    expect(g.zone('p2', 'characters')).toHaveLength(3);
  });

  it('"up to 1": may K.O. nobody', () => {
    const g = mk({ hand: [ID] }, { characters: [rested(V.c4)] });
    play(g, ID);
    none(g);
    expect(gone(g, V.c4)).toBe(false);
  });

  it('with only active opponent Characters nothing is asked', () => {
    const g = mk({ hand: [ID] }, { characters: [V.c1] });
    play(g, ID);
    expect(dec(g)?.kind).toBe('main');
    expect(gone(g, V.c1)).toBe(false);
  });

  it('[Trigger]: plays this card, then its [On Play] runs', () => {
    const g = damageGame(ID, { leader: 'ST01-001' }, { characters: [rested(V.c2)] });
    g.act({ type: 'trigger', activate: true });
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
    pick(g, [opp(g, V.c2)]);
    expect(gone(g, V.c2)).toBe(true);
  });
});
