/**
 * OP01-005 Uta (Character, Red, cost 4, 4000, {FILM}).
 * "[On Play] Add up to 1 red Character card other than [Uta] with a cost of 3 or less from your
 * trash to your hand."
 */
import { describe, expect, it } from 'vitest';
import {
  choiceCards,
  choose,
  chooseNone,
  count,
  hand,
  kind,
  myTurn,
  play,
  SG,
  side,
  trash,
} from './helpers-op01-ind-g1.ts';

const U = 'OP01-005';

function game(inTrash: string[]) {
  return myTurn(
    side(SG.redLeader, SG.red1, { hand: [U], trash: inTrash, costArea: { active: 4, rested: 0 } }),
    side(SG.blueLeader, SG.blue1),
  );
}

describe('OP01-005 Uta: [On Play] add up to 1 red Character (not Uta, cost 3 or less) from trash to hand', () => {
  it('adds a red cost 3 Character from the trash to the hand (boundary)', () => {
    const g = game([SG.red3]);
    play(g, g.find('p1', 'hand', U));
    choose(g, [g.find('p1', 'trash', SG.red3)]);
    expect(hand(g, 'p1')).toEqual([SG.red3]);
    expect(trash(g, 'p1')).toEqual([]);
  });

  it('a red cost 4 Character is not offered', () => {
    const g = game([SG.red4, SG.red2]);
    play(g, g.find('p1', 'hand', U));
    expect(choiceCards(g)).toEqual([SG.red2]);
  });

  it('a non-red Character (blue, cost 1) is not offered', () => {
    const g = game([SG.blue1, SG.red1]);
    play(g, g.find('p1', 'hand', U));
    expect(choiceCards(g)).toEqual([SG.red1]);
  });

  it('another [Uta] (cost 4) in the trash is not offered', () => {
    const g = game([U, SG.red1]);
    play(g, g.find('p1', 'hand', U));
    expect(choiceCards(g)).toEqual([SG.red1]);
  });

  it('a red Event in the trash is not offered (Character cards only)', () => {
    const g = game(['OP01-028', SG.red2]); // OP01-028: Red Event, cost 1
    play(g, g.find('p1', 'hand', U));
    expect(choiceCards(g)).toEqual([SG.red2]);
  });

  it('"up to 1": choosing none adds nothing', () => {
    const g = game([SG.red3]);
    play(g, g.find('p1', 'hand', U));
    chooseNone(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(trash(g, 'p1')).toEqual([SG.red3]);
  });

  it('only 1 card is added even when several qualify', () => {
    const g = game([SG.red1, SG.red2, SG.red3]);
    play(g, g.find('p1', 'hand', U));
    choose(g, [g.find('p1', 'trash', SG.red2)]);
    expect(hand(g, 'p1')).toEqual([SG.red2]);
    expect(trash(g, 'p1').sort()).toEqual([SG.red1, SG.red3].sort());
  });

  it('with no qualifying card in the trash, Uta is still played and nothing is added', () => {
    const g = game([SG.blue1, SG.red5]);
    play(g, g.find('p1', 'hand', U));
    if (kind(g) === 'choose') chooseNone(g);
    expect(count(g, 'p1', 'characters')).toBe(1);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('with an empty trash nothing happens', () => {
    const g = game([]);
    play(g, g.find('p1', 'hand', U));
    if (kind(g) === 'choose') chooseNone(g);
    expect(count(g, 'p1', 'characters')).toBe(1);
    expect(hand(g, 'p1')).toEqual([]);
  });
});
