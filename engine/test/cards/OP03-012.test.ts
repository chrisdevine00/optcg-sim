/** OP03-012 Marshall.D.Teach. QA-OP03 Q8, Q9. */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, expectDecision, hand, pick, trash, V } from './helpers.ts';
import { attackLeader, canPick, EVENT, ids, mk, PLAIN_BLUE } from './helpers-op03g1.ts';

const ID = 'OP03-012';
const RED4 = 'OP01-012'; // Red vanilla, cost 2, 4000 power
const RED3 = 'OP01-009'; // Red, 3000 power ([Trigger] only)
const MARCO = 'OP03-013'; // Red 6000, has an [On K.O.]
const start = (others: unknown[] = [RED4], extra: object = {}) => {
  const g = mk(
    { characters: [ID, ...others] as string[], deck: [V.c1, V.c2, V.c3], ...extra },
    { leader: PLAIN_BLUE },
  );
  attackLeader(g, g.find('p1', 'characters', ID));
  return g;
};

describe('OP03-012 Marshall.D.Teach', () => {
  it('[When Attacking]: you may trash 1 of your red Characters with 4000 power or more: draw 1 card, then +1000 power during this battle', () => {
    const g = start();
    expectDecision(g, 'optional', 'p1');
    accept(g);
    pick(g, [g.find('p1', 'characters', RED4)]);
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
    expect(trash(g, 'p1')).toEqual([RED4]);
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(g.power(g.find('p1', 'characters', ID))).toBe(7000);
  });

  it('the power bonus lasts only for the battle', () => {
    const g = start();
    accept(g);
    pick(g, [g.find('p1', 'characters', RED4)]);
    g.act({ type: 'block', blocker: null });
    g.act({ type: 'endCounter' });
    while (dec(g)?.kind === 'trigger') g.act({ type: 'trigger', activate: false });
    expect(g.power(g.find('p1', 'characters', ID))).toBe(6000);
  });

  it('only a red Character with 4000 or more is offered: not a non-red one, not a red one under 4000', () => {
    const g = start([RED4, RED3, V.c4]);
    accept(g);
    expect(canPick(g, g.find('p1', 'characters', RED4))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', RED3))).toBe(false); // 3000
    expect(canPick(g, g.find('p1', 'characters', V.c4))).toBe(false); // purple 6000
  });

  it('Q9: the 4000 is current power: a 3000 Character with a DON!! given qualifies', () => {
    const g = start([{ card: RED3, don: 1 }], { costArea: { active: 9, rested: 0 } });
    accept(g);
    pick(g, [g.find('p1', 'characters', RED3)]);
    expect(hand(g, 'p1')).toEqual([V.c1]);
  });

  it('R8: Teach himself (red, 6000) may be the one trashed: the draw happens and the +1000 has no target', () => {
    const g = start([]);
    accept(g);
    expect(ids(g, 'p1', 'characters')).toEqual([]);
    expect(trash(g, 'p1')).toEqual([ID]);
    expect(hand(g, 'p1')).toEqual([V.c1]);
  });

  it('Q8: a Character trashed as the cost does not activate its [On K.O.]', () => {
    const g = start([MARCO], { hand: [EVENT] });
    accept(g);
    pick(g, [g.find('p1', 'characters', MARCO)]);
    expect(trash(g, 'p1')).toEqual([MARCO]);
    expect(dec(g)?.kind).toBe('block'); // no [On K.O.] question for Marco
    expect(g.eventsOfType('KO')).toHaveLength(0);
  });

  it('the cost may be declined: nothing is trashed or drawn', () => {
    const g = start();
    decline(g);
    expect(ids(g, 'p1', 'characters')).toEqual([ID, RED4]);
    expect(hand(g, 'p1')).toEqual([]);
    expect(g.power(g.find('p1', 'characters', ID))).toBe(6000);
  });
});
