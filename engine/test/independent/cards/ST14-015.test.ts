/**
 * ST14-015 Gum-Gum Diable Three-Swords Style Mouten Jet Six Hundred Pound Phoenix Cannon (Black Event, cost 2).
 * "[Main] Up to 1 of your Leader or Character cards gains +3000 power during this turn. Then, if you
 *  have a Character with a cost of 8 or more, K.O. up to 1 of your opponent's Characters with a cost
 *  of 2 or less."
 * "[Trigger] If you have a Character with a cost of 8 or more, K.O. up to 1 of your opponent's
 *  Characters with a cost of 5 or less."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  chars,
  chooseNone,
  closeEmpty,
  don,
  endTurn,
  hitLeader,
  idle,
  kind,
  LDR,
  mk,
  offeredCards,
  pick,
  playFromHand,
  S,
  SH,
  trash,
  VN,
} from './helpers-st10-14-ind-g2.ts';

const EV = 'ST14-015';
const main = (mine: string[], opp: string[]) => {
  const g = mk({ leader: LDR.black, hand: [EV], characters: mine }, { characters: opp });
  playFromHand(g, EV);
  return g;
};

describe('ST14-015 Gum-Gum Diable ... Phoenix Cannon', () => {
  it('[Main]: the chosen Leader gets +3000 power this turn and the Event goes to the trash', () => {
    const g = main([], [S.c2]);
    pick(g, g.leader('p1'));
    expect(g.power(g.leader('p1'))).toBe(8000);
    expect(trash(g, 'p1')).toEqual([EV]);
    expect(don(g, 'p1').rested).toBe(2);
  });

  it('[Main]: can boost a Character instead (cost 8 Character 9000 -> 12000)', () => {
    const g = main([SH.c8], [S.c2]);
    pick(g, at(g, 'p1', 'characters', SH.c8));
    expect(g.power(at(g, 'p1', 'characters', SH.c8))).toBe(12000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('with an 8-cost Character: K.O.s an opponent Character with cost 2 or less', () => {
    const g = main([SH.c8], [S.c2, S.c3]);
    pick(g, g.leader('p1'));
    expect(offeredCards(g)).toEqual([S.c2]);
    pick(g, at(g, 'p2', 'characters', S.c2));
    expect(chars(g, 'p2')).toEqual([S.c3]);
    expect(trash(g, 'p2')).toEqual([S.c2]);
  });

  it('cost 2 is the boundary: a cost-3 Character is not offered', () => {
    const g = main([SH.c8], [S.c3]);
    pick(g, g.leader('p1'));
    closeEmpty(g);
    expect(chars(g, 'p2')).toEqual([S.c3]);
  });

  it('without an 8-cost Character (7-cost) only the power boost happens', () => {
    const g = main([SH.c7], [S.c2]);
    pick(g, g.leader('p1'));
    closeEmpty(g);
    expect(g.power(g.leader('p1'))).toBe(8000);
    expect(chars(g, 'p2')).toEqual([S.c2]);
    expect(idle(g)).toBe(true);
  });

  it('"up to 1": the K.O. may be skipped', () => {
    const g = main([SH.c8], [S.c2]);
    pick(g, g.leader('p1'));
    chooseNone(g);
    expect(chars(g, 'p2')).toEqual([S.c2]);
  });

  it('the power boost lasts the whole turn', () => {
    const g = main([], []);
    pick(g, g.leader('p1'));
    expect(g.power(g.leader('p1'))).toBe(8000);
    expect(idle(g)).toBe(true);
    expect(g.power(g.leader('p1'))).toBe(8000);
  });

  it('the boost ends with the turn: Leader is back to 5000 during the opponent turn', () => {
    const g = main([], []);
    pick(g, g.leader('p1'));
    endTurn(g);
    expect(kind(g)).toBe('main');
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('"up to 1": the boost may be skipped, and the K.O. still follows', () => {
    const g = main([SH.c8], [S.c2]);
    chooseNone(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    pick(g, at(g, 'p2', 'characters', S.c2));
    expect(chars(g, 'p2')).toEqual([]);
  });

  const trig = (mine: string[], opp: string[]) => {
    const g = mk(
      { leader: LDR.black, life: [EV, VN.mohji, VN.mohji], characters: mine },
      { characters: [S.c6, ...opp] },
      'p2',
    );
    hitLeader(g, at(g, 'p2', 'characters', S.c6));
    return g;
  };

  it('[Trigger] with an 8-cost Character: K.O.s an opponent Character with cost 5 or less (not 6)', () => {
    const g = trig([SH.c8], [S.c5]);
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    expect(offeredCards(g)).toEqual([S.c5]);
    pick(g, at(g, 'p2', 'characters', S.c5));
    expect(chars(g, 'p2')).toEqual([S.c6]);
  });

  it("[Trigger] without an 8-cost Character: nothing is K.O.'d", () => {
    const g = trig([SH.c7], [S.c5]);
    act(g, { type: 'trigger', activate: true });
    closeEmpty(g);
    expect(chars(g, 'p2')).toHaveLength(2);
  });

  it('[Trigger] has no power boost clause and no cost: no DON!! rested', () => {
    const g = trig([SH.c8], [S.c5]);
    act(g, { type: 'trigger', activate: true });
    pick(g, at(g, 'p2', 'characters', S.c5));
    expect(don(g, 'p1').rested).toBe(0);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });
});
