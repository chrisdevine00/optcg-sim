/** OP04-026 Senor Pink. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  at,
  attackLeader,
  canPick,
  dec,
  decline,
  don,
  DP_LEADER,
  expectDecision,
  finishBattle,
  isRested,
  koByEffect,
  mk,
  none,
  option,
  pick,
  V,
} from './helpers-op04g2.ts';

const ID = 'OP04-026';

describe('OP04-026 Senor Pink', () => {
  const start = (leader = DP_LEADER, costArea = { active: 4, rested: 0 }) =>
    mk({ leader, characters: [ID], costArea }, { characters: [V.c4, V.c5] });
  const go = (g: ReturnType<typeof start>) => attackLeader(g, at(g, 'p1', 'characters', ID));

  it('[When Attacking] (1) with a {Donquixote Pirates} Leader: rests a Character with a cost of 4 or less (4 yes, 5 no)', () => {
    const g = start();
    go(g);
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 1 });
    expect(canPick(g, at(g, 'p2', 'characters', V.c4))).toBe(true);
    expect(canPick(g, at(g, 'p2', 'characters', V.c5))).toBe(false);
    pick(g, [at(g, 'p2', 'characters', V.c4)]);
    expect(isRested(g, at(g, 'p2', 'characters', V.c4))).toBe(true);
  });

  it('then sets 1 DON!! as active at the end of this turn, not before', () => {
    const g = start();
    go(g);
    accept(g);
    pick(g, [at(g, 'p2', 'characters', V.c4)]);
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 1 });
    finishBattle(g);
    g.act({ type: 'endTurn' });
    expect(expectDecision(g, 'choose', 'p1').max).toBe(1);
    option(g, '1');
    expect(don(g, 'p1')).toMatchObject({ active: 4, rested: 0 });
  });

  it('the end-of-turn DON!! is still set when Senor Pink has left the field (Q18)', () => {
    const g = start();
    go(g);
    accept(g);
    pick(g, [at(g, 'p2', 'characters', V.c4)]);
    finishBattle(g);
    koByEffect(g, 'p1', ID);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    g.act({ type: 'endTurn' });
    option(g, '1');
    expect(don(g, 'p1')).toMatchObject({ active: 4, rested: 0 });
  });

  it('may be declined: nothing is paid, nothing rests, no DON!! at the end of the turn', () => {
    const g = start();
    go(g);
    decline(g);
    finishBattle(g);
    expect(don(g, 'p1').rested).toBe(0);
    g.act({ type: 'endTurn' });
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p2' });
  });

  it('"up to 1": the Character may be skipped and the DON!! is still set at the end of the turn', () => {
    const g = start();
    go(g);
    accept(g);
    none(g);
    expect(isRested(g, at(g, 'p2', 'characters', V.c4))).toBe(false);
    finishBattle(g);
    g.act({ type: 'endTurn' });
    option(g, '1');
    expect(don(g, 'p1').active).toBe(4);
  });

  it('must not rest anything or set DON!! without a {Donquixote Pirates} Leader (the cost is still paid)', () => {
    const g = start('ST03-001');
    go(g);
    accept(g);
    expect(dec(g)?.kind).toBe('block');
    expect(isRested(g, at(g, 'p2', 'characters', V.c4))).toBe(false);
    finishBattle(g);
    g.act({ type: 'endTurn' });
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p2' });
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 1 });
  });
});
