/**
 * ST10-016 Gum-Gum Kong Gatling (Event, Red, cost 5, {Straw Hat Crew}).
 * "[Main] K.O. up to 1 of your opponent's Characters with 7000 power or less.
 *  [Trigger] Up to 1 of your Leader gains +1000 power until the end of your next turn."
 * Official Q&A: the Trigger lasts until my next turn has become mine again and has concluded.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  atMain,
  chars,
  choose,
  chooseNone,
  choices,
  don,
  endBattle,
  endTurn,
  kind,
  playFromHand,
  pos,
  trash,
  VN,
} from './helpers-st10-14-ind-g1.ts';
import { attack, passBlock } from '../helpers.ts';

const U = 'ST10-016';

describe('ST10-016 Gum-Gum Kong Gatling', () => {
  it('[Main] K.O.s an opponent Character with 7000 power or less (the boundary) and costs 5 DON!!', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c5, VN.c3] });
    playFromHand(g, U);
    choose(g, [at(g, 'p2', 'characters', VN.c5)]);
    expect(chars(g, 'p2')).toEqual([VN.c3]);
    expect(trash(g, 'p2')).toEqual([VN.c5]);
    expect(don(g, 'p1').rested).toBe(5);
    expect(trash(g, 'p1')).toEqual([U]);
  });

  it('does not offer a Character with 8000 power', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c6, VN.c3] });
    playFromHand(g, U);
    expect(choices(g)).toEqual([at(g, 'p2', 'characters', VN.c3)]);
  });

  it('"up to 1": may K.O. nothing', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c3] });
    playFromHand(g, U);
    chooseNone(g);
    expect(chars(g, 'p2')).toEqual([VN.c3]);
  });

  it('only opponent Characters are offered', () => {
    const g = pos({ hand: [U], characters: [VN.c2] }, { characters: [VN.c3] });
    playFromHand(g, U);
    expect(choices(g)).toEqual([at(g, 'p2', 'characters', VN.c3)]);
  });

  it('cannot be played with fewer than 5 active DON!!', () => {
    const g = pos({ hand: [U], costArea: { active: 4, rested: 0 } }, { characters: [VN.c3] });
    expect(g.legal().some((a) => a.type === 'playCard' && a.card === at(g, 'p1', 'hand', U))).toBe(
      false,
    );
  });

  it('the [Main] has no Leader power boost: Leader stays 5000', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c3] });
    playFromHand(g, U);
    choose(g, [at(g, 'p2', 'characters', VN.c3)]);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  /** p2 attacks p1's Leader; the top Life card is the event; p1 activates its [Trigger]. */
  function triggered() {
    const g = pos({ life: [U, VN.mohji, VN.mohji] }, { characters: [VN.c3] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c3), g.leader('p1'));
    passBlock(g);
    for (let i = 0; i < 5 && kind(g) === 'counter'; i++) act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    return g;
  }

  it('[Trigger]: my Leader gains +1000 power (the attack that revealed it was already in progress)', () => {
    const g = triggered();
    if (kind(g) === 'choose') choose(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(6000);
    expect(g.life('p1')).toBe(2);
  });

  it("Q&A: [Trigger] lasts through the rest of the opponent's turn and my whole next turn", () => {
    const g = triggered();
    if (kind(g) === 'choose') choose(g, [g.leader('p1')]);
    endBattle(g);
    expect(g.power(g.leader('p1'))).toBe(6000);
    endTurn(g); // p2 ends their turn
    expect(atMain(g, 'p1')).toBe(true);
    expect(g.power(g.leader('p1'))).toBe(6000); // my next turn: still there
  });

  it('Q&A: [Trigger] ends once my next turn has concluded', () => {
    const g = triggered();
    if (kind(g) === 'choose') choose(g, [g.leader('p1')]);
    endBattle(g);
    endTurn(g);
    endTurn(g); // end my next turn
    expect(g.power(g.leader('p1'))).toBe(5000);
  });
});
