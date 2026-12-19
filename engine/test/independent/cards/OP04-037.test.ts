/**
 * OP04-037 Flapping Thread (Green Event, cost 2, {Donquixote Pirates}/{The Seven Warlords of the Sea}).
 * "[Counter] If your Leader has the [Donquixote Pirates] type, up to 1 of your Leader or Character
 * cards gains +2000 power during this turn."
 * "[Trigger] K.O. up to 1 of your opponent's rested Characters with a cost of 4 or less."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  canCounterWith,
  choose,
  chooseIfAsked,
  chooseNone,
  decision,
  DPL,
  don,
  finishBattle,
  kind,
  offeredIds,
  p2AttacksLeader,
  passBlock,
  pos,
  rested,
  S,
  useCounter,
} from './helpers-op04-ind-g2.ts';

const T = 'OP04-037';

/** p2's c4 (6000) attacks p1's Leader; p1 is in the Counter Step with Flapping Thread. */
function counterStep(p1: object = {}) {
  const g = pos({ leader: DPL.dp, hand: [T], ...p1 }, { characters: [S.c4, S.c3] }, 'p2');
  p2AttacksLeader(g, S.c4);
  passBlock(g);
  return g;
}

describe('OP04-037 Flapping Thread', () => {
  it('[Counter] with a {Donquixote Pirates} Leader: Leader +2000 (5000 -> 7000) beats a 6000 attacker; costs 2', () => {
    const g = counterStep();
    useCounter(g, at(g, 'p1', 'hand', T), g.leader('p1'));
    chooseIfAsked(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(7000);
    expect(don(g, 'p1')).toEqual({ active: 8, rested: 2 });
    act(g, { type: 'endCounter' });
    expect(g.zone('p1', 'life')).toHaveLength(3);
  });

  it('the boost lasts the whole TURN, not just the battle: still 7000 afterwards and vs the next attacker', () => {
    const g = counterStep();
    useCounter(g, at(g, 'p1', 'hand', T), g.leader('p1'));
    chooseIfAsked(g, [g.leader('p1')]);
    finishBattle(g);
    expect(g.power(g.leader('p1'))).toBe(7000);
    p2AttacksLeader(g, S.c3); // 5000 < 7000
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(g.zone('p1', 'life')).toHaveLength(3);
  });

  it('without a {Donquixote Pirates} Leader there is no boost (the cost is still paid)', () => {
    const g = counterStep({ leader: DPL.notDp });
    useCounter(g, at(g, 'p1', 'hand', T), g.leader('p1'));
    chooseIfAsked(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(don(g, 'p1')).toEqual({ active: 8, rested: 2 });
  });

  it('can target a Character: a rested 5000 Character survives a 6000 attacker at 7000', () => {
    const g = pos(
      { leader: DPL.dp, hand: [T], characters: [rested(S.c3)] },
      { characters: [S.c4] },
      'p2',
    );
    act(g, {
      type: 'attack',
      attacker: at(g, 'p2', 'characters', S.c4),
      target: at(g, 'p1', 'characters', S.c3),
    });
    passBlock(g);
    useCounter(g, at(g, 'p1', 'hand', T), at(g, 'p1', 'characters', S.c3));
    choose(g, [at(g, 'p1', 'characters', S.c3)]);
    expect(g.power(at(g, 'p1', 'characters', S.c3))).toBe(7000);
    finishBattle(g);
    expect(g.zone('p1', 'characters')).toHaveLength(1);
  });

  it('offers the Leader and own Characters only (not the opponent’s)', () => {
    const g = pos({ leader: DPL.dp, hand: [T], characters: [S.c1] }, { characters: [S.c4] }, 'p2');
    p2AttacksLeader(g, S.c4);
    passBlock(g);
    useCounter(g, at(g, 'p1', 'hand', T), g.leader('p1'));
    expect(offeredIds(g)).toEqual([DPL.dp, S.c1].sort());
  });

  it('"up to 1": may choose nobody', () => {
    const g = pos({ leader: DPL.dp, hand: [T], characters: [S.c1] }, { characters: [S.c4] }, 'p2');
    p2AttacksLeader(g, S.c4);
    passBlock(g);
    useCounter(g, at(g, 'p1', 'hand', T), g.leader('p1'));
    chooseNone(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('cannot be used as a Counter with fewer than 2 active DON!!', () => {
    const g = counterStep({ costArea: { active: 1, rested: 9 } });
    expect(canCounterWith(g, at(g, 'p1', 'hand', T))).toBe(false);
  });

  it('[Trigger]: K.O.s a rested opposing Character with cost 4 or less (cost 5 and active ones not offered)', () => {
    const g = pos(
      { life: [T, S.c1, S.c1] },
      { characters: [S.c6, rested(S.c4), rested(S.c5), S.c3] },
      'p2',
    );
    p2AttacksLeader(g, S.c6);
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    expect(offeredIds(g)).toEqual([S.c4]);
    choose(g, [at(g, 'p2', 'characters', S.c4)]);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([S.c4]);
    expect(g.zone('p2', 'characters')).toHaveLength(3);
  });

  it('[Trigger] "up to 1": may K.O. nothing', () => {
    const g = pos({ life: [T, S.c1, S.c1] }, { characters: [S.c6, rested(S.c4)] }, 'p2');
    p2AttacksLeader(g, S.c6);
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    chooseNone(g);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
    expect(decision(g)?.kind).toBe('main');
  });
});
