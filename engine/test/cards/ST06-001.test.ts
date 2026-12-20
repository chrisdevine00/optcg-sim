/** ST06-001 Sakazuki (Leader). */
import { describe, expect, it } from 'vitest';
import { activate, canPick, mk, offeredAb, SAKAZUKI, toZero, V } from './helpers-st0109g4.ts';
import { don, expectDecision, hand, pick, trash } from './helpers.ts';

const start = (p1 = {}, p2 = {}) =>
  mk(
    { leader: SAKAZUKI, hand: [V.c1, V.c2], costArea: { active: 3, rested: 0 }, ...p1 },
    { characters: [V.c1, V.c2], ...p2 },
  );
const oppChars = (g: ReturnType<typeof start>) => g.zone('p2', 'characters').map((c) => c.card);

describe('ST06-001 Sakazuki', () => {
  it('[Activate: Main]: rest 3 DON!! and trash 1 card: K.O. a cost 0 Character', () => {
    const g = start();
    toZero(g, 'p2', V.c1);
    activate(g, g.leader('p1'), 'activate');
    pick(g, [g.find('p1', 'hand', V.c2)]);
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(false);
    expect(canPick(g, g.leader('p2'))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(oppChars(g)).toEqual([V.c2]);
    expect(trash(g, 'p1')).toEqual([V.c2]);
    expect(don(g, 'p1').active).toBe(0);
  });

  it('not offered with fewer than 3 active DON!! or an empty hand (costs are paid in full)', () => {
    const a = start({ costArea: { active: 2, rested: 0 } });
    toZero(a, 'p2', V.c1);
    expect(offeredAb(a, a.leader('p1'), 'activate')).toBe(false);
    const b = start({ hand: [] });
    toZero(b, 'p2', V.c1);
    expect(offeredAb(b, b.leader('p1'), 'activate')).toBe(false);
  });

  it('[Once Per Turn]: a second activation is not offered', () => {
    const g = start({ costArea: { active: 6, rested: 0 } });
    toZero(g, 'p2', V.c1);
    activate(g, g.leader('p1'), 'activate');
    pick(g, [g.find('p1', 'hand', V.c1)]);
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(offeredAb(g, g.leader('p1'), 'activate')).toBe(false);
  });

  it('"up to 1": with no cost 0 Character the costs are paid and nothing is K.O.\'d', () => {
    const g = start();
    activate(g, g.leader('p1'), 'activate');
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expectDecision(g, 'main', 'p1'); // nobody to pick: the costs stay paid
    expect(oppChars(g)).toEqual([V.c1, V.c2]);
    expect(hand(g, 'p1')).toEqual([V.c2]);
    expectDecision(g, 'main', 'p1');
  });

  it('does not K.O. a Character with a cost of 1 or more', () => {
    const g = start();
    activate(g, g.leader('p1'), 'activate');
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expectDecision(g, 'main', 'p1');
    expect(oppChars(g)).toEqual([V.c1, V.c2]);
  });
});
