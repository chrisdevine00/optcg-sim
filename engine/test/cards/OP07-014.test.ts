/** OP07-014 Moda. */
import { describe, expect, it } from 'vitest';
import {
  ACE_C,
  ACE_LEADER,
  at,
  choices,
  expectDecision,
  mk,
  none,
  pick,
  play,
  V,
} from './helpers-op07g2.ts';

const ID = 'OP07-014';

describe('OP07-014 Moda', () => {
  it('[Your Turn] [On Play]: up to 1 of your [Portgas.D.Ace] cards gains +2000 power (the Leader counts)', () => {
    const g = mk({ leader: ACE_LEADER, hand: [ID], characters: [ACE_C, V.c1] });
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    // The Ace Leader and the Ace Character; not the other Character, Moda herself or the opponent.
    expect(choices(g).sort()).toEqual([g.leader('p1'), at(g, 'p1', 'characters', ACE_C)].sort());
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(7000);
  });

  it('can boost an [Portgas.D.Ace] Character instead, for this turn only', () => {
    const g = mk({ leader: 'ST01-001', hand: [ID], characters: [ACE_C] });
    play(g, ID);
    pick(g, [at(g, 'p1', 'characters', ACE_C)]);
    expect(g.power(at(g, 'p1', 'characters', ACE_C))).toBe(8000);
    g.act({ type: 'endTurn' });
    expect(g.power(at(g, 'p1', 'characters', ACE_C))).toBe(6000);
  });

  it('"up to 1": may be declined', () => {
    const g = mk({ leader: ACE_LEADER, hand: [ID] });
    play(g, ID);
    none(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('with no [Portgas.D.Ace] card there is no target', () => {
    const g = mk({ leader: 'ST01-001', hand: [ID], characters: [V.c1] });
    play(g, ID);
    expectDecision(g, 'main', 'p1');
  });
});
