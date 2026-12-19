/**
 * OP01-002 Trafalgar Law (Leader, Green/Red, 5000, 4 Life).
 * "[Activate: Main] [Once Per Turn] (2): If you have 5 Characters, return 1 of your Characters to
 * the owner's hand. Then, play up to 1 Character with a cost of 5 or less from your hand that is
 * a different color than the returned Character."
 */
import { describe, expect, it } from 'vitest';
import {
  abilities,
  activate,
  board,
  canActivate,
  choiceCards,
  choose,
  chooseNone,
  don,
  hand,
  kind,
  myTurn,
  SG,
  side,
} from './helpers-op01-ind-g1.ts';

const five = [SG.red1, SG.red2, SG.red3, SG.red4, SG.red5];

function game(chars: string[], inHand: string[], active = 4) {
  return myTurn(
    side('OP01-002', SG.red1, {
      characters: chars,
      hand: inHand,
      costArea: { active, rested: 0 },
    }),
    side(SG.blueLeader, SG.blue1),
  );
}

describe('OP01-002 Law (Leader): [Activate: Main] return a Character, then play a different-colored one', () => {
  it('5 Characters: returns the chosen one to hand and plays a blue Character from hand', () => {
    const g = game(five, [SG.blue2]);
    activate(g, g.leader('p1'));
    choose(g, [g.find('p1', 'characters', SG.red3)]);
    choose(g, [g.find('p1', 'hand', SG.blue2)]);
    expect(board(g, 'p1').sort()).toEqual([SG.red1, SG.red2, SG.red4, SG.red5, SG.blue2].sort());
    expect(hand(g, 'p1')).toEqual([SG.red3]);
  });

  it('the cost is 2 DON!! rested, and the played Character costs nothing', () => {
    const g = game(five, [SG.blue5], 2);
    activate(g, g.leader('p1'));
    choose(g, [g.find('p1', 'characters', SG.red1)]);
    choose(g, [g.find('p1', 'hand', SG.blue5)]);
    expect(don(g, 'p1').active).toBe(0);
    expect(don(g, 'p1').rested).toBe(2);
    expect(board(g, 'p1')).toContain(SG.blue5);
  });

  it('with only 4 Characters nothing is returned or played', () => {
    const g = game(five.slice(0, 4), [SG.blue2]);
    if (canActivate(g, g.leader('p1'))) {
      activate(g, g.leader('p1'));
      if (kind(g) === 'choose') chooseNone(g);
    }
    expect(board(g, 'p1')).toHaveLength(4);
    expect(hand(g, 'p1')).toEqual([SG.blue2]);
  });

  it('a Character of the same color as the returned one cannot be played', () => {
    const g = game(five, [SG.red2, SG.blue2]);
    activate(g, g.leader('p1'));
    choose(g, [g.find('p1', 'characters', SG.red4)]);
    expect(choiceCards(g)).toEqual([SG.blue2]);
  });

  it('with only same-color Characters in hand, none is played (the returned one just goes to hand)', () => {
    const g = game(five, [SG.red2]);
    activate(g, g.leader('p1'));
    choose(g, [g.find('p1', 'characters', SG.red4)]);
    if (kind(g) === 'choose') chooseNone(g);
    expect(board(g, 'p1')).toHaveLength(4);
    expect(hand(g, 'p1').sort()).toEqual([SG.red2, SG.red4].sort());
  });

  it('a cost 5 Character can be played (boundary) but a cost 6 Character cannot', () => {
    const g = game(five, [SG.blue5, SG.blue6]);
    activate(g, g.leader('p1'));
    choose(g, [g.find('p1', 'characters', SG.red4)]);
    expect(choiceCards(g)).toEqual([SG.blue5]);
  });

  it('"up to 1": the play can be declined; the returned Character still went to hand', () => {
    const g = game(five, [SG.blue2]);
    activate(g, g.leader('p1'));
    choose(g, [g.find('p1', 'characters', SG.red4)]);
    chooseNone(g);
    expect(board(g, 'p1')).toHaveLength(4);
    expect(hand(g, 'p1').sort()).toEqual([SG.blue2, SG.red4].sort());
  });

  it('[Once Per Turn]: a second activation in the same turn is not offered', () => {
    const g = game(five, [SG.blue2], 4);
    activate(g, g.leader('p1'));
    choose(g, [g.find('p1', 'characters', SG.red4)]);
    choose(g, [g.find('p1', 'hand', SG.blue2)]);
    expect(kind(g)).toBe('main');
    expect(abilities(g, g.leader('p1'))).toEqual([]);
  });

  it('with only 1 active DON!! it cannot be activated (cost 2)', () => {
    const g = game(five, [SG.blue2], 1);
    expect(abilities(g, g.leader('p1'))).toEqual([]);
  });

  it('the Character that was returned is not played back (it is the same color as itself)', () => {
    const g = game(five, [SG.blue2]);
    activate(g, g.leader('p1'));
    choose(g, [g.find('p1', 'characters', SG.red5)]);
    expect(choiceCards(g)).not.toContain(SG.red5);
  });
});
