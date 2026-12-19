/** OP04-030 Trebol. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  at,
  canPick,
  dec,
  decline,
  don,
  expectDecision,
  isRested,
  mk,
  none,
  oppAttacks,
  pick,
  play,
  rested,
  trash,
  V,
} from './helpers-op04g2.ts';

const ID = 'OP04-030';

describe('OP04-030 Trebol', () => {
  const played = () =>
    mk({ hand: [ID] }, { characters: [rested(V.c5), rested(V.c6), V.c3, rested(V.c2)] });

  it('[On Play]: K.O.s a rested opposing Character with a cost of 5 or less (5 yes, 6 no, active no)', () => {
    const g = played();
    play(g, ID);
    expect(canPick(g, at(g, 'p2', 'characters', V.c5))).toBe(true);
    expect(canPick(g, at(g, 'p2', 'characters', V.c2))).toBe(true);
    expect(canPick(g, at(g, 'p2', 'characters', V.c6))).toBe(false); // cost 6
    expect(canPick(g, at(g, 'p2', 'characters', V.c3))).toBe(false); // active
    pick(g, [at(g, 'p2', 'characters', V.c5)]);
    expect(trash(g, 'p2')).toEqual([V.c5]);
    expect(g.zone('p2', 'characters')).toHaveLength(3);
  });

  it('[On Play] "up to 1": may K.O. nothing; with no rested Character nothing is asked', () => {
    const g = played();
    play(g, ID);
    none(g);
    expect(trash(g, 'p2')).toEqual([]);
    const h = mk({ hand: [ID] }, { characters: [V.c3] });
    play(h, ID);
    expect(dec(h)?.kind).toBe('main');
  });

  const attacked = (costArea = { active: 3, rested: 0 }) =>
    oppAttacks({ leader: 'ST03-001', characters: [ID], costArea }, [V.c4, V.c3, V.c5]);

  it("[On Your Opponent's Attack] (2): rests 2 DON!! and an opposing Character with a cost of 4 or less", () => {
    const g = attacked();
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(don(g, 'p1')).toMatchObject({ active: 1, rested: 2 });
    expect(canPick(g, at(g, 'p2', 'characters', V.c3))).toBe(true);
    expect(canPick(g, at(g, 'p2', 'characters', V.c5))).toBe(false); // cost 5
    pick(g, [at(g, 'p2', 'characters', V.c3)]);
    expect(isRested(g, at(g, 'p2', 'characters', V.c3))).toBe(true);
  });

  it("[On Your Opponent's Attack] may be declined, and needs 2 active DON!!", () => {
    const g = attacked();
    decline(g);
    expect(don(g, 'p1').rested).toBe(0);
    const h = attacked({ active: 1, rested: 2 });
    if (dec(h)?.kind === 'optional') {
      expect(h.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
    }
  });
});
