/**
 * OP02-071 Magellan (Leader, 5000, 5 Life, {Impel Down}, <Special>).
 * "[Your Turn] [Once Per Turn] When a DON!! card on the field is returned to your DON!! deck, this
 *  Leader gains +1000 power during this turn."
 * Official Q&A: if 2 DON!! are returned at the same time by DON!! -2, the Leader gains +1000.
 * Scenery: OP06-075 Count Battler (cost 2, [On Play] DON!! -1: rest up to 2 opposing Characters, cost 2 or less)
 * and OP02-120 Uta (cost 8, [On Play] DON!! -2: your Leader and Characters +1000 until your next turn)
 * return DON!!; vanilla Characters OP02-060 (V.c1), OP01-012 (V.c2).
 */
import { describe, expect, it } from 'vitest';
import {
  C,
  donOnField,
  drive,
  endTurn,
  mine,
  play,
  returnDon,
  SC,
  V,
} from './helpers-op02-ind-g5.ts';

const MAG = C.magellan;
const BATTLER = SC.battler;
const game = (p1: object = {}, p2: object = { characters: [V.c1] }) =>
  mine({ hand: [BATTLER], ...p1 }, p2, MAG);

describe('OP02-071 Magellan: [Your Turn] [Once Per Turn] DON!! returned to your DON!! deck: Leader +1000', () => {
  it('a DON!! -1 on your turn: the Leader is 6000', () => {
    const g = game();
    play(g, g.find('p1', 'hand', BATTLER));
    returnDon(g, 'costRested');
    drive(g, 'p1');
    expect(donOnField(g, 'p1')).toBe(9);
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it('control: with no DON!! returned the Leader stays 5000', () => {
    const g = game({ hand: [V.c1] });
    play(g, g.find('p1', 'hand', V.c1));
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('declining the DON!! -1 returns nothing: no bonus', () => {
    const g = game();
    play(g, g.find('p1', 'hand', BATTLER));
    returnDon(g, 'costRested', false);
    drive(g, 'p1');
    expect(donOnField(g, 'p1')).toBe(10);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('Q&A: 2 DON!! returned at the same time (DON!! -2) give +1000, not +2000 (Uta adds her own +1000: 7000)', () => {
    const g = game({ hand: [C.uta] });
    play(g, g.find('p1', 'hand', C.uta));
    returnDon(g, 'costRested');
    drive(g, 'p1');
    expect(donOnField(g, 'p1')).toBe(8);
    // Magellan +1000 once, Uta +1000 to the Leader.
    expect(g.power(g.leader('p1'))).toBe(7000);
  });

  it('[Once Per Turn]: a second DON!! return in the same turn adds nothing (6000, not 7000)', () => {
    const g = game({ hand: [BATTLER, BATTLER] });
    play(g, g.find('p1', 'hand', BATTLER));
    returnDon(g, 'costRested');
    drive(g, 'p1');
    expect(g.power(g.leader('p1'))).toBe(6000);
    play(g, g.find('p1', 'hand', BATTLER));
    returnDon(g, 'costRested');
    drive(g, 'p1');
    expect(donOnField(g, 'p1')).toBe(8);
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it("the bonus is for this turn only: 5000 on the opponent's turn", () => {
    const g = game();
    play(g, g.find('p1', 'hand', BATTLER));
    returnDon(g, 'costRested');
    drive(g, 'p1');
    endTurn(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('the bonus is a +1000 on the Leader only, not on Characters', () => {
    const g = game({ characters: [V.c1] });
    play(g, g.find('p1', 'hand', BATTLER));
    returnDon(g, 'costRested');
    drive(g, 'p1');
    expect(g.power(g.find('p1', 'characters', V.c1))).toBe(3000);
  });
});
