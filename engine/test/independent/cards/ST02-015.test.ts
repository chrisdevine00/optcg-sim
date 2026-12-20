/**
 * ST02-015 Scalpel (Event, Green, cost 1, {Heart Pirates}/{Supernovas}).
 * "[Counter] Up to 1 of your Leader or Character cards gains +2000 power during this battle. Then,
 * set up to 1 of your DON!! cards as active. [Trigger] Set up to 2 of your DON!! cards as active."
 * Official Q&A (ledger Q34, Q35): the [Trigger] works with too few rested DON!! (sets 0 or 1);
 * the [Counter] may set no DON!! card.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  activeDon,
  at,
  attack,
  canFinish,
  chooseIfAsked,
  chooseNone,
  finishCounter,
  kind,
  passBlock,
  pos,
  restedDon,
  settleChooses,
  toCounterStep,
  useCounter,
  VN,
} from './helpers-st0109-ind-g2.ts';

const U = 'ST02-015';

/** p2 attacks p1's Leader (5000) with a 6000 Character; p1 holds Scalpel, 4 active and 5 rested DON!!. */
function counterStep() {
  const g = pos(
    { hand: [U], life: [VN.c1, VN.c1, VN.c1], costArea: { active: 4, rested: 5 } },
    { characters: [VN.c4] },
    'p2',
  );
  toCounterStep(g, VN.c4, g.leader('p1'));
  return g;
}

/** Use Scalpel on p1's Leader, stopping at the "set DON!! active" choice (if the engine asks). */
function useOnLeader(g: ReturnType<typeof counterStep>) {
  useCounter(g, g.find('p1', 'hand', U), g.leader('p1'));
  chooseIfAsked(g, [g.leader('p1')]);
}

describe('ST02-015 Scalpel', () => {
  it('[Counter] +2000: my 5000 Leader becomes 7000 and survives a 6000 attack', () => {
    const g = counterStep();
    useOnLeader(g);
    expect(g.power(g.leader('p1'))).toBe(7000);
    settleChooses(g);
    finishCounter(g);
    expect(g.life('p1')).toBe(3);
  });

  it('without the Counter the same 6000 attack takes a Life card', () => {
    const g = counterStep();
    finishCounter(g);
    expect(g.life('p1')).toBe(2);
  });

  it('can be used on a Character that is being attacked', () => {
    const g = pos(
      {
        hand: [U],
        characters: [{ card: VN.c3, rested: true }],
        costArea: { active: 4, rested: 5 },
      },
      { characters: [VN.c4] },
      'p2',
    );
    attack(g, at(g, 'p2', 'characters', VN.c4), at(g, 'p1', 'characters', VN.c3));
    passBlock(g);
    useCounter(g, g.find('p1', 'hand', U), at(g, 'p1', 'characters', VN.c3));
    chooseIfAsked(g, [at(g, 'p1', 'characters', VN.c3)]);
    expect(g.power(at(g, 'p1', 'characters', VN.c3))).toBe(7000);
    settleChooses(g);
    finishCounter(g);
    expect(g.zone('p1', 'characters')).toHaveLength(1);
  });

  it('the cost of 1 is paid, then 1 DON!! is set active: 4 active, 5 rested afterwards', () => {
    const g = counterStep();
    useOnLeader(g);
    settleChooses(g);
    expect(activeDon(g, 'p1')).toBe(4);
    expect(restedDon(g, 'p1')).toBe(5);
  });

  it('(Q35) setting DON!! active is optional: choosing none leaves the paid DON!! rested', () => {
    const g = counterStep();
    useOnLeader(g);
    if (kind(g) === 'choose' && canFinish(g)) chooseNone(g);
    expect(activeDon(g, 'p1')).toBe(3);
    expect(restedDon(g, 'p1')).toBe(6);
  });

  it('the +2000 lasts only during this battle', () => {
    const g = counterStep();
    useOnLeader(g);
    settleChooses(g);
    finishCounter(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('[Trigger]: sets up to 2 DON!! cards as active (3 active, 6 rested -> 5 active, 4 rested)', () => {
    const g = pos(
      { life: [U, VN.c1, VN.c1], costArea: { active: 3, rested: 6 } },
      { characters: [VN.c4] },
      'p2',
    );
    toCounterStep(g, VN.c4, g.leader('p1'));
    act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    settleChooses(g);
    expect(activeDon(g, 'p1')).toBe(5);
    expect(restedDon(g, 'p1')).toBe(4);
  });

  it('(Q34) [Trigger] with only 1 rested DON!! sets that 1 and nothing more happens', () => {
    const g = pos(
      { life: [U, VN.c1, VN.c1], costArea: { active: 8, rested: 1 } },
      { characters: [VN.c4] },
      'p2',
    );
    toCounterStep(g, VN.c4, g.leader('p1'));
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    settleChooses(g);
    expect(activeDon(g, 'p1')).toBe(9);
    expect(restedDon(g, 'p1')).toBe(0);
  });

  it('[Trigger] may be declined: DON!! stay rested and Scalpel goes to my hand', () => {
    const g = pos(
      { life: [U, VN.c1, VN.c1], costArea: { active: 3, rested: 6 } },
      { characters: [VN.c4] },
      'p2',
    );
    toCounterStep(g, VN.c4, g.leader('p1'));
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: false });
    expect(activeDon(g, 'p1')).toBe(3);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([U]);
  });
});
