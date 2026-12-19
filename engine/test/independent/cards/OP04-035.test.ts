/**
 * OP04-035 Spiderweb (Green Event, cost 2, {Donquixote Pirates}/{The Seven Warlords of the Sea}).
 * "[Counter] Up to 1 of your Leader or Character cards gains +4000 power during this battle.
 * Then, set up to 1 of your Characters as active."
 * "[Trigger] Up to 1 of your Leader gains +2000 power during this turn."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  canCounterWith,
  choose,
  chooseNone,
  decision,
  don,
  finishBattle,
  isRested,
  kind,
  offeredIds,
  p2AttacksLeader,
  passBlock,
  pos,
  rested,
  S,
  useCounter,
  blockers,
} from './helpers-op04-ind-g2.ts';

const W = 'OP04-035';

/** p2's c5 (7000) attacks p1's Leader; p1 is in the Counter Step holding Spiderweb. */
function counterStep(p1: object = {}) {
  const g = pos({ hand: [W], ...p1 }, { characters: [S.c5] }, 'p2');
  p2AttacksLeader(g, S.c5);
  passBlock(g);
  return g;
}

describe('OP04-035 Spiderweb', () => {
  it('[Counter]: +4000 on the Leader this battle (5000 -> 9000) stops a 7000 attack; costs 2', () => {
    const g = counterStep();
    useCounter(g, at(g, 'p1', 'hand', W), g.leader('p1'));
    choose(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(9000);
    expect(don(g, 'p1')).toEqual({ active: 8, rested: 2 });
    act(g, { type: 'endCounter' });
    expect(g.zone('p1', 'life')).toHaveLength(3);
  });

  it('the +4000 lasts only during the battle: the Leader is back to 5000 afterwards', () => {
    const g = counterStep();
    useCounter(g, at(g, 'p1', 'hand', W), g.leader('p1'));
    choose(g, [g.leader('p1')]);
    finishBattle(g);
    expect(g.decider).toBe('p2');
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('can boost a Character instead: a rested 5000 Character under a 7000 attack survives at 9000', () => {
    const g = pos({ hand: [W], characters: [rested(S.c3)] }, { characters: [S.c5] }, 'p2');
    attack7(g, S.c3);
    useCounter(g, at(g, 'p1', 'hand', W), at(g, 'p1', 'characters', S.c3));
    choose(g, [at(g, 'p1', 'characters', S.c3)]);
    chooseNone(g);
    finishBattle(g);
    expect(g.zone('p1', 'characters')).toHaveLength(1);
  });

  it('then sets up to 1 of your Characters active (rested Character becomes active)', () => {
    const g = pos({ hand: [W], characters: [rested(S.c3)] }, { characters: [S.c5] }, 'p2');
    p2AttacksLeader(g, S.c5);
    passBlock(g);
    useCounter(g, at(g, 'p1', 'hand', W), g.leader('p1'));
    choose(g, [g.leader('p1')]);
    expect(offeredIds(g)).toEqual([S.c3]);
    choose(g, [at(g, 'p1', 'characters', S.c3)]);
    expect(isRested(g, at(g, 'p1', 'characters', S.c3))).toBe(false);
  });

  it('"up to 1": may set nothing active', () => {
    const g = pos({ hand: [W], characters: [rested(S.c3)] }, { characters: [S.c5] }, 'p2');
    p2AttacksLeader(g, S.c5);
    passBlock(g);
    useCounter(g, at(g, 'p1', 'hand', W), g.leader('p1'));
    choose(g, [g.leader('p1')]);
    chooseNone(g);
    expect(isRested(g, at(g, 'p1', 'characters', S.c3))).toBe(true);
  });

  it('Q&A: setting the attacked Character active does not nullify the attack (it is still K.O.’d)', () => {
    const g = pos({ hand: [W], characters: [rested(S.c3)] }, { characters: [S.c5] }, 'p2');
    attack7(g, S.c3);
    useCounter(g, at(g, 'p1', 'hand', W), g.leader('p1'));
    choose(g, [g.leader('p1')]);
    choose(g, [at(g, 'p1', 'characters', S.c3)]);
    finishBattle(g);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });

  it('Q&A: a [Blocker] set active by it cannot block in this battle (Block Step is over)', () => {
    const g = pos({ hand: [W], characters: [rested('OP04-028')] }, { characters: [S.c5] }, 'p2');
    p2AttacksLeader(g, S.c5);
    passBlock(g);
    useCounter(g, at(g, 'p1', 'hand', W), g.leader('p1'));
    choose(g, [g.leader('p1')]);
    choose(g, [at(g, 'p1', 'characters', 'OP04-028')]);
    expect(isRested(g, at(g, 'p1', 'characters', 'OP04-028'))).toBe(false);
    act(g, { type: 'endCounter' });
    expect(decision(g)?.kind).not.toBe('block');
    expect(blockers(g)).toEqual([]);
  });

  it('Q&A: cannot be activated from hand in the Main Phase; and needs 2 active DON!! in the Counter Step', () => {
    const g = pos({ hand: [W] }, {});
    const w = at(g, 'p1', 'hand', W);
    expect(g.legal().some((a) => a.type === 'activate' && a.card === w)).toBe(false);
    expect(g.legal().some((a) => a.type === 'playCard' && a.card === w)).toBe(false);
    const g2 = counterStep({ costArea: { active: 1, rested: 9 } });
    expect(canCounterWith(g2, at(g2, 'p1', 'hand', W))).toBe(false);
    void kind;
  });

  it('[Trigger]: the Leader gains +2000 power during this turn', () => {
    const g = pos({ life: [W, S.c1, S.c1], hand: [] }, { characters: [S.c5] }, 'p2');
    p2AttacksLeader(g, S.c5);
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    if (decision(g)?.kind === 'choose') choose(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(7000);
  });
});

/** p2's c5 attacks p1's Character `target` (must be rested), stops at the Block Step. */
function attack7(g: ReturnType<typeof pos>, target: string) {
  act(g, {
    type: 'attack',
    attacker: at(g, 'p2', 'characters', S.c5),
    target: at(g, 'p1', 'characters', target),
  });
  passBlock(g);
}
