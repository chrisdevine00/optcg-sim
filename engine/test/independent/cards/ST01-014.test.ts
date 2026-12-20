/**
 * ST01-014 Guard Point (Red Event, cost 1, {Animal}/{Straw Hat Crew}).
 * "[Counter] Up to 1 of your Leader or Character cards gains +3000 power during this battle."
 * "[Trigger] Up to 1 of your Leader or Character cards gains +1000 power during this turn."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  atMain,
  canCounterWith,
  choices,
  choose,
  chooseIfAsked,
  chooseNone,
  decision,
  don,
  endTurn,
  kind,
  pos,
  theyHitLeader,
  useCounter,
  VN,
} from './helpers-st0109-ind-g1.ts';

const GP = 'ST01-014';

/** p2 (active) attacks p1's Leader with a 6000 Character; p1 is at the Counter Step. */
function atCounterStep(p1: Record<string, unknown> = {}) {
  const g = pos({ hand: [GP], characters: [VN.c3], ...p1 }, { characters: [VN.c4] }, 'p2');
  theyHitLeader(g, at(g, 'p2', 'characters', VN.c4));
  act(g, { type: 'block', blocker: null });
  return g;
}

describe('ST01-014 Guard Point', () => {
  it('[Counter]: Leader +3000 during the battle turns a 6000 hit on a 5000 Leader into no damage', () => {
    const g = atCounterStep();
    expect(kind(g)).toBe('counter');
    const gp = at(g, 'p1', 'hand', GP);
    expect(canCounterWith(g, gp)).toBe(true);
    useCounter(g, gp, g.leader('p1'));
    chooseIfAsked(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(8000);
    act(g, { type: 'endCounter' });
    expect(g.zone('p1', 'life')).toHaveLength(3);
    expect(atMain(g, 'p2')).toBe(true);
  });

  it('[Counter] costs 1 DON!!: it is rested and the Event goes to the trash', () => {
    const g = atCounterStep();
    const gp = at(g, 'p1', 'hand', GP);
    useCounter(g, gp, g.leader('p1'));
    chooseIfAsked(g, [g.leader('p1')]);
    expect(don(g, 'p1').rested).toBe(1);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toContain(GP);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
  });

  it('[Counter] may target one of my Characters instead (+3000 on that Character only)', () => {
    const g = atCounterStep();
    const marco = at(g, 'p1', 'characters', VN.c3);
    useCounter(g, at(g, 'p1', 'hand', GP), g.leader('p1'));
    if (kind(g) === 'choose') {
      expect(choices(g)).toContain(marco);
      choose(g, [marco]);
    }
    expect(g.power(marco)).toBe(8000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('[Counter] "during this battle": the +3000 is gone once the battle is over', () => {
    const g = atCounterStep();
    useCounter(g, at(g, 'p1', 'hand', GP), g.leader('p1'));
    chooseIfAsked(g, [g.leader('p1')]);
    act(g, { type: 'endCounter' });
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('[Counter] offers only my own Leader and Characters as targets', () => {
    const g = atCounterStep();
    useCounter(g, at(g, 'p1', 'hand', GP), g.leader('p1'));
    if (kind(g) === 'choose') {
      expect(choices(g).sort()).toEqual([g.leader('p1'), at(g, 'p1', 'characters', VN.c3)].sort());
      chooseNone(g);
    }
  });

  it('[Counter] cannot be used with no active DON!! (cost 1)', () => {
    const g = atCounterStep({ costArea: { active: 0, rested: 10 } });
    expect(kind(g)).toBe('counter');
    expect(canCounterWith(g, at(g, 'p1', 'hand', GP))).toBe(false);
  });

  it('[Trigger]: revealed from Life, activating gives my Leader +1000 for the turn', () => {
    const g = pos({ life: [GP, VN.mohji] }, { characters: [VN.c4] }, 'p2');
    theyHitLeader(g, at(g, 'p2', 'characters', VN.c4));
    act(g, { type: 'block', blocker: null });
    act(g, { type: 'endCounter' });
    expect(decision(g)?.kind).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    choose(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(6000);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toContain(GP);
  });

  it('[Trigger]: declining it adds the card to my hand and gives no bonus', () => {
    const g = pos({ life: [GP, VN.mohji] }, { characters: [VN.c4] }, 'p2');
    theyHitLeader(g, at(g, 'p2', 'characters', VN.c4));
    act(g, { type: 'block', blocker: null });
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: false });
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([GP]);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('[Trigger] "during this turn": the bonus is gone when my own turn starts', () => {
    const g = pos({ life: [GP, VN.mohji] }, { characters: [VN.c4] }, 'p2');
    theyHitLeader(g, at(g, 'p2', 'characters', VN.c4));
    act(g, { type: 'block', blocker: null });
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    choose(g, [g.leader('p1')]);
    endTurn(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });
});
