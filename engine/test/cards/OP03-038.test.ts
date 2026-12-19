/** OP03-038 Deathly Poison Gas Bomb MH5. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, none, pick, play, V } from './helpers.ts';
import { canPick, damageGame, mk, opp } from './helpers-op03g2.ts';

const ID = 'OP03-038';
const isRested = (g: ReturnType<typeof mk>, c: string) => g.card(opp(g, c)).rested;

describe('OP03-038 Deathly Poison Gas Bomb MH5', () => {
  it('[Main] rests up to 2 opponent Characters with a cost of 2 or less', () => {
    const g = mk({ hand: [ID] }, { characters: [V.c2, V.c1, V.c3] });
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, opp(g, V.c3))).toBe(false); // cost 3
    pick(g, [opp(g, V.c2), opp(g, V.c1)]);
    expect(isRested(g, V.c2)).toBe(true);
    expect(isRested(g, V.c1)).toBe(true);
    expect(isRested(g, V.c3)).toBe(false);
  });

  it('"up to 2": may rest one or none; the Leader is not a candidate', () => {
    const g = mk({ hand: [ID] }, { characters: [V.c2, V.c1] });
    play(g, ID);
    expect(canPick(g, g.leader('p2'))).toBe(false);
    pick(g, [opp(g, V.c1)]);
    expect(isRested(g, V.c1)).toBe(true);
    expect(isRested(g, V.c2)).toBe(false);
    const h = mk({ hand: [ID] }, { characters: [V.c2] });
    play(h, ID);
    none(h);
    expect(isRested(h, V.c2)).toBe(false);
  });

  it('with no opponent Character of cost 2 or less nothing is asked', () => {
    const g = mk({ hand: [ID] }, { characters: [V.c4] });
    play(g, ID);
    expect(dec(g)?.kind).toBe('main');
    expect(isRested(g, V.c4)).toBe(false);
  });

  it('[Trigger]: rests up to 1 opponent Character with a cost of 5 or less', () => {
    const g = damageGame(ID, { leader: 'ST01-001' }, { characters: [V.c5, V.c6] });
    g.act({ type: 'trigger', activate: true });
    expect(canPick(g, opp(g, V.c6))).toBe(false); // cost 6
    pick(g, [opp(g, V.c5)]);
    expect(isRested(g, V.c5)).toBe(true);
  });
});
