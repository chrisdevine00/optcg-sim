/** OP08-001 Tony Tony.Chopper (Leader). */
import { describe, expect, it } from 'vitest';
import { expectDecision, giveMostEach, V } from './helpers.ts';
import { activate, ANIMAL, canPick, DRUM3, MINK, mk, offeredAb } from './helpers-op08g1.ts';

const ID = 'OP08-001';
const AB = 'activate';
const rested3 = { active: 4, rested: 3 };

describe('OP08-001 Tony Tony.Chopper', () => {
  it('[Activate: Main]: gives up to 3 {Animal} or {Drum Kingdom} Characters 1 rested DON!! each', () => {
    const g = mk({
      leader: ID,
      costArea: rested3,
      characters: [ANIMAL.c3, DRUM3, ANIMAL.c4, V.c3],
    });
    activate(g, g.leader('p1'), AB);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p1', 'characters', V.c3))).toBe(false);
    g.act({ type: 'pick', choice: g.find('p1', 'characters', ANIMAL.c3) });
    g.act({ type: 'pick', choice: g.find('p1', 'characters', DRUM3) });
    g.act({ type: 'pick', choice: g.find('p1', 'characters', ANIMAL.c4) });
    giveMostEach(g);
    for (const c of [ANIMAL.c3, DRUM3, ANIMAL.c4])
      expect(g.card(g.find('p1', 'characters', c)).don).toBe(1);
    expect(g.card(g.find('p1', 'characters', V.c3)).don).toBe(0);
  });

  it('QA-OP08 Q1: one rested DON!! each, never 2 to the same Character', () => {
    const g = mk({ leader: ID, costArea: rested3, characters: [ANIMAL.c3, V.c3] });
    activate(g, g.leader('p1'), AB);
    g.act({ type: 'pick', choice: g.find('p1', 'characters', ANIMAL.c3) });
    giveMostEach(g);
    expect(g.card(g.find('p1', 'characters', ANIMAL.c3)).don).toBe(1);
  });

  it('only {Animal} or {Drum Kingdom} Characters are candidates (not the Leader or a {Minks})', () => {
    const g = mk({ leader: ID, costArea: rested3, characters: [MINK, ANIMAL.c3] });
    activate(g, g.leader('p1'), AB);
    expect(canPick(g, g.find('p1', 'characters', ANIMAL.c3))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', MINK))).toBe(false);
  });

  it('once per turn', () => {
    const g = mk({ leader: ID, costArea: rested3, characters: [ANIMAL.c3] });
    activate(g, g.leader('p1'), AB);
    g.act({ type: 'pick', choice: g.find('p1', 'characters', ANIMAL.c3) });
    giveMostEach(g);
    expect(offeredAb(g, g.leader('p1'), AB)).toBe(false);
  });
});
