/** OP08-007 Tony Tony.Chopper. */
import { describe, expect, it } from 'vitest';
import { expectDecision, none, pick, play, V } from './helpers.ts';
import { finishOrder } from './helpers-luffyace.ts';
import { ANIMAL, ANIMAL_SMALL as S, attackLeader, canPick, ids, mk } from './helpers-op08g1.ts';

const ID = 'OP08-007';
// Top 5: a plain Animal Kingdom Pirates 4000, an {Animal} 5000, an {Animal} 4000, a plain card, an {Animal} 3000.
const deck = [V.c2, ANIMAL.c3, S.a4, V.c3, S.a3, V.c4];

describe('OP08-007 Tony Tony.Chopper', () => {
  it('[On Play]: looks at 5, plays up to 1 {Animal} Character with 4000 power or less rested, the rest to the bottom', () => {
    const g = mk({ hand: [ID], deck });
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'deck', S.a4)]);
    finishOrder(g);
    const played = g.find('p1', 'characters', S.a4);
    expect(g.card(played).rested).toBe(true);
    const rest = g.zone('p1', 'deck').map((c) => c.card);
    expect(rest).toHaveLength(5);
    expect(rest[0]).toBe(V.c4); // the 6th card was not looked at, so it stays on top
    expect(rest).not.toContain(S.a4);
  });

  it('only an exact {Animal} Character with 4000 power or less qualifies', () => {
    const g = mk({ hand: [ID], deck });
    play(g, ID);
    expect(canPick(g, g.find('p1', 'deck', S.a4))).toBe(true);
    expect(canPick(g, g.find('p1', 'deck', S.a3))).toBe(true);
    expect(canPick(g, g.find('p1', 'deck', ANIMAL.c3))).toBe(false); // 5000
    expect(canPick(g, g.find('p1', 'deck', V.c2))).toBe(false); // 4000 but {Animal Kingdom Pirates}
  });

  it('"up to 1": may play nothing, and all 5 cards go to the bottom', () => {
    const g = mk({ hand: [ID], deck });
    play(g, ID);
    none(g);
    finishOrder(g);
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
    const rest = g.zone('p1', 'deck').map((c) => c.card);
    expect(rest).toHaveLength(6);
    expect(rest[0]).toBe(V.c4);
  });

  it('[When Attacking] on your turn does the same', () => {
    const g = mk({ characters: [ID], deck });
    attackLeader(g, g.find('p1', 'characters', ID));
    pick(g, [g.find('p1', 'deck', S.a3)]);
    finishOrder(g);
    expect(g.card(g.find('p1', 'characters', S.a3)).rested).toBe(true);
  });
});
