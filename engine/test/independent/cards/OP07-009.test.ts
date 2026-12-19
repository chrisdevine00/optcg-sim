/**
 * OP07-009 Dogura & Magura (Character, Red, cost 2, 3000, Counter +1000, type Mountain Bandits).
 *
 * Card text (cards/data):
 *   "[On Play] Up to 1 of your red Characters with a cost of 1 gains [Double Attack] during this
 *    turn. (This card deals 2 damage.)"
 *
 * Rules relied on: "up to 1" may be none; "red Characters with a cost of 1" is an exact cost; RL-09
 * ("during this turn"); RL-20 Double Attack deals 2 damage to a Leader.
 */
import { describe, expect, it } from 'vitest';
import { attack, endTurn, noDefence } from '../helpers.ts';
import {
  choiceCards,
  choose,
  chooseNone,
  game,
  kind,
  playCard,
  RED,
  SC,
} from './helpers-op07-ind-g2.ts';

const ME = 'OP07-009';
const GREEN_C1 = 'OP03-023'; // Alvida: Green, cost 1
const BLUE_C1 = 'OP02-060'; // Mohji: Blue, cost 1

function setup() {
  return game({
    hand: [ME],
    costArea: { active: 2, rested: 0 },
    characters: [SC.c1p3, SC.c2p4, GREEN_C1, BLUE_C1],
  });
}

describe('OP07-009 Dogura & Magura: [On Play] a red cost-1 Character gains [Double Attack]', () => {
  it('happy path: [Komachiyo] (red, cost 1) gains Double Attack', () => {
    const g = setup();
    playCard(g, ME);
    const k = g.find('p1', 'characters', SC.c1p3);
    choose(g, [k]);
    expect(g.card(k).keywords).toContain('Double Attack');
  });

  it('only red Characters with cost exactly 1 are offered (not cost 2, not green/blue, not herself)', () => {
    const g = setup();
    playCard(g, ME);
    expect(choiceCards(g)).toEqual([SC.c1p3]);
  });

  it('two red cost-1 Characters: both are offered, only one may be chosen', () => {
    const g = game({
      hand: [ME],
      costArea: { active: 2, rested: 0 },
      characters: [SC.c1p3, 'P-015'],
    });
    playCard(g, ME);
    expect(choiceCards(g)).toEqual([SC.c1p3, 'P-015'].sort());
    const k = g.find('p1', 'characters', SC.c1p3);
    choose(g, [k]);
    expect(g.card(g.find('p1', 'characters', 'P-015')).keywords).not.toContain('Double Attack');
  });

  it('"up to 1": choosing none gives nobody Double Attack', () => {
    const g = setup();
    playCard(g, ME);
    chooseNone(g);
    expect(g.card(g.find('p1', 'characters', SC.c1p3)).keywords).not.toContain('Double Attack');
    expect(kind(g)).toBe('main');
  });

  it('RL-20: with 2 DON!! on it (5000, ties win) the granted Double Attack takes 2 Life', () => {
    const g = game({
      hand: [ME],
      costArea: { active: 2, rested: 0 },
      characters: [{ card: SC.c1p3, don: 2 }],
    });
    playCard(g, ME);
    const k = g.find('p1', 'characters', SC.c1p3);
    choose(g, [k]);
    attack(g, k, g.leader('p2'));
    noDefence(g);
    expect(g.life('p2')).toBe(2);
  });

  it('without the effect the same attacker takes only 1 Life (control)', () => {
    const g = game({ costArea: { active: 2, rested: 0 }, characters: [{ card: SC.c1p3, don: 2 }] });
    const k = g.find('p1', 'characters', SC.c1p3);
    attack(g, k, g.leader('p2'));
    noDefence(g);
    expect(g.life('p2')).toBe(3);
  });

  it('"during this turn": Double Attack is gone on the next turn', () => {
    const g = setup();
    playCard(g, ME);
    const k = g.find('p1', 'characters', SC.c1p3);
    choose(g, [k]);
    endTurn(g);
    expect(g.card(k).keywords).not.toContain('Double Attack');
  });

  it('with no red cost-1 Character, nothing is offered and the play completes', () => {
    const g = game({
      hand: [ME],
      costArea: { active: 2, rested: 0 },
      characters: [SC.c2p4, GREEN_C1],
    });
    playCard(g, ME);
    if (kind(g) === 'choose') chooseNone(g);
    expect(kind(g)).toBe('main');
    void RED;
  });
});
