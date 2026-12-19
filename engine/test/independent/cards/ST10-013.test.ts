/**
 * ST10-013 Eustass"Captain"Kid (Character, Purple, cost 7, 8000, no Counter, {Kid Pirates}).
 * "[On Play] / [When Attacking] DON!! -1: Up to 1 of your Leader gains +1000 power until the start of
 *  your next turn."
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  at,
  atMain,
  choose,
  chooseNone,
  choices,
  decline,
  don,
  endBattle,
  endTurn,
  kind,
  payDon,
  playFromHand,
  pos,
  VN,
} from './helpers-st10-14-ind-g1.ts';
import { attack } from '../helpers.ts';

const U = 'ST10-013';

describe('ST10-013 Eustass"Captain"Kid', () => {
  it('[On Play] DON!! -1: my Leader gains +1000 power (5000 to 6000) and 1 DON!! goes back to the DON!! deck', () => {
    const g = pos({ hand: [U] }, {});
    playFromHand(g, U);
    expect(kind(g)).toBe('optional');
    accept(g);
    payDon(g, 1);
    choose(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(6000);
    expect(don(g, 'p1').deck).toBe(1);
  });

  it("the only target offered is my Leader: not my Characters, not the opponent's Leader", () => {
    const g = pos({ hand: [U], characters: [VN.c3] }, { characters: [VN.c3] });
    playFromHand(g, U);
    accept(g);
    payDon(g, 1);
    expect(choices(g)).toEqual([g.leader('p1')]);
  });

  it('"up to 1": may choose nothing (the DON!! was still returned)', () => {
    const g = pos({ hand: [U] }, {});
    playFromHand(g, U);
    accept(g);
    payDon(g, 1);
    chooseNone(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(don(g, 'p1').deck).toBe(1);
  });

  it('declining the optional DON!! -1: no power, no DON!! returned', () => {
    const g = pos({ hand: [U] }, {});
    playFromHand(g, U);
    const before = don(g, 'p1');
    decline(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(don(g, 'p1').deck).toBe(before.deck);
    expect(atMain(g, 'p1')).toBe(true);
  });

  it("the +1000 lasts through the opponent's turn", () => {
    const g = pos({ hand: [U] }, {});
    playFromHand(g, U);
    accept(g);
    payDon(g, 1);
    choose(g, [g.leader('p1')]);
    endTurn(g);
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it('the +1000 ends at the start of my next turn', () => {
    const g = pos({ hand: [U] }, {});
    playFromHand(g, U);
    accept(g);
    payDon(g, 1);
    choose(g, [g.leader('p1')]);
    endTurn(g);
    endTurn(g);
    expect(atMain(g, 'p1')).toBe(true);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('[When Attacking] DON!! -1: my Leader gains +1000 power', () => {
    const g = pos({ characters: [U] }, {});
    attack(g, at(g, 'p1', 'characters', U), g.leader('p2'));
    accept(g);
    payDon(g, 1);
    choose(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(6000);
    expect(kind(g)).toBe('block');
    endBattle(g);
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it('[When Attacking] declining the cost: no bonus', () => {
    const g = pos({ characters: [U] }, {});
    attack(g, at(g, 'p1', 'characters', U), g.leader('p2'));
    decline(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(kind(g)).toBe('block');
  });

  it('with no DON!! on the field the cost cannot be paid: no bonus', () => {
    const g = pos({ characters: [U], costArea: { active: 0, rested: 0 } }, {});
    attack(g, at(g, 'p1', 'characters', U), g.leader('p2'));
    if (kind(g) === 'optional') {
      expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
      decline(g);
    }
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('the Leader bonus counts in battle: a 5000 attacker no longer damages my 6000 Leader', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c3] });
    playFromHand(g, U);
    accept(g);
    payDon(g, 1);
    choose(g, [g.leader('p1')]);
    endTurn(g);
    attack(g, at(g, 'p2', 'characters', VN.c3), g.leader('p1'));
    endBattle(g);
    expect(g.life('p1')).toBe(3);
  });
});
