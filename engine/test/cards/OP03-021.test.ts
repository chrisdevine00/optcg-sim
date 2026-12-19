/** OP03-021 Kuro (Leader). */
import { describe, expect, it } from 'vitest';
import { don, expectDecision, none, pick, V } from './helpers.ts';
import { activate, EB, ids, mk, offeredAb, PLAIN_BLUE, rested } from './helpers-op03g1.ts';

const ID = 'OP03-021';
const AB = 'activate';
const pos = (p1: object = {}) =>
  mk(
    { leader: { card: ID, rested: true }, characters: [EB.c1, EB.c1], ...p1 },
    { leader: PLAIN_BLUE, characters: [V.c3, V.c5, V.c6] },
  );

describe('OP03-021 Kuro', () => {
  it('[Activate: Main]: rest 3 DON!! and 2 {East Blue} Characters: set this Leader active and rest up to 1 opposing Character with cost 5 or less', () => {
    const g = pos();
    expect(g.card(g.leader('p1')).rested).toBe(true);
    activate(g, g.leader('p1'), AB);
    // Exactly two candidates for "rest 2": the cost is taken without a pick.
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(g.card(g.leader('p1')).rested).toBe(false);
    expect(g.zone('p1', 'characters').every((c) => c.rested)).toBe(true);
    expect(g.card(g.find('p2', 'characters', V.c5)).rested).toBe(true);
    expect(g.card(g.find('p2', 'characters', V.c3)).rested).toBe(false);
    expect(don(g, 'p1')).toMatchObject({ active: 7, rested: 3 });
  });

  it('only opposing Characters with a cost of 5 or less are offered (cost 6 is not)', () => {
    const g = pos();
    activate(g, g.leader('p1'), AB);
    const offered = g
      .legal()
      .flatMap((a) => (a.type === 'pick' && typeof a.choice === 'string' ? [a.choice] : []));
    expect(offered.sort()).toEqual(
      [g.find('p2', 'characters', V.c3), g.find('p2', 'characters', V.c5)].sort(),
    );
  });

  it('"up to 1": the Leader is still set active when no Character is rested', () => {
    const g = pos();
    activate(g, g.leader('p1'), AB);
    none(g);
    expect(g.card(g.leader('p1')).rested).toBe(false);
    expect(g.card(g.find('p2', 'characters', V.c5)).rested).toBe(false);
  });

  it('the Leader may already be active: it still activates and rests the Characters', () => {
    const g = pos({ leader: ID });
    expect(offeredAb(g, g.leader('p1'), AB)).toBe(true);
    activate(g, g.leader('p1'), AB);
    none(g);
    expect(g.zone('p1', 'characters').every((c) => c.rested)).toBe(true);
    expect(g.card(g.leader('p1')).rested).toBe(false);
  });

  it('not offered with only one {East Blue} Character, a rested one, or with a non-{East Blue} one', () => {
    expect(
      offeredAb(pos({ characters: [EB.c1] }), pos({ characters: [EB.c1] }).leader('p1'), AB),
    ).toBe(false);
    const a = pos({ characters: [EB.c1, rested(EB.c1)] });
    expect(offeredAb(a, a.leader('p1'), AB)).toBe(false);
    const b = pos({ characters: [EB.c1, V.c1] });
    expect(offeredAb(b, b.leader('p1'), AB)).toBe(false);
  });

  it('not offered with fewer than 3 active DON!!', () => {
    const g = pos({ costArea: { active: 2, rested: 8 } });
    expect(offeredAb(g, g.leader('p1'), AB)).toBe(false);
  });

  it('with three {East Blue} Characters the player picks which 2 to rest', () => {
    const g = pos({ characters: [EB.c1, EB.c1, EB.c5] });
    activate(g, g.leader('p1'), AB);
    pick(g, [g.find('p1', 'characters', EB.c1, 0), g.find('p1', 'characters', EB.c5)]);
    none(g);
    expect(ids(g, 'p1', 'characters')).toEqual([EB.c1, EB.c1, EB.c5]);
    expect(g.card(g.find('p1', 'characters', EB.c1, 1)).rested).toBe(false);
    expect(g.card(g.find('p1', 'characters', EB.c1, 0)).rested).toBe(true);
  });
});
