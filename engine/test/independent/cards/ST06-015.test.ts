/**
 * ST06-015 Great Eruption (Black Event, cost 1, {Navy}).
 * "[Main] Draw 1 card. Then, give up to 1 of your opponent's Characters -2 cost during this turn."
 * "[Trigger] Your opponent chooses 1 card from their hand and trashes it."
 * Official Q&A: the cost-reduction target is chosen after drawing; the [Trigger] can be activated when the
 * opponent has no hand, but nothing happens.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  attack,
  choose,
  chooseNone,
  endTurn,
  hand,
  kind,
  passBlock,
  playFromHand,
  pos,
  VN,
  atMain,
  deck,
  trash,
} from './helpers-st0109-ind-g4.ts';

const U = 'ST06-015';
const TOP = VN.c4;

function main(opp: string[] = [VN.c5]) {
  return pos({ hand: [U], deck: [TOP, ...Array(9).fill(VN.gordon)] }, { characters: opp });
}

describe('ST06-015 Great Eruption', () => {
  it('[Main] draws 1 card (the top of the deck) and gives -2 cost (5 becomes 3)', () => {
    const g = main();
    playFromHand(g, U);
    choose(g, [at(g, 'p2', 'characters', VN.c5)]);
    expect(hand(g)).toEqual([TOP]);
    expect(deck(g)).toHaveLength(9);
    expect(g.card(at(g, 'p2', 'characters', VN.c5)).cost).toBe(3);
    expect(trash(g)).toEqual([U]);
  });

  it('Q&A: the draw is done before the target is chosen', () => {
    const g = main();
    playFromHand(g, U);
    expect(kind(g)).toBe('choose');
    expect(hand(g)).toEqual([TOP]);
  });

  it('"up to 1": choosing no Character still draws', () => {
    const g = main();
    playFromHand(g, U);
    chooseNone(g);
    expect(hand(g)).toEqual([TOP]);
    expect(g.card(at(g, 'p2', 'characters', VN.c5)).cost).toBe(5);
  });

  it('with no opponent Character the draw still happens', () => {
    const g = main([]);
    playFromHand(g, U);
    if (kind(g) === 'choose') chooseNone(g);
    expect(hand(g)).toEqual([TOP]);
    expect(atMain(g)).toBe(true);
  });

  it('only 1 of 2 Characters gets -2', () => {
    const g = main([VN.c5, VN.c4]);
    playFromHand(g, U);
    choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    expect(g.card(at(g, 'p2', 'characters', VN.c4)).cost).toBe(2);
    expect(g.card(at(g, 'p2', 'characters', VN.c5)).cost).toBe(5);
  });

  it('"during this turn": the cost is 5 again next turn', () => {
    const g = main();
    const t = at(g, 'p2', 'characters', VN.c5);
    playFromHand(g, U);
    choose(g, [t]);
    endTurn(g);
    expect(g.card(t).cost).toBe(5);
  });

  function triggerGame(oppHand: string[]) {
    const g = pos({ life: [U, VN.c1, VN.c1] }, { characters: [VN.c6], hand: oppHand }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c6), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    return g;
  }

  it('[Trigger]: the opponent chooses 1 card from their hand and trashes it', () => {
    const g = triggerGame([VN.c2, VN.c3]);
    act(g, { type: 'trigger', activate: true });
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p2');
    choose(g, [at(g, 'p2', 'hand', VN.c3)]);
    expect(hand(g, 'p2')).toEqual([VN.c2]);
    expect(trash(g, 'p2')).toEqual([VN.c3]);
  });

  it('Q&A [Trigger] with an empty opposing hand: can be activated, nothing happens', () => {
    const g = triggerGame([]);
    act(g, { type: 'trigger', activate: true });
    expect(hand(g, 'p2')).toEqual([]);
    expect(trash(g, 'p2')).toEqual([]);
  });

  it('[Trigger] does not draw (the draw is only in [Main])', () => {
    const g = triggerGame([VN.c2]);
    act(g, { type: 'trigger', activate: true });
    expect(g.zone('p1', 'hand')).toHaveLength(0);
  });
});
