/** OP07-032 Fisher Tiger. */
import { describe, expect, it } from 'vitest';
import {
  at,
  canHit,
  choices,
  expectDecision,
  FISH_LEADER,
  isRested,
  mk,
  none,
  pick,
  play,
  rested,
  V,
} from './helpers-op07g2.ts';

const ID = 'OP07-032';
const start = (leader: string, p2: Record<string, unknown> = {}) => {
  const g = mk({ leader, hand: [ID] }, { characters: [V.c4, V.c6, V.c7], ...p2 });
  play(g, ID);
  return g;
};

describe('OP07-032 Fisher Tiger', () => {
  it('[On Play]: with a {Fish-Man} Leader, rests up to 1 opposing Character with a cost of 6 or less', () => {
    const g = start(FISH_LEADER);
    expectDecision(g, 'choose', 'p1');
    // Cost 4 and 6 (the boundary); not cost 7.
    expect(choices(g).sort()).toEqual(
      [at(g, 'p2', 'characters', V.c4), at(g, 'p2', 'characters', V.c6)].sort(),
    );
    pick(g, [at(g, 'p2', 'characters', V.c6)]);
    expect(isRested(g, at(g, 'p2', 'characters', V.c6))).toBe(true);
    expect(isRested(g, at(g, 'p2', 'characters', V.c4))).toBe(false);
  });

  it('a {Merfolk} Leader works too', () => {
    const g = start('OP11-022');
    expectDecision(g, 'choose', 'p1');
    pick(g, [at(g, 'p2', 'characters', V.c4)]);
    expect(isRested(g, at(g, 'p2', 'characters', V.c4))).toBe(true);
  });

  it('"up to 1": may rest nothing', () => {
    const g = start(FISH_LEADER);
    none(g);
    for (const c of [V.c4, V.c6, V.c7])
      expect(isRested(g, at(g, 'p2', 'characters', c))).toBe(false);
  });

  it('must not rest anything with another Leader', () => {
    const g = start('ST01-001');
    expectDecision(g, 'main', 'p1');
    for (const c of [V.c4, V.c6, V.c7])
      expect(isRested(g, at(g, 'p2', 'characters', c))).toBe(false);
  });

  it('can attack Characters on the turn it is played, but not the Leader', () => {
    const g = start('ST01-001', { characters: [rested(V.c3), V.c4] });
    const tiger = at(g, 'p1', 'characters', ID);
    expect(g.card(tiger).keywords).toContain('Rush: Character');
    expect(canHit(g, tiger, at(g, 'p2', 'characters', V.c3))).toBe(true);
    expect(canHit(g, tiger, g.leader('p2'))).toBe(false);
  });
});
