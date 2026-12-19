/** OP04-033 Machvise. */
import { describe, expect, it } from 'vitest';
import {
  at,
  canPick,
  dec,
  don,
  DP_LEADER,
  expectDecision,
  isRested,
  koByEffect,
  mk,
  none,
  option,
  pick,
  play,
  V,
  type Chars,
} from './helpers-op04g2.ts';

const ID = 'OP04-033';

describe('OP04-033 Machvise', () => {
  const start = (leader: string, p2chars: Chars) =>
    mk({ leader, hand: [ID] }, { characters: p2chars });

  it('[On Play] with a {Donquixote Pirates} Leader: rests an opposing Character with a cost of 5 or less (5 yes, 6 no)', () => {
    const g = start(DP_LEADER, [V.c5, V.c6, V.c2]);
    play(g, ID);
    expect(canPick(g, at(g, 'p2', 'characters', V.c5))).toBe(true);
    expect(canPick(g, at(g, 'p2', 'characters', V.c2))).toBe(true);
    expect(canPick(g, at(g, 'p2', 'characters', V.c6))).toBe(false);
    expect(canPick(g, g.leader('p2'))).toBe(false);
    pick(g, [at(g, 'p2', 'characters', V.c5)]);
    expect(isRested(g, at(g, 'p2', 'characters', V.c5))).toBe(true);
    expect(isRested(g, at(g, 'p2', 'characters', V.c6))).toBe(false);
  });

  it('then sets 1 DON!! as active at the end of this turn (not before)', () => {
    const g = start(DP_LEADER, [V.c5]);
    play(g, ID);
    pick(g, [at(g, 'p2', 'characters', V.c5)]);
    expect(don(g, 'p1')).toMatchObject({ active: 6, rested: 4 });
    g.act({ type: 'endTurn' });
    expect(expectDecision(g, 'choose', 'p1').max).toBe(1);
    option(g, '1');
    expect(don(g, 'p1')).toMatchObject({ active: 7, rested: 3 });
  });

  it('"up to 1": may rest nothing, and the DON!! is still set at the end of the turn', () => {
    const g = start(DP_LEADER, [V.c5]);
    play(g, ID);
    none(g);
    expect(isRested(g, at(g, 'p2', 'characters', V.c5))).toBe(false);
    g.act({ type: 'endTurn' });
    option(g, '1');
    expect(don(g, 'p1').active).toBe(7);
  });

  it('Q23: must not fire without a {Donquixote Pirates} Leader: no rest and no DON!! either', () => {
    const g = start('ST03-001', [V.c5]);
    play(g, ID);
    expect(dec(g)?.kind).toBe('main');
    expect(isRested(g, at(g, 'p2', 'characters', V.c5))).toBe(false);
    g.act({ type: 'endTurn' });
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p2' });
    expect(don(g, 'p1')).toMatchObject({ active: 6, rested: 4 });
  });

  it('Q24: the end-of-turn DON!! is still set when Machvise has left the field', () => {
    const g = start(DP_LEADER, [V.c5]);
    play(g, ID);
    pick(g, [at(g, 'p2', 'characters', V.c5)]);
    koByEffect(g, 'p1', ID);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    g.act({ type: 'endTurn' });
    option(g, '1');
    expect(don(g, 'p1').active).toBe(7);
  });
});
