/** OP08-021 Carrot (Leader). */
import { describe, expect, it } from 'vitest';
import { pick, V } from './helpers.ts';
import { activate, MINK, mk, offeredAb } from './helpers-op08g1.ts';

const ID = 'OP08-021';
const AB = 'activate';
const opp = { characters: [V.c4, V.c5, V.c6] };

describe('OP08-021 Carrot', () => {
  it('[Activate: Main]: with a {Minks} Character, rests up to 1 opposing Character with cost 5 or less', () => {
    const g = mk({ leader: ID, characters: [MINK] }, opp);
    activate(g, g.leader('p1'), AB);
    expect(g.legal().filter((a) => a.type === 'pick')).toHaveLength(2); // cost 6 is not a candidate
    const t = g.find('p2', 'characters', V.c5);
    pick(g, [t]);
    expect(g.card(t).rested).toBe(true);
    expect(g.card(g.find('p2', 'characters', V.c4)).rested).toBe(false);
  });

  it('must not rest anything without a {Minks} Character (the Leader itself does not count as one)', () => {
    const g = mk({ leader: ID, characters: [V.c1] }, opp);
    activate(g, g.leader('p1'), AB);
    expect(g.zone('p2', 'characters').some((c) => c.rested)).toBe(false);
  });

  it('"up to 1": may rest none; a cost-6 Character is never rested', () => {
    const g = mk({ leader: ID, characters: [MINK] }, opp);
    activate(g, g.leader('p1'), AB);
    g.act({ type: 'done' });
    expect(g.zone('p2', 'characters').some((c) => c.rested)).toBe(false);
  });

  it('once per turn, and a failed condition still spends it (no colon: an effect condition)', () => {
    const g = mk({ leader: ID, characters: [V.c1] }, opp);
    activate(g, g.leader('p1'), AB);
    expect(offeredAb(g, g.leader('p1'), AB)).toBe(false);
  });
});
