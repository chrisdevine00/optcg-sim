/**
 * OP07-032 Fisher Tiger (Character, Green, cost 5, 6000, Counter +1000, Fish-Man / The Sun Pirates).
 *
 * Card text (cards/data):
 *   "This Character can attack Characters on the turn in which it is played. [On Play] If your
 *    Leader has the [Fish-Man] or [Merfolk] type, rest up to 1 of your opponent's Characters with a
 *    cost of 6 or less."
 *
 * Rules relied on: a Character normally cannot attack on the turn it is played (CR 3-7-4); this one
 * may attack Characters only (not a Leader); an attack on a Character needs a RESTED target (CR
 * 7-1-1-2); "has the [X] type" is an exact type match; "up to 1" may be none; a tie goes to the attacker.
 */
import { describe, expect, it } from 'vitest';
import { attack, attackTargets, canAttack, noDefence } from '../helpers.ts';
import {
  choiceCards,
  choose,
  chooseNone,
  game,
  kind,
  LD,
  playCard,
  SC,
  settleYes,
  sortedIds,
} from './helpers-op07-ind-g2.ts';

const ME = 'OP07-032';

function setup(leader: string, oppChars: (string | { card: string; rested?: boolean })[]) {
  return game({ hand: [ME], costArea: { active: 5, rested: 0 } }, { characters: oppChars }, leader);
}

describe('OP07-032 Fisher Tiger: [On Play] with a Fish-Man or Merfolk Leader, rest up to 1 Character (cost ≤6)', () => {
  it('happy path (Fish-Man Leader): the chosen opposing Character is rested', () => {
    const g = setup(LD.jinbeFish, [SC.c4p6]);
    playCard(g, ME);
    const h = g.find('p2', 'characters', SC.c4p6);
    choose(g, [h]);
    expect(g.card(h).rested).toBe(true);
  });

  it('a [Merfolk] Leader works too', () => {
    const g = setup(LD.merfolk, [SC.c4p6]);
    playCard(g, ME);
    choose(g, [g.find('p2', 'characters', SC.c4p6)]);
    expect(g.card(g.find('p2', 'characters', SC.c4p6)).rested).toBe(true);
  });

  it('the cost limit is inclusive: cost 6 is offered, cost 7 is not', () => {
    const g = setup(LD.jinbeFish, [SC.c6p8, SC.c7p9, SC.c1p3]);
    playCard(g, ME);
    expect(choiceCards(g)).toEqual([SC.c6p8, SC.c1p3].sort());
  });

  it('a Leader with neither type (Luffy) rests nothing', () => {
    const g = setup(LD.luffy, [SC.c4p6]);
    playCard(g, ME);
    settleYes(g, 'p1');
    expect(g.card(g.find('p2', 'characters', SC.c4p6)).rested).toBe(false);
    expect(sortedIds(g, 'p1', 'characters')).toEqual([ME]);
  });

  it('"up to 1": choosing none rests nobody', () => {
    const g = setup(LD.jinbeFish, [SC.c4p6]);
    playCard(g, ME);
    chooseNone(g);
    expect(g.card(g.find('p2', 'characters', SC.c4p6)).rested).toBe(false);
    expect(kind(g)).toBe('main');
  });

  it('only 1 Character is rested even if two qualify', () => {
    const g = setup(LD.jinbeFish, [SC.c4p6, SC.c3p5]);
    playCard(g, ME);
    choose(g, [g.find('p2', 'characters', SC.c4p6)]);
    expect(g.card(g.find('p2', 'characters', SC.c3p5)).rested).toBe(false);
  });
});

describe('OP07-032 Fisher Tiger: can attack Characters on the turn he is played', () => {
  it('he can attack a rested Character this turn but not the opponent’s Leader', () => {
    const g = setup(LD.jinbeFish, [{ card: SC.c4p6, rested: true }]);
    playCard(g, ME);
    chooseNone(g);
    const tiger = g.find('p1', 'characters', ME);
    const h = g.find('p2', 'characters', SC.c4p6);
    expect(canAttack(g, tiger, h)).toBe(true);
    expect(canAttack(g, tiger, g.leader('p2'))).toBe(false);
  });

  it('combo: his own [On Play] rests a 6000 Character, which he can then attack and K.O. (tie goes to the attacker)', () => {
    const g = setup(LD.jinbeFish, [SC.c4p6]);
    playCard(g, ME);
    const h = g.find('p2', 'characters', SC.c4p6);
    choose(g, [h]);
    const tiger = g.find('p1', 'characters', ME);
    expect(attackTargets(g, tiger)).toEqual([h]);
    attack(g, tiger, h);
    noDefence(g);
    expect(sortedIds(g, 'p2', 'trash')).toEqual([SC.c4p6]);
  });

  it('with a non-Fish-Man Leader he still has the attack permission (it is not conditional)', () => {
    const g = setup(LD.luffy, [{ card: SC.c4p6, rested: true }]);
    playCard(g, ME);
    settleYes(g, 'p1');
    const tiger = g.find('p1', 'characters', ME);
    expect(canAttack(g, tiger, g.find('p2', 'characters', SC.c4p6))).toBe(true);
  });

  it('an active opposing Character is not a legal target (only rested Characters can be attacked)', () => {
    const g = setup(LD.luffy, [SC.c4p6]);
    playCard(g, ME);
    settleYes(g, 'p1');
    const tiger = g.find('p1', 'characters', ME);
    expect(attackTargets(g, tiger)).toEqual([]);
  });
});
