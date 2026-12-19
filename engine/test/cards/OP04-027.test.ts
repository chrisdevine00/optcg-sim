/** OP04-027 Daddy Masterson. */
import { describe, expect, it } from 'vitest';
import { at, dec, mk, V } from './helpers-op04g2.ts';

const ID = 'OP04-027';

describe('OP04-027 Daddy Masterson', () => {
  const start = (don: number, rested: boolean) =>
    mk({
      characters: [{ card: ID, rested, don }, V.c1],
      costArea: { active: 10 - don, rested: 0 },
    });
  const isRested = (g: ReturnType<typeof start>) => g.card(at(g, 'p1', 'characters', ID)).rested;

  it('[DON!! x1] [End of Your Turn]: with 1 DON!! given, a rested Masterson is set active', () => {
    const g = start(1, true);
    expect(isRested(g)).toBe(true);
    g.act({ type: 'endTurn' });
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p2' });
    expect(isRested(g)).toBe(false);
  });

  it('with more than 1 DON!! given the effect still works', () => {
    const g = start(2, true);
    g.act({ type: 'endTurn' });
    expect(isRested(g)).toBe(false);
  });

  it('must not fire with no DON!! given: a rested Masterson stays rested', () => {
    const g = start(0, true);
    g.act({ type: 'endTurn' });
    expect(isRested(g)).toBe(true);
  });

  it('only sets this Character: another rested Character stays rested', () => {
    const g = mk({
      characters: [
        { card: ID, rested: true, don: 1 },
        { card: V.c1, rested: true },
      ],
      costArea: { active: 9, rested: 0 },
    });
    g.act({ type: 'endTurn' });
    expect(g.card(at(g, 'p1', 'characters', V.c1)).rested).toBe(true);
    expect(g.card(at(g, 'p1', 'characters', ID)).rested).toBe(false);
  });

  it('an active Masterson with DON!! given simply stays active (nothing is asked)', () => {
    const g = start(1, false);
    g.act({ type: 'endTurn' });
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p2' });
    expect(isRested(g)).toBe(false);
  });
});
