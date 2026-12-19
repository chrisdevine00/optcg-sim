/** OP06-038 The Billion-fold World Trichiliocosm. */
import { describe, expect, it } from 'vitest';
import { expectDecision, pick, V } from './helpers.ts';
import { counterStep, useCounter } from './helpers-luffyace.ts';
import { damageGame, RED_LEADER } from './helpers-op06g2.ts';

const ID = 'OP06-038';
const R = (card: string) => ({ card, rested: true });

describe('OP06-038 The Billion-fold World Trichiliocosm', () => {
  const start = (
    rested: number,
    opts: { leaderRested?: boolean; chars?: ReturnType<typeof R>[]; leaderDon?: number } = {},
  ) =>
    counterStep(
      {
        leader: { card: RED_LEADER, rested: opts.leaderRested ?? false, don: opts.leaderDon },
        hand: [ID],
        characters: opts.chars ?? [],
        costArea: { active: 1, rested },
      },
      {},
    );

  it('[Counter] gives up to 1 Leader or Character +2000 power during this battle', () => {
    const g = start(0);
    useCounter(g, ID);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(7000);
  });

  it('Q16: with 8 or more rested cards, the DON!! rested to pay it included, the card gains +2000 more (total +4000)', () => {
    // 3 rested DON!! + rested Leader + 3 rested Characters = 7; paying rests 1 more DON!! = 8.
    const g = start(3, { leaderRested: true, chars: [R(V.c1), R(V.c2), R(V.c3)] });
    useCounter(g, ID);
    pick(g, [g.find('p1', 'characters', V.c2)]);
    expect(g.power(g.find('p1', 'characters', V.c2))).toBe(4000 + 4000);
  });

  it('Q17: 7 rested cards (3 DON!! given to the Leader do not count) give only +2000', () => {
    // Rested: 3 cost-area DON!! + rested Leader + 1 rested Character = 5, +1 paid = 6; the 3 DON!! given do not count.
    const g = start(3, { leaderRested: true, chars: [R(V.c1)], leaderDon: 3 });
    useCounter(g, ID);
    pick(g, [g.leader('p1')]);
    // (DON!! given add power on their owner's turn only.)
    expect(g.power(g.leader('p1'))).toBe(5000 + 2000);
  });

  it('7 rested cards is not enough; exactly 8 is', () => {
    const g7 = start(2, { leaderRested: true, chars: [R(V.c1), R(V.c2), R(V.c3)] });
    useCounter(g7, ID);
    pick(g7, [g7.find('p1', 'characters', V.c1)]);
    expect(g7.power(g7.find('p1', 'characters', V.c1))).toBe(3000 + 2000);
    const g8 = start(3, { leaderRested: true, chars: [R(V.c1), R(V.c2), R(V.c3)] });
    useCounter(g8, ID);
    pick(g8, [g8.find('p1', 'characters', V.c1)]);
    expect(g8.power(g8.find('p1', 'characters', V.c1))).toBe(3000 + 4000);
  });

  it('[Trigger] K.O.s up to 1 rested opponent Character with a cost of 3 or less', () => {
    const g = damageGame(ID, { leader: RED_LEADER }, { characters: [R(V.c3), R(V.c4), V.c1] });
    g.act({ type: 'trigger', activate: true });
    expect(g.legal().filter((a) => a.type === 'pick')).toHaveLength(1);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c7, V.c4, V.c1]);
  });
});
