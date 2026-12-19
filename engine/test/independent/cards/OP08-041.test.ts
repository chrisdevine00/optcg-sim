/**
 * OP08-041 Aphelandra (Character, Blue, cost 3, 4000, Counter +2000, {Amazon Lily}, Slash).
 *
 * Card text: "[Activate: Main] You may return this Character to the owner's hand: If your Leader has the
 * {Kuja Pirates} type, place up to 1 of your opponent's Characters with a cost of 1 or less at the
 * bottom of the owner's deck."
 *
 * Rules: returning this Character is the cost, paid whether or not the "If" holds (CR 8-3-1, 8-3-3);
 * it needs no rest, so a rested Aphelandra can still do it; "up to 1" may pick none (CR 8-4-4-1); cost
 * limit 1 inclusive; the placed card goes to the bottom of its owner's deck.
 */
import { describe, expect, it } from 'vitest';
import {
  CH,
  LD,
  activate,
  canActivate,
  chars,
  choiceCards,
  choose,
  chooseNone,
  deck,
  hand,
  kind,
  mine,
  settleYes,
} from './helpers-op08-ind-g2.ts';

const APH = 'OP08-041';

function game(
  leader: string = LD.kuja,
  p1Chars: (string | { card: string; rested?: boolean })[] = [APH],
  p2Chars: string[] = [CH.sunny, CH.komachiyo, CH.sai],
) {
  return mine(leader, { characters: p1Chars }, { characters: p2Chars });
}

describe('OP08-041 Aphelandra: [Activate: Main] return this to hand: Kuja Pirates Leader: bottom-deck an opposing Character with cost <=1', () => {
  it("happy path: Aphelandra returns to hand and the chosen opposing Character goes to the bottom of its owner's deck", () => {
    const g = game();
    const before = deck(g, 'p2').length;
    activate(g, g.find('p1', 'characters', APH));
    choose(g, [g.find('p2', 'characters', CH.sunny)]);
    expect(chars(g, 'p1')).toEqual([]);
    expect(hand(g)).toEqual([APH]);
    expect(chars(g, 'p2')).toEqual([CH.komachiyo, CH.sai].sort());
    expect(deck(g, 'p2')).toHaveLength(before + 1);
    expect(deck(g, 'p2').at(-1)).toBe(CH.sunny);
  });

  it('candidates: opposing Characters with cost 1 or less (the cost-2 Character is not offered)', () => {
    const g = game();
    activate(g, g.find('p1', 'characters', APH));
    expect(choiceCards(g)).toEqual([CH.sunny, CH.komachiyo].sort());
  });

  it('a Leader without the {Kuja Pirates} type: Aphelandra is still returned (cost) but nothing is placed', () => {
    const g = game(LD.minks);
    activate(g, g.find('p1', 'characters', APH));
    settleYes(g, 'p1');
    expect(hand(g)).toEqual([APH]);
    expect(chars(g, 'p2')).toHaveLength(3);
  });

  it('"up to 1": choosing nobody still returns Aphelandra and leaves their Characters alone', () => {
    const g = game();
    activate(g, g.find('p1', 'characters', APH));
    chooseNone(g);
    expect(hand(g)).toEqual([APH]);
    expect(chars(g, 'p2')).toHaveLength(3);
  });

  it('only one Character is placed even though two qualify', () => {
    const g = game();
    activate(g, g.find('p1', 'characters', APH));
    choose(g, [g.find('p2', 'characters', CH.komachiyo)]);
    expect(chars(g, 'p2')).toHaveLength(2);
    expect(kind(g)).toBe('main');
  });

  it('it needs no rest: a rested Aphelandra can still be activated', () => {
    const g = game(LD.kuja, [{ card: APH, rested: true }]);
    expect(canActivate(g, g.find('p1', 'characters', APH))).toBe(true);
  });

  it('with no opposing Character of cost 1 or less nothing is asked, but the cost is still paid', () => {
    const g = game(LD.kuja, [APH], [CH.sai, CH.marco]);
    activate(g, g.find('p1', 'characters', APH));
    settleYes(g, 'p1');
    expect(hand(g)).toEqual([APH]);
    expect(chars(g, 'p2')).toHaveLength(2);
  });

  it('after returning, Aphelandra is in hand and can be played again (new card; it can be activated again after)', () => {
    const g = game();
    activate(g, g.find('p1', 'characters', APH));
    chooseNone(g);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([APH]);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });

  it('printed values: cost 3, Counter +2000', () => {
    const g = mine(LD.kuja, { hand: [APH] });
    const c = g.card(g.find('p1', 'hand', APH));
    expect(c.cost).toBe(3);
    expect(c.counter).toBe(2000);
  });
});
