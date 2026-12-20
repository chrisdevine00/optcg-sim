/**
 * ST02-016 Repel (Event, Green, cost 2, {Kid Pirates}/{Supernovas}).
 * "[Counter] Up to 1 of your Leader or Character cards gains +4000 power during this battle. Then,
 * set up to 1 of your DON!! cards as active."  (No [Trigger].)
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  activeDon,
  at,
  attack,
  canCounterWith,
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

const U = 'ST02-016';

/** p2 attacks p1's Leader (5000) with an 8000 Character; p1 holds Repel, 4 active and 5 rested DON!!. */
function counterStep() {
  const g = pos(
    { hand: [U], life: [VN.c1, VN.c1, VN.c1], costArea: { active: 4, rested: 5 } },
    { characters: [VN.c6] },
    'p2',
  );
  toCounterStep(g, VN.c6, g.leader('p1'));
  return g;
}

function useOnLeader(g: ReturnType<typeof counterStep>) {
  useCounter(g, g.find('p1', 'hand', U), g.leader('p1'));
  chooseIfAsked(g, [g.leader('p1')]);
}

describe('ST02-016 Repel', () => {
  it('[Counter] +4000: my 5000 Leader becomes 9000 and survives an 8000 attack', () => {
    const g = counterStep();
    useOnLeader(g);
    expect(g.power(g.leader('p1'))).toBe(9000);
    settleChooses(g);
    finishCounter(g);
    expect(g.life('p1')).toBe(3);
  });

  it('without Repel the 8000 attack takes a Life card', () => {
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
      { characters: [VN.c6] },
      'p2',
    );
    attack(g, at(g, 'p2', 'characters', VN.c6), at(g, 'p1', 'characters', VN.c3));
    passBlock(g);
    useCounter(g, g.find('p1', 'hand', U), at(g, 'p1', 'characters', VN.c3));
    chooseIfAsked(g, [at(g, 'p1', 'characters', VN.c3)]);
    expect(g.power(at(g, 'p1', 'characters', VN.c3))).toBe(9000);
    settleChooses(g);
    finishCounter(g);
    expect(g.zone('p1', 'characters')).toHaveLength(1);
  });

  it('the cost of 2 is paid, then 1 DON!! is set active: 3 active, 6 rested afterwards', () => {
    const g = counterStep();
    useOnLeader(g);
    settleChooses(g);
    expect(activeDon(g, 'p1')).toBe(3);
    expect(restedDon(g, 'p1')).toBe(6);
  });

  it('setting DON!! active is optional: choosing none leaves 2 active, 7 rested', () => {
    const g = counterStep();
    useOnLeader(g);
    if (kind(g) === 'choose' && canFinish(g)) chooseNone(g);
    expect(activeDon(g, 'p1')).toBe(2);
    expect(restedDon(g, 'p1')).toBe(7);
  });

  it('the +4000 lasts only during this battle', () => {
    const g = counterStep();
    useOnLeader(g);
    settleChooses(g);
    finishCounter(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('cost 2: cannot be used with only 1 active DON!!', () => {
    const g = pos({ hand: [U], costArea: { active: 1, rested: 8 } }, { characters: [VN.c6] }, 'p2');
    toCounterStep(g, VN.c6, g.leader('p1'));
    expect(canCounterWith(g, g.find('p1', 'hand', U))).toBe(false);
  });

  it('has no [Trigger]: revealed from Life it cannot be activated and goes to hand', () => {
    const g = pos({ life: [U, VN.c1, VN.c1] }, { characters: [VN.c6] }, 'p2');
    toCounterStep(g, VN.c6, g.leader('p1'));
    act(g, { type: 'endCounter' });
    expect(g.legal().some((a) => a.type === 'trigger' && a.activate)).toBe(false);
    act(g, { type: 'trigger', activate: false });
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([U]);
  });

  it('[Counter] cannot be used in my own Main Phase', () => {
    const g = pos({ hand: [U] }, {});
    expect(g.legal().some((a) => a.type === 'activate' && a.card === g.find('p1', 'hand', U))).toBe(
      false,
    );
  });
});
