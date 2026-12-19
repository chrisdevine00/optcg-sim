/**
 * OP02-023 You May Be a Fool...but I Still Love You (Red Event, cost 1, {The Four Emperors}/
 * {Whitebeard Pirates}).
 * "[Main] If you have 3 or less Life cards, you cannot add Life cards to your hand using your own
 * effects during this turn."
 * "[Trigger] Up to 1 of your Leader gains +1000 power during this turn."
 * Q&A: "3 or less" is the Life count you have now (Q12); once this [Main] has resolved you cannot
 * pay a "You may add 1 card from the top of your Life cards to your hand:" cost this turn (Q13);
 * with 4 or more Life you can still activate it but nothing happens (Q14).
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  canActivate,
  canCounterWith,
  activate,
  choose,
  chooseNone,
  kind,
  N,
  p2AttacksLeader,
  passBlock,
  playFromHand,
  pos,
  WB2,
  don,
} from './helpers-op02-ind-g2.ts';

const E = 'OP02-023';
const lifeOf = (n: number) => Array.from({ length: n }, () => N.c1);

/** p1 with Custard on the field (its [Activate:Main] costs "add 1 Life card to hand"). */
const withCustard = (life: number, extra: object = {}) =>
  pos({ hand: [E], characters: [WB2.custard, N.c2], life: lifeOf(life), ...extra }, {});

describe('OP02-023 You May Be a Fool...but I Still Love You', () => {
  it('control: before the Event is played, a "add 1 Life card to hand" cost can be paid', () => {
    const g = withCustard(3);
    expect(canActivate(g, at(g, 'p1', 'characters', WB2.custard))).toBe(true);
  });

  it('Q13: with 3 Life, after playing it a "You may add 1 card from the top of your Life cards to your hand:" cost cannot be paid this turn', () => {
    const g = withCustard(3);
    playFromHand(g, E);
    if (kind(g) === 'choose') chooseNone(g);
    const custard = at(g, 'p1', 'characters', WB2.custard);
    const lifeBefore = g.zone('p1', 'life').length;
    let paid = false;
    if (canActivate(g, custard)) {
      activate(g, custard);
      if (kind(g) === 'choose') chooseNone(g);
      paid = g.zone('p1', 'life').length < lifeBefore;
    }
    expect(paid).toBe(false);
    expect(g.zone('p1', 'life')).toHaveLength(3);
    expect(g.zone('p1', 'hand').map((c) => c.card)).not.toContain(N.c1);
  });

  it('with 2 Life ("3 or less" includes fewer than 3) the lock also applies', () => {
    const g = withCustard(2);
    playFromHand(g, E);
    expect(canActivate(g, at(g, 'p1', 'characters', WB2.custard))).toBe(false);
    expect(g.zone('p1', 'life')).toHaveLength(2);
  });

  it('Q14: with 4 Life it can be played but nothing happens: the Life-to-hand cost can still be paid', () => {
    const g = withCustard(4);
    playFromHand(g, E);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([E]);
    const custard = at(g, 'p1', 'characters', WB2.custard);
    expect(canActivate(g, custard)).toBe(true);
    activate(g, custard);
    chooseNone(g);
    expect(g.zone('p1', 'life')).toHaveLength(3);
  });

  it('the Life count is checked as the Event resolves: with exactly 4 Life no lock even though one Life card could later be lost', () => {
    const g = withCustard(4);
    playFromHand(g, E);
    expect(don(g, 'p1')).toEqual({ active: 9, rested: 1 });
    expect(canActivate(g, at(g, 'p1', 'characters', WB2.custard))).toBe(true);
  });

  it('the lock lasts only during this turn: next turn the Life-to-hand cost can be paid again', () => {
    const g = withCustard(3);
    playFromHand(g, E);
    act(g, { type: 'endTurn' });
    // p2's turn: nothing to do, end it
    act(g, { type: 'endTurn' });
    expect(g.decider).toBe('p1');
    expect(canActivate(g, at(g, 'p1', 'characters', WB2.custard))).toBe(true);
  });

  it('is a [Main] Event: cannot be used from hand in the Counter Step', () => {
    const g = pos({ hand: [E] }, { characters: [N.c5] }, 'p2');
    p2AttacksLeader(g, N.c5);
    passBlock(g);
    expect(canCounterWith(g, at(g, 'p1', 'hand', E))).toBe(false);
  });

  it('[Trigger]: your Leader gains +1000 power during this turn', () => {
    const g = pos({ life: [E, N.c1, N.c1] }, { characters: [N.c3] }, 'p2');
    p2AttacksLeader(g, N.c3);
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    if (kind(g) === 'choose') choose(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it('[Trigger]: declining it leaves the Leader at its printed power', () => {
    const g = pos({ life: [E, N.c1, N.c1] }, { characters: [N.c3] }, 'p2');
    p2AttacksLeader(g, N.c3);
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: false });
    expect(g.power(g.leader('p1'))).toBe(5000);
  });
});
