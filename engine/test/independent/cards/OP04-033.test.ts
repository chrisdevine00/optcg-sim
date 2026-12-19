/**
 * OP04-033 Machvise (Green Character, cost 4, 5000, Counter +1000, <Strike>, {Donquixote Pirates}).
 * "[On Play] If your Leader has the [Donquixote Pirates] type, rest up to 1 of your opponent's
 * Characters with a cost of 5 or less. Then, set up to 1 of your DON!! cards as active at the end
 * of this turn."
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  attack,
  choose,
  chooseNone,
  chooseIfAsked,
  decision,
  DPL,
  don,
  endTurnSetDon,
  isRested,
  kind,
  offeredIds,
  passBlock,
  playFromHand,
  pos,
  S,
  useCounter,
  finishBattle,
  answer,
} from './helpers-op04-ind-g2.ts';

const M = 'OP04-033';
const dp = (p2: object = {}, p1: object = {}) => pos({ leader: DPL.dp, hand: [M], ...p1 }, p2);

describe('OP04-033 Machvise', () => {
  it('with a {Donquixote Pirates} Leader: rests an opposing Character with cost 5 or less (cost 6 not offered)', () => {
    const g = dp({ characters: [S.c5, S.c6] });
    playFromHand(g, M);
    expect(kind(g)).toBe('choose');
    expect(offeredIds(g)).toEqual([S.c5]);
    choose(g, [at(g, 'p2', 'characters', S.c5)]);
    expect(isRested(g, at(g, 'p2', 'characters', S.c5))).toBe(true);
    expect(isRested(g, at(g, 'p2', 'characters', S.c6))).toBe(false);
  });

  it('"up to 1": may rest nothing', () => {
    const g = dp({ characters: [S.c5] });
    playFromHand(g, M);
    chooseNone(g);
    expect(isRested(g, at(g, 'p2', 'characters', S.c5))).toBe(false);
  });

  it('rests only 1 of two eligible Characters', () => {
    const g = dp({ characters: [S.c5, S.c4] });
    playFromHand(g, M);
    choose(g, [at(g, 'p2', 'characters', S.c4)]);
    expect(isRested(g, at(g, 'p2', 'characters', S.c5))).toBe(false);
  });

  it('then sets 1 DON!! active at the END of the turn, not at once', () => {
    const g = dp({ characters: [S.c5] });
    playFromHand(g, M);
    choose(g, [at(g, 'p2', 'characters', S.c5)]);
    expect(don(g, 'p1')).toEqual({ active: 6, rested: 4 });
    endTurnSetDon(g);
    expect(don(g, 'p1')).toEqual({ active: 7, rested: 3 });
  });

  it('sets up to 1 DON!! only', () => {
    const g = dp({}, { costArea: { active: 5, rested: 5 } });
    playFromHand(g, M);
    if (kind(g) === 'choose') chooseNone(g);
    endTurnSetDon(g);
    expect(don(g, 'p1')).toEqual({ active: 2, rested: 8 });
  });

  it('with a Leader that is not {Donquixote Pirates}: nothing is rested and no DON!! is set (official Q&A)', () => {
    const g = pos({ leader: DPL.notDp, hand: [M] }, { characters: [S.c5] });
    playFromHand(g, M);
    expect(decision(g)?.kind).toBe('main');
    expect(isRested(g, at(g, 'p2', 'characters', S.c5))).toBe(false);
    endTurnSetDon(g);
    expect(don(g, 'p1')).toEqual({ active: 6, rested: 4 });
  });

  it('still sets the DON!! when there is no Character to rest (the condition is on the Leader)', () => {
    const g = dp({});
    playFromHand(g, M);
    if (kind(g) === 'choose') chooseNone(g);
    endTurnSetDon(g);
    expect(don(g, 'p1')).toEqual({ active: 7, rested: 3 });
  });

  it('Q&A: if Machvise leaves the field after [On Play], the DON!! is still set at end of turn', () => {
    const g = pos({ leader: DPL.dp, hand: [M] }, { hand: ['EB01-010'] });
    playFromHand(g, M);
    if (kind(g) === 'choose') chooseNone(g);
    // p1's Leader attacks; p2 counters with EB01-010 and K.O.s Machvise (5000 base power).
    attack(g, g.leader('p1'), g.leader('p2'));
    passBlock(g);
    useCounter(g, at(g, 'p2', 'hand', 'EB01-010'), g.leader('p2'));
    chooseIfAsked(g, [at(g, 'p1', 'characters', M)]);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    finishBattle(g);
    endTurnSetDon(g);
    expect(don(g, 'p1')).toEqual({ active: 7, rested: 3 });
  });
});
void answer;
