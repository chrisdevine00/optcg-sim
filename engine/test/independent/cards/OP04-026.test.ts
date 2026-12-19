/**
 * OP04-026 Senor Pink (Green Character, cost 3, 5000, no Counter, <Special>, {Donquixote Pirates}).
 * "[When Attacking] (1) (You may rest the specified number of DON!! cards in your cost area.): If
 * your Leader has the [Donquixote Pirates] type, rest up to 1 of your opponent's Characters with a
 * cost of 4 or less. Then, set up to 1 of your DON!! cards as active at the end of this turn."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  answer,
  chooseIfAsked,
  passBlock,
  useCounter,
  at,
  attack,
  canUse,
  choose,
  chooseNone,
  decision,
  DPL,
  endTurnSetDon,
  don,
  finishBattle,
  isRested,
  kind,
  offeredIds,
  pos,
  S,
  skipUnusable,
} from './helpers-op04-ind-g2.ts';

const P = 'OP04-026';

/** p1's Pink attacks p2's Leader; stops at p1's first decision of the [When Attacking]. */
function pinkAttacks(p1: object = {}, p2: object = {}) {
  const g = pos({ leader: DPL.dp, characters: [P], ...p1 }, { characters: [S.c4, S.c5], ...p2 });
  attack(g, at(g, 'p1', 'characters', P), g.leader('p2'));
  return g;
}

describe('OP04-026 Senor Pink', () => {
  it('asks to pay (1) when attacking; paying rests 1 DON!!', () => {
    const g = pinkAttacks();
    expect(kind(g)).toBe('optional');
    expect(g.decider).toBe('p1');
    answer(g, true);
    expect(don(g, 'p1')).toEqual({ active: 9, rested: 1 });
  });

  it('with a {Donquixote Pirates} Leader: rests an opposing Character with cost 4 or less (cost 5 not offered)', () => {
    const g = pinkAttacks();
    answer(g, true);
    expect(offeredIds(g)).toEqual([S.c4]);
    choose(g, [at(g, 'p2', 'characters', S.c4)]);
    expect(isRested(g, at(g, 'p2', 'characters', S.c4))).toBe(true);
    expect(isRested(g, at(g, 'p2', 'characters', S.c5))).toBe(false);
  });

  it('the DON!! is set active at the END of the turn, not at once', () => {
    const g = pinkAttacks();
    answer(g, true);
    chooseNone(g);
    expect(don(g, 'p1')).toEqual({ active: 9, rested: 1 });
    finishBattle(g);
    expect(don(g, 'p1')).toEqual({ active: 9, rested: 1 });
    endTurnSetDon(g);
    expect(don(g, 'p1')).toEqual({ active: 10, rested: 0 });
  });

  it('sets up to 1 DON!! only, even with many rested', () => {
    const g = pinkAttacks({ costArea: { active: 5, rested: 5 } });
    answer(g, true);
    chooseNone(g);
    finishBattle(g);
    endTurnSetDon(g);
    expect(don(g, 'p1')).toEqual({ active: 5, rested: 5 });
  });

  it('declining: nothing is rested, no DON!! is paid or set', () => {
    const g = pinkAttacks({ costArea: { active: 5, rested: 5 } });
    answer(g, false);
    expect(don(g, 'p1')).toEqual({ active: 5, rested: 5 });
    expect(isRested(g, at(g, 'p2', 'characters', S.c4))).toBe(false);
    finishBattle(g);
    act(g, { type: 'endTurn' });
    expect(don(g, 'p1')).toEqual({ active: 5, rested: 5 });
  });

  it('"up to 1": may rest nothing', () => {
    const g = pinkAttacks();
    answer(g, true);
    chooseNone(g);
    expect(isRested(g, at(g, 'p2', 'characters', S.c4))).toBe(false);
  });

  it('without a {Donquixote Pirates} Leader no Character is rested and no DON!! is set at end of turn (wording as OP04-033 Q&A)', () => {
    const g = pinkAttacks({ leader: DPL.notDp, costArea: { active: 5, rested: 5 } });
    if (canUse(g)) answer(g, true);
    expect(kind(g)).not.toBe('choose');
    finishBattle(g);
    act(g, { type: 'endTurn' });
    expect(isRested(g, at(g, 'p2', 'characters', S.c4))).toBe(false);
    expect(don(g, 'p1').active).toBeLessThanOrEqual(5);
  });

  it('cost (1): with no active DON!! it cannot be used', () => {
    const g = pinkAttacks({ costArea: { active: 0, rested: 10 } });
    skipUnusable(g, 'p1');
    expect(decision(g)?.kind).toBe('block');
  });

  it('Q&A: if Pink leaves the field after the effect, the DON!! is still set active at end of turn', () => {
    // p2 answers Pink's attack with EB01-010 [Counter] (K.O. up to 1 Character with 6000 base power or less).
    const g = pos({ leader: DPL.dp, characters: [P] }, { hand: ['EB01-010'] });
    attack(g, at(g, 'p1', 'characters', P), g.leader('p2'));
    answer(g, true);
    passBlock(g);
    expect(g.decider).toBe('p2');
    useCounter(g, at(g, 'p2', 'hand', 'EB01-010'), g.leader('p2'));
    chooseIfAsked(g, [at(g, 'p1', 'characters', P)]);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    finishBattle(g);
    endTurnSetDon(g);
    expect(don(g, 'p1')).toEqual({ active: 10, rested: 0 });
  });
});
