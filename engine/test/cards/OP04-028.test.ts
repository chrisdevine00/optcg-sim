/** OP04-028 Diamante. */
import { describe, expect, it } from 'vitest';
import { at, dec, don, expectDecision, mk, option, oppAttacks, V } from './helpers-op04g2.ts';

const ID = 'OP04-028';
const DELLINGER = 'OP04-029'; // [End of Your Turn] Set up to 1 of your DON!! cards as active.

describe('OP04-028 Diamante', () => {
  const start = (given: number, active: number, restedDon = 10 - given - active) =>
    mk({
      characters: [{ card: ID, rested: true, don: given }],
      costArea: { active, rested: restedDon },
    });
  const isRested = (g: ReturnType<typeof start>) => g.card(at(g, 'p1', 'characters', ID)).rested;

  it('[Blocker]: can block an attack on your Leader', () => {
    const g = oppAttacks({ leader: 'ST03-001', characters: [ID] }, [V.c4]);
    expectDecision(g, 'block', 'p1');
    expect(g.isLegal({ type: 'block', blocker: at(g, 'p1', 'characters', ID), player: 'p1' })).toBe(
      true,
    );
  });

  it('[DON!! x1] [End of Your Turn]: with 2 or more active DON!! a rested Diamante is set active (boundary 2)', () => {
    const g = start(1, 2);
    g.act({ type: 'endTurn' });
    expect(isRested(g)).toBe(false);
  });

  it('must not fire with only 1 active DON!!', () => {
    const g = start(1, 1);
    g.act({ type: 'endTurn' });
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p2' });
    expect(isRested(g)).toBe(true);
  });

  it('must not fire with no DON!! given, however many are active', () => {
    const g = start(0, 8);
    g.act({ type: 'endTurn' });
    expect(isRested(g)).toBe(true);
  });

  it("Q19: DON!! set active by another [End of Your Turn] effect count; the order is the controller's", () => {
    const mkBoth = () =>
      mk({
        characters: [{ card: ID, rested: true, don: 1 }, DELLINGER],
        costArea: { active: 1, rested: 8 },
      });
    // Dellinger first: 1 + 1 = 2 active DON!!, so Diamante is set active.
    const g = mkBoth();
    g.act({ type: 'endTurn' });
    expectDecision(g, 'order', 'p1');
    g.act({ type: 'order', first: `${at(g, 'p1', 'characters', DELLINGER)}#end-of-turn` });
    option(g, '1');
    expect(don(g, 'p1').active).toBe(2);
    expect(isRested(g)).toBe(false);
    // Diamante first: only 1 active DON!! when it resolves, so it stays rested.
    const h = mkBoth();
    h.act({ type: 'endTurn' });
    h.act({ type: 'order', first: `${at(h, 'p1', 'characters', ID)}#end-of-turn` });
    if (dec(h)?.kind === 'choose') option(h, '1');
    expect(h.card(at(h, 'p1', 'characters', ID)).rested).toBe(true);
  });
});
