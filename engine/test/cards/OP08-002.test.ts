/** OP08-002 Marco (Leader). */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, option, pick, V } from './helpers.ts';
import { activate, mk, offeredAb } from './helpers-op08g1.ts';

const ID = 'OP08-002';
const AB = 'activate';
const start = (don = 1) =>
  mk(
    {
      leader: { card: ID, don },
      costArea: { active: 9, rested: 0 },
      hand: [V.c1],
      deck: [V.c2, V.c3, V.c4],
    },
    { characters: [V.c5, V.c6] },
  );

describe('OP08-002 Marco', () => {
  it('[DON!! x1] [Activate: Main]: draws 1, places 1 hand card at the top or bottom, then -2000 power', () => {
    const g = start();
    activate(g, g.leader('p1'), AB);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'hand', V.c1)]);
    option(g, 'bottom');
    expect(hand(g, 'p1')).toEqual([V.c2]);
    const deck = g.zone('p1', 'deck').map((c) => c.card);
    expect(deck).toEqual([V.c3, V.c4, V.c1]);
    const target = g.find('p2', 'characters', V.c5);
    pick(g, [target]);
    expect(g.power(target)).toBe(7000 - 2000);
  });

  it('the placed card may be the one just drawn, and top is allowed', () => {
    const g = start();
    activate(g, g.leader('p1'), AB);
    pick(g, [g.find('p1', 'hand', V.c2)]);
    option(g, 'top');
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(g.zone('p1', 'deck')[0]!.card).toBe(V.c2);
  });

  it('"up to 1": the -2000 may be left unchosen after the draw and placement', () => {
    const g = start();
    activate(g, g.leader('p1'), AB);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    option(g, 'top');
    g.act({ type: 'done' });
    expect(g.power(g.find('p2', 'characters', V.c5))).toBe(7000);
    expect(g.power(g.find('p2', 'characters', V.c6))).toBe(8000);
  });

  it('is not offered without a DON!! card given, and only once per turn', () => {
    expect(offeredAb(start(0), start(0).leader('p1'), AB)).toBe(false);
    const g = start();
    activate(g, g.leader('p1'), AB);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    option(g, 'top');
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(offeredAb(g, g.leader('p1'), AB)).toBe(false);
  });
});
