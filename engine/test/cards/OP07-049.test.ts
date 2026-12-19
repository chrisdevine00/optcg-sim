/** OP07-049 Buckin. */
import { describe, expect, it } from 'vitest';
import { expectDecision, none, pick, play } from './helpers.ts';
import { canPick, ids, mk, V, WEEVIL } from './helpers-op07g3.ts';

const ID = 'OP07-049';

describe('OP07-049 Buckin', () => {
  it('[On Play]: plays up to 1 [Edward Weevil] with a cost of 4 or less from the hand rested', () => {
    const g = mk({ hand: [ID, WEEVIL.c3, WEEVIL.c4, V.c3] });
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p1', 'hand', V.c3))).toBe(false);
    expect(canPick(g, g.find('p1', 'hand', WEEVIL.c4))).toBe(true);
    pick(g, [g.find('p1', 'hand', WEEVIL.c3)]);
    expect(ids(g, 'p1', 'characters').sort()).toEqual([ID, WEEVIL.c3].sort());
    expect(g.card(g.find('p1', 'characters', WEEVIL.c3)).rested).toBe(true);
  });

  it('a cost 4 [Edward Weevil] is allowed (boundary)', () => {
    const g = mk({ hand: [ID, WEEVIL.c4] });
    play(g, ID);
    pick(g, [g.find('p1', 'hand', WEEVIL.c4)]);
    expect(g.card(g.find('p1', 'characters', WEEVIL.c4)).rested).toBe(true);
  });

  it('"up to 1": may play nothing', () => {
    const g = mk({ hand: [ID, WEEVIL.c3] });
    play(g, ID);
    none(g);
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
    expect(ids(g, 'p1', 'hand')).toEqual([WEEVIL.c3]);
  });

  it('only by name: another Character in hand is not a candidate, and with no Weevil the effect does nothing', () => {
    const g = mk({ hand: [ID, V.c2] });
    play(g, ID);
    // The pick is asked at max 0 (no prompt depends on the hand).
    expect(expectDecision(g, 'choose', 'p1').max).toBe(0);
    none(g);
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
  });
});
