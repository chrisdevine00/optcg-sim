/**
 * OP06-009 Shuraiya (Red Character, cost 3, 4000, Counter +1000, {FILM}/{Shipbuilding Town}).
 * "[Blocker] [When Attacking] / [On Block] [Once Per Turn] This Character's base power becomes the
 * same as your opponent's Leader until the start of your next turn."
 * QA-OP06 Q3, Q4, Q5: base power copies the Leader's power at activation (DON!! given to the Leader
 * included); a later Counter on that Leader does not change it; Counters on Shuraiya still work.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  attack,
  blockers,
  endBattle,
  endTurn,
  kind,
  kw,
  LEADER,
  NF,
  passBlock,
  pos,
  pw,
  run,
  useCounter,
} from './helpers-op06-ind-g1.ts';

const SHU = 'OP06-009';

describe('OP06-009 Shuraiya', () => {
  it('has [Blocker]', () => {
    const g = pos({ characters: [SHU] });
    expect(kw(g, at(g, 'p1', 'characters', SHU))).toContain('Blocker');
  });

  it('[When Attacking]: base power becomes the opposing Leader\'s power (6000 Newgate leader)', () => {
    const g = pos({ characters: [SHU] }, { leader: LEADER.newgate });
    const s = at(g, 'p1', 'characters', SHU);
    expect(pw(g, s)).toBe(4000);
    attack(g, s, g.leader('p2'));
    run(g, { max: 3 });
    expect(pw(g, s)).toBe(6000);
  });

  it('QA-OP06 Q3: with 1 DON!! given and an opposing Leader of 5000, its power becomes 6000 (base 5000 + DON!!)', () => {
    const g = pos({ characters: [{ card: SHU, don: 1 }] });
    const s = at(g, 'p1', 'characters', SHU);
    expect(pw(g, s)).toBe(5000);
    attack(g, s, g.leader('p2'));
    run(g, { max: 3 });
    expect(pw(g, s)).toBe(6000);
  });

  it('QA-OP06 Q5: a Counter that raises the opposing Leader afterwards does not raise Shuraiya\'s power', () => {
    const g = pos(
      { characters: [SHU] },
      { hand: [NF.p3000], characters: [] },
    );
    const s = at(g, 'p1', 'characters', SHU);
    attack(g, s, g.leader('p2'));
    run(g, { max: 3 });
    expect(pw(g, s)).toBe(5000);
    passBlock(g);
    expect(kind(g)).toBe('counter');
    useCounter(g, at(g, 'p2', 'hand', NF.p3000), g.leader('p2'));
    expect(pw(g, g.leader('p2'))).toBe(6000);
    expect(pw(g, s)).toBe(5000);
  });

  it('QA-OP06 Q4: [On Block] copies the attacking Leader\'s power with DON!! (8000), and Counters on Shuraiya still add', () => {
    const g = pos(
      { characters: [SHU], hand: [NF.p3000] },
      { leader: { card: LEADER.luffy, don: 3 } as never },
      'p2',
    );
    // p2's Leader has 3 DON!!: 5000 + 3000 = 8000.
    attack(g, g.leader('p2'), g.leader('p1'));
    const s = at(g, 'p1', 'characters', SHU);
    expect(blockers(g)).toEqual([s]);
    act(g, { type: 'block', blocker: s });
    run(g, { who: 'p1', max: 3 });
    expect(pw(g, s)).toBe(8000);
    expect(kind(g)).toBe('counter');
    useCounter(g, at(g, 'p1', 'hand', NF.p3000), s);
    expect(pw(g, s)).toBe(9000);
  });

  it('the new base power lasts until the start of my next turn, then it is 4000 again', () => {
    const g = pos({ characters: [SHU] }, { leader: LEADER.newgate });
    const s = at(g, 'p1', 'characters', SHU);
    attack(g, s, g.leader('p2'));
    run(g, { max: 3 });
    endBattle(g);
    endTurn(g);
    expect(g.decider).toBe('p2');
    expect(pw(g, s)).toBe(6000);
    endTurn(g);
    expect(g.decider).toBe('p1');
    expect(pw(g, s)).toBe(4000);
  });

  it('[On Block] power also ends at the start of my next turn', () => {
    const g = pos({ characters: [SHU], hand: [NF.p3000] }, { leader: LEADER.newgate }, 'p2');
    const s = at(g, 'p1', 'characters', SHU);
    attack(g, g.leader('p2'), g.leader('p1'));
    act(g, { type: 'block', blocker: s });
    run(g, { who: 'p1', max: 3 });
    expect(pw(g, s)).toBe(6000);
    // 6000 against 6000 would K.O. it (the attacker wins ties): a Counter keeps it alive.
    useCounter(g, at(g, 'p1', 'hand', NF.p3000), s);
    endBattle(g);
    expect(pw(g, s)).toBe(6000);
    endTurn(g);
    expect(g.decider).toBe('p1');
    expect(pw(g, s)).toBe(4000);
  });

  it('only a Leader power counts: a stronger opposing Character does not change the result', () => {
    const g = pos({ characters: [SHU] }, { characters: [NF.p10000] });
    const s = at(g, 'p1', 'characters', SHU);
    attack(g, s, g.leader('p2'));
    run(g, { max: 3 });
    expect(pw(g, s)).toBe(5000);
  });

  it('it can copy the Leader and win the battle it would otherwise lose (tie goes to the attacker)', () => {
    const g = pos({ characters: [SHU] }, { life: [NF.mohji, NF.mohji, NF.mohji] });
    const s = at(g, 'p1', 'characters', SHU);
    attack(g, s, g.leader('p2'));
    run(g, { max: 3 });
    endBattle(g);
    expect(g.zone('p2', 'life')).toHaveLength(2);
  });
});
