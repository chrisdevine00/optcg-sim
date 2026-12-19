/**
 * ST14-007 Nico Robin (Black Character, cost 6, 7000, Counter +1000, {Straw Hat Crew}).
 * "[On Play] / [When Attacking] If you have a Character with a cost of 8 or more, give up to 1 of your
 *  opponent's Characters -5 cost during this turn."
 * Official Q&A: if Robin herself has cost 8 or more, the effect can be used.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  activate,
  at,
  attack,
  chooseNone,
  closeEmpty,
  costOf,
  endTurn,
  kind,
  LDR,
  mk,
  offeredCards,
  pick,
  playFromHand,
  S,
  SH,
  idle,
} from './helpers-st10-14-ind-g2.ts';

const R = 'ST14-007';
const onPlay = (mine: string[], opp: string[]) => {
  const g = mk({ leader: LDR.black, hand: [R], characters: mine }, { characters: opp });
  playFromHand(g, R);
  return g;
};
const onAttack = (mine: string[], opp: string[]) => {
  const g = mk({ leader: LDR.black, characters: [R, ...mine] }, { characters: opp });
  attack(g, at(g, 'p1', 'characters', R), g.leader('p2'));
  return g;
};

describe('ST14-007 Nico Robin', () => {
  it('[On Play]: with an 8-cost Character, the chosen opponent Character gets -5 cost', () => {
    const g = onPlay([SH.c8], [S.c7]);
    pick(g, at(g, 'p2', 'characters', S.c7));
    expect(costOf(g, at(g, 'p2', 'characters', S.c7))).toBe(2);
  });

  it('[When Attacking]: the same effect, with no DON!! needed', () => {
    const g = onAttack([SH.c8], [S.c7]);
    expect(kind(g)).toBe('choose');
    pick(g, at(g, 'p2', 'characters', S.c7));
    expect(costOf(g, at(g, 'p2', 'characters', S.c7))).toBe(2);
  });

  it('[On Play]: without an 8-cost Character nothing happens (Robin is cost 6)', () => {
    const g = onPlay([SH.c7], [S.c7]);
    closeEmpty(g);
    expect(costOf(g, at(g, 'p2', 'characters', S.c7))).toBe(7);
    expect(idle(g)).toBe(true);
  });

  it('[When Attacking]: without an 8-cost Character nothing happens', () => {
    const g = onAttack([], [S.c7]);
    closeEmpty(g);
    expect(costOf(g, at(g, 'p2', 'characters', S.c7))).toBe(7);
    expect(kind(g)).toBe('block');
  });

  it('"up to 1": may choose nothing', () => {
    const g = onPlay([SH.c8], [S.c7]);
    chooseNone(g);
    expect(costOf(g, at(g, 'p2', 'characters', S.c7))).toBe(7);
  });

  it('only one opponent Character is reduced', () => {
    const g = onPlay([SH.c8], [S.c7, S.c6]);
    pick(g, at(g, 'p2', 'characters', S.c7));
    expect(costOf(g, at(g, 'p2', 'characters', S.c6))).toBe(6);
  });

  it('only opponent Characters are offered, not my own', () => {
    const g = onPlay([SH.c8], [S.c3]);
    expect(offeredCards(g)).toEqual([S.c3]);
  });

  it('the reduction cannot take a cost below 0 (a cost-3 Character ends at 0, not -2)', () => {
    const g = onPlay([SH.c8], [S.c3]);
    pick(g, at(g, 'p2', 'characters', S.c3));
    expect(costOf(g, at(g, 'p2', 'characters', S.c3))).toBe(0);
  });

  it('"during this turn": the cost is back to normal on the opponent\'s turn', () => {
    const g = onPlay([SH.c8], [S.c7]);
    pick(g, at(g, 'p2', 'characters', S.c7));
    endTurn(g);
    expect(kind(g)).toBe('main');
    expect(costOf(g, at(g, 'p2', 'characters', S.c7))).toBe(7);
    void act;
  });

  it('Q&A: Robin herself with cost 8 or more (6 +1 Leader +2 Jinbe) can use [When Attacking]', () => {
    const g = mk(
      { leader: { card: LDR.luffyB, don: 1 }, characters: [R, 'ST14-004'] },
      { characters: [S.c7] },
    );
    const robin = at(g, 'p1', 'characters', R);
    activate(g, at(g, 'p1', 'characters', 'ST14-004'));
    pick(g, robin);
    expect(costOf(g, robin)).toBe(9);
    attack(g, robin, g.leader('p2'));
    expect(kind(g)).toBe('choose');
    pick(g, at(g, 'p2', 'characters', S.c7));
    expect(costOf(g, at(g, 'p2', 'characters', S.c7))).toBe(2);
  });
});
