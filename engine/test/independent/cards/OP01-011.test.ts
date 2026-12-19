/**
 * OP01-011 Gordon (Character, Red, cost 2, 3000, Counter +2000, {FILM}).
 * "[On Play] You may place 1 card from your hand at the bottom of your deck: Draw 1 card."
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  choiceCards,
  choose,
  count,
  decline,
  deckOf,
  hand,
  kind,
  myTurn,
  offered,
  payWith,
  play,
  SG,
  side,
} from './helpers-op01-ind-g1.ts';

const G = 'OP01-011';

function game(inHand: string[], deck: string[]) {
  return myTurn(
    side(SG.redLeader, SG.red1, { hand: [G, ...inHand], deck, costArea: { active: 2, rested: 0 } }),
    side(SG.blueLeader, SG.blue1),
  );
}

describe('OP01-011 Gordon: [On Play] you may place 1 hand card at the bottom of the deck: draw 1', () => {
  it('pays with a hand card (goes to the bottom of the deck), then draws the top card', () => {
    const g = game([SG.red2], [SG.red3, SG.red4, SG.red5]);
    play(g, g.find('p1', 'hand', G));
    accept(g);
    payWith(g, [g.find('p1', 'hand', SG.red2)]);
    expect(hand(g, 'p1')).toEqual([SG.red3]);
    expect(deckOf(g, 'p1')).toEqual([SG.red4, SG.red5, SG.red2]);
  });

  it('declining: the hand and the deck stay as they were', () => {
    const g = game([SG.red2], [SG.red3, SG.red4]);
    play(g, g.find('p1', 'hand', G));
    decline(g);
    expect(hand(g, 'p1')).toEqual([SG.red2]);
    expect(deckOf(g, 'p1')).toEqual([SG.red3, SG.red4]);
  });

  it('with an empty hand after playing Gordon the cost cannot be paid: nothing is drawn', () => {
    const g = game([], [SG.red3, SG.red4]);
    play(g, g.find('p1', 'hand', G));
    if (offered(g, 'p1')) decline(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(deckOf(g, 'p1')).toEqual([SG.red3, SG.red4]);
  });

  it('the Gordon being played is not in hand, so it cannot pay its own cost', () => {
    const g = game([SG.red2], [SG.red3]);
    play(g, g.find('p1', 'hand', G));
    accept(g);
    if (kind(g) === 'choose') expect(choiceCards(g)).toEqual([SG.red2]);
  });

  it('I choose which hand card goes to the bottom', () => {
    const g = game([SG.red2, SG.red6], [SG.red3, SG.red4]);
    play(g, g.find('p1', 'hand', G));
    accept(g);
    expect(choiceCards(g)).toEqual([SG.red2, SG.red6].sort());
    choose(g, [g.find('p1', 'hand', SG.red6)]);
    expect(deckOf(g, 'p1')).toEqual([SG.red4, SG.red6]);
    expect(hand(g, 'p1').sort()).toEqual([SG.red2, SG.red3].sort());
  });

  it('only 1 card is drawn and only 1 is placed (hand size is unchanged)', () => {
    const g = game([SG.red2, SG.red6], [SG.red3, SG.red4, SG.red5]);
    play(g, g.find('p1', 'hand', G));
    accept(g);
    payWith(g, [g.find('p1', 'hand', SG.red2)]);
    expect(hand(g, 'p1')).toHaveLength(2);
    expect(deckOf(g, 'p1')).toHaveLength(3);
  });

  it('the cost is paid before the draw: with an empty deck the placed card is drawn back', () => {
    const g = game([SG.red2], []);
    play(g, g.find('p1', 'hand', G));
    accept(g);
    payWith(g, [g.find('p1', 'hand', SG.red2)]);
    expect(hand(g, 'p1')).toEqual([SG.red2]);
    expect(deckOf(g, 'p1')).toEqual([]);
  });

  it('Gordon stays on the field either way', () => {
    const g = game([SG.red2], [SG.red3]);
    play(g, g.find('p1', 'hand', G));
    decline(g);
    expect(count(g, 'p1', 'characters')).toBe(1);
  });
});
