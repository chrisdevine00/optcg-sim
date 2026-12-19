/**
 * OP04-025 Giolla (Green Character, cost 4, 4000, Counter +1000, <Special>, {Donquixote Pirates}).
 * "[On Your Opponent's Attack] (2) (You may rest the specified number of DON!! cards in your cost
 * area.): Rest up to 1 of your opponent's Characters with a cost of 4 or less."
 */
import { describe, expect, it } from 'vitest';
import {
  answer,
  at,
  attack,
  choose,
  chooseNone,
  don,
  isRested,
  canUse,
  kind,
  offeredIds,
  p2AttacksLeader,
  pos,
  rested,
  S,
  skipUnusable,
} from './helpers-op04-ind-g2.ts';

const G = 'OP04-025';

/** p2 attacks p1's Leader with a cost-7 Character (never a legal target of the effect). */
function underAttack(p1 = {}, p2Extra: (string | { card: string; rested?: boolean })[] = []) {
  const g = pos({ characters: [G], ...p1 }, { characters: [S.c7, ...p2Extra] }, 'p2');
  p2AttacksLeader(g, S.c7);
  return g;
}

describe('OP04-025 Giolla', () => {
  it('asks to pay (2) when the opponent attacks, then pays 2 active DON!!', () => {
    const g = underAttack({}, [S.c4]);
    expect(kind(g)).toBe('optional');
    expect(g.decider).toBe('p1');
    answer(g, true);
    expect(don(g, 'p1')).toEqual({ active: 8, rested: 2 });
  });

  it('rests the chosen Character with cost 4 or less', () => {
    const g = underAttack({}, [S.c4]);
    answer(g, true);
    choose(g, [at(g, 'p2', 'characters', S.c4)]);
    expect(isRested(g, at(g, 'p2', 'characters', S.c4))).toBe(true);
    expect(kind(g)).toBe('block');
  });

  it('offers cost 1 to 4 (boundary 4 included), not cost 5, 6 or 7', () => {
    const g = underAttack({}, [S.c1, S.c4, S.c5, S.c6]);
    answer(g, true);
    expect(offeredIds(g)).toEqual([S.c1, S.c4].sort());
  });

  it('declining: nothing is rested and no DON!! is spent', () => {
    const g = underAttack({}, [S.c4]);
    answer(g, false);
    expect(don(g, 'p1')).toEqual({ active: 10, rested: 0 });
    expect(isRested(g, at(g, 'p2', 'characters', S.c4))).toBe(false);
    expect(kind(g)).toBe('block');
  });

  it('"up to 1": may rest nothing; the cost stays paid', () => {
    const g = underAttack({}, [S.c4]);
    answer(g, true);
    chooseNone(g);
    expect(don(g, 'p1')).toEqual({ active: 8, rested: 2 });
    expect(isRested(g, at(g, 'p2', 'characters', S.c4))).toBe(false);
  });

  it('rests only one of two eligible Characters', () => {
    const g = underAttack({}, [S.c4, S.c3]);
    answer(g, true);
    choose(g, [at(g, 'p2', 'characters', S.c3)]);
    expect(isRested(g, at(g, 'p2', 'characters', S.c3))).toBe(true);
    expect(isRested(g, at(g, 'p2', 'characters', S.c4))).toBe(false);
  });

  it('needs 2 active DON!!: with 1 active it cannot be used', () => {
    const g = underAttack({ costArea: { active: 1, rested: 9 } }, [S.c4]);
    skipUnusable(g, 'p1');
    expect(kind(g)).toBe('block');
    expect(isRested(g, at(g, 'p2', 'characters', S.c4))).toBe(false);
  });

  it('is not offered when p1 attacks (it is an [On Your Opponent’s Attack])', () => {
    const g = pos({ characters: [G] }, { characters: [rested(S.c4)] });
    attack(g, g.leader('p1'), at(g, 'p2', 'characters', S.c4));
    expect(kind(g)).toBe('block');
    expect(g.decider).toBe('p2');
  });

  it('fires when the opponent attacks one of p1’s rested Characters (any target)', () => {
    const g = pos({ characters: [G, rested(S.c2)] }, { characters: [S.c7, S.c4] }, 'p2');
    attack(g, at(g, 'p2', 'characters', S.c7), at(g, 'p1', 'characters', S.c2));
    expect(canUse(g)).toBe(true);
    expect(g.decider).toBe('p1');
  });
});
