/**
 * OP04-021 Viola (Green Character, cost 3, 3000, Counter +2000, {Donquixote Pirates}).
 * "[On Your Opponent's Attack] (2) (You may rest the specified number of DON!! cards in your cost
 * area.): Rest up to 1 of your opponent's DON!! cards."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  attack,
  at,
  answer,
  don,
  finishBattle,
  p2AttacksLeader,
  pos,
  S,
  rested,
} from './helpers-op04-ind-g2.ts';
import { donChoices, kind, skipUnusable, canUse } from './helpers-op04-ind-g2.ts';

const U = 'OP04-021';

/** p2 attacks p1's Leader with a 9000 Character; p1 owes the [On Your Opponent's Attack] question. */
function underAttack(p1 = {}, p2 = {}) {
  const g = pos({ characters: [U], ...p1 }, { characters: [S.c7, S.c1], ...p2 }, 'p2');
  p2AttacksLeader(g, S.c7);
  return g;
}

describe('OP04-021 Viola', () => {
  it('asks p1 whether to pay (2) when the opponent attacks', () => {
    const g = underAttack();
    expect(kind(g)).toBe('optional');
    expect(g.decider).toBe('p1');
    expect(canUse(g)).toBe(true);
  });

  it('pays 2 active DON!! and rests up to 1 of the opponent DON!!', () => {
    const g = underAttack();
    answer(g, true);
    expect(kind(g)).toBe('choose');
    act(g, { type: 'pick', choice: donChoices(g)[0]! });
    expect(don(g, 'p1')).toEqual({ active: 8, rested: 2 });
    expect(don(g, 'p2')).toEqual({ active: 9, rested: 1 });
    expect(kind(g)).toBe('block');
  });

  it('"up to 1": the opponent DON!! can be left alone, the cost is still paid', () => {
    const g = underAttack();
    answer(g, true);
    act(g, { type: 'done' });
    expect(don(g, 'p1')).toEqual({ active: 8, rested: 2 });
    expect(don(g, 'p2')).toEqual({ active: 10, rested: 0 });
  });

  it('declining the cost: no DON!! is rested on either side', () => {
    const g = underAttack();
    answer(g, false);
    expect(don(g, 'p1')).toEqual({ active: 10, rested: 0 });
    expect(don(g, 'p2')).toEqual({ active: 10, rested: 0 });
    expect(kind(g)).toBe('block');
  });

  it('rests only one DON!! even when the opponent has many active', () => {
    const g = underAttack();
    answer(g, true);
    act(g, { type: 'pick', choice: donChoices(g)[0]! });
    expect(don(g, 'p2').rested).toBe(1);
  });

  it('cost (2) needs 2 active DON!!: with only 1 active it cannot be used', () => {
    const g = underAttack({ costArea: { active: 1, rested: 9 } });
    skipUnusable(g, 'p1');
    expect(kind(g)).toBe('block');
    expect(don(g, 'p2')).toEqual({ active: 10, rested: 0 });
  });

  it('does not fire on p1’s own attack', () => {
    const g = pos({ characters: [U] }, { characters: [S.c1] });
    attack(g, g.leader('p1'), g.leader('p2'));
    expect(kind(g)).toBe('block');
    expect(g.decider).toBe('p2');
  });

  it('fires again on a second attack in the same turn (no once-per-turn limit)', () => {
    const g = pos({ characters: [U] }, { characters: [S.c7, S.c6] }, 'p2');
    p2AttacksLeader(g, S.c7);
    answer(g, true);
    act(g, { type: 'pick', choice: donChoices(g)[0]! });
    finishBattle(g);
    expect(g.decider).toBe('p2');
    p2AttacksLeader(g, S.c6);
    expect(kind(g)).toBe('optional');
    answer(g, true);
    act(g, { type: 'pick', choice: donChoices(g)[0]! });
    expect(don(g, 'p1')).toEqual({ active: 6, rested: 4 });
    expect(don(g, 'p2')).toEqual({ active: 8, rested: 2 });
  });

  it('fires when the attack targets one of p1’s rested Characters, and when Viola is rested', () => {
    const g = pos({ characters: [rested(U), rested(S.c2)] }, { characters: [S.c7] }, 'p2');
    attack(g, at(g, 'p2', 'characters', S.c7), at(g, 'p1', 'characters', S.c2));
    expect(kind(g)).toBe('optional');
    expect(g.decider).toBe('p1');
  });
});
