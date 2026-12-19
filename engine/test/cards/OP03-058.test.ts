/** OP03-058 Iceburg (Leader). */
import { describe, expect, it } from 'vitest';
import { don, hand, pick, V } from './helpers.ts';
import { activate, canAttack, canPick, ids, mk, offeredAb, PLAIN_BLUE } from './helpers-op03g1.ts';

const ID = 'OP03-058';
const GLC5 = 'OP03-059'; // cost 5 {Galley-La Company}; its text is a [When Attacking] only
const AB = 'activate';
const pos = (p1: object = {}) => mk({ leader: ID, ...p1 }, { leader: PLAIN_BLUE });

describe('OP03-058 Iceburg', () => {
  it('This Leader cannot attack', () => {
    const g = pos({ hand: [V.c1] });
    expect(canAttack(g, g.leader('p1'), g.leader('p2'))).toBe(false);
  });

  it('[Activate: Main]: DON!! -1 and rest this Leader: play up to 1 {Galley-La Company} Character with cost 5 or less from your hand', () => {
    const g = pos({ hand: [GLC5, V.c1] });
    expect(offeredAb(g, g.leader('p1'), AB)).toBe(true);
    activate(g, g.leader('p1'), AB);
    pick(g, [g.find('p1', 'hand', GLC5)]);
    expect(ids(g, 'p1', 'characters')).toEqual([GLC5]);
    expect(g.card(g.leader('p1')).rested).toBe(true);
    expect(don(g, 'p1')).toMatchObject({ active: 9 }); // DON!! -1 left the field
    expect(hand(g, 'p1')).toEqual([V.c1]);
  });

  it('only a {Galley-La Company} Character is offered (no {Galley-La Company} Character costs more than 5, so the cap is not reachable with a real card)', () => {
    const g = pos({ hand: [GLC5, V.c5, V.c3] });
    activate(g, g.leader('p1'), AB);
    expect(canPick(g, g.find('p1', 'hand', GLC5))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', V.c5))).toBe(false); // another type, cost 5
    expect(canPick(g, g.find('p1', 'hand', V.c3))).toBe(false); // another type
  });

  it('is not offered when the Leader is rested or there is no DON!! to return', () => {
    const rested = pos({ leader: { card: ID, rested: true }, hand: [GLC5] });
    expect(offeredAb(rested, rested.leader('p1'), AB)).toBe(false);
    const none = pos({ hand: [GLC5], costArea: { active: 0, rested: 0 } });
    expect(offeredAb(none, none.leader('p1'), AB)).toBe(false);
  });
});
