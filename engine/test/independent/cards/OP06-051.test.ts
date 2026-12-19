/**
 * OP06-051 Tsuru (Character, Blue, cost 5, 4000, Counter +2000, type Navy).
 *
 * Card text: "[On Play] You may trash 2 cards from your hand: Your opponent returns 1 of their
 * Characters to the owner's hand."
 *
 * Rules: "You may ... :" is an optional cost then effect; the cost is 2 cards from hand; the
 * opponent chooses which Character to return (Q&A OP06-051: "Your opponent chooses 1 Character on
 * their field and returns it to their hand").
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import { accept, choiceCards, choose, decline, kind, offered, payWith } from './kit.ts';
import { charsOf, handOf, myTurn, SC, side, trashOf } from './helpers-op06-ind-g2.ts';
import type { PlayerSpec } from '@optcg/engine';

const TSURU = 'OP06-051';

function game(p1: Partial<PlayerSpec> = {}, p2: Partial<PlayerSpec> = {}) {
  const g = myTurn(
    side(SC.luffy, SC.sunny, {
      hand: [TSURU, SC.c1, SC.c2, SC.c3],
      costArea: { active: 5, rested: 0 },
      ...p1,
    }),
    side(SC.croc, SC.c1, { characters: [SC.c4, SC.c5, SC.c6], ...p2 }),
  );
  play(g, g.find('p1', 'hand', TSURU));
  return g;
}

describe('OP06-051 Tsuru: [On Play] you may trash 2 cards from hand: the opponent returns 1 of their Characters to hand', () => {
  it('happy path: trash 2, the opponent returns one of their Characters', () => {
    const g = game();
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    payWith(g, [g.find('p1', 'hand', SC.c1), g.find('p1', 'hand', SC.c2)]);
    expect(g.decider).toBe('p2');
    choose(g, [g.find('p2', 'characters', SC.c5)]);
    expect(charsOf(g, 'p2')).toEqual([SC.c4, SC.c6].sort());
    expect(handOf(g, 'p2')).toEqual([SC.c5]);
    expect(trashOf(g).sort()).toEqual([SC.c1, SC.c2].sort());
    expect(handOf(g)).toEqual([SC.c3]);
  });

  it('Q&A: the opponent chooses, from all of their Characters', () => {
    const g = game();
    accept(g);
    payWith(g, [g.find('p1', 'hand', SC.c1), g.find('p1', 'hand', SC.c2)]);
    expect(g.decider).toBe('p2');
    expect(choiceCards(g)).toEqual([SC.c4, SC.c5, SC.c6].sort());
    choose(g, [g.find('p2', 'characters', SC.c6)]);
    expect(charsOf(g, 'p2')).toHaveLength(2);
  });

  it('"you may": declining trashes nothing and returns nothing', () => {
    const g = game();
    decline(g);
    expect(trashOf(g)).toEqual([]);
    expect(charsOf(g, 'p2')).toHaveLength(3);
    expect(handOf(g)).toHaveLength(3);
  });

  it('exactly 1 Character is returned', () => {
    const g = game();
    accept(g);
    payWith(g, [g.find('p1', 'hand', SC.c1), g.find('p1', 'hand', SC.c2)]);
    choose(g, [g.find('p2', 'characters', SC.c4)]);
    expect(charsOf(g, 'p2')).toHaveLength(2);
    expect(kind(g)).toBe('main');
  });

  it('the cost needs 2 cards: with only 1 other card in hand the effect cannot be used', () => {
    const g = game({ hand: [TSURU, SC.c1] });
    if (offered(g, 'p1')) accept(g);
    expect(charsOf(g, 'p2')).toHaveLength(3);
    expect(handOf(g, 'p2')).toEqual([]);
  });

  it('with exactly 2 other cards in hand, both are trashed', () => {
    const g = game({ hand: [TSURU, SC.c1, SC.c2] });
    accept(g);
    payWith(g, [g.find('p1', 'hand', SC.c1), g.find('p1', 'hand', SC.c2)]);
    choose(g, [g.find('p2', 'characters', SC.c4)]);
    expect(handOf(g)).toEqual([]);
    expect(trashOf(g)).toHaveLength(2);
  });

  it("the returned Character is in the opponent's hand, not the trash", () => {
    const g = game();
    accept(g);
    payWith(g, [g.find('p1', 'hand', SC.c1), g.find('p1', 'hand', SC.c2)]);
    choose(g, [g.find('p2', 'characters', SC.c4)]);
    expect(trashOf(g, 'p2')).toEqual([]);
    expect(handOf(g, 'p2')).toEqual([SC.c4]);
  });

  it('with no opposing Character nothing is returned', () => {
    const g = game({}, { characters: [] });
    if (offered(g, 'p1')) {
      accept(g);
      payWith(g, [g.find('p1', 'hand', SC.c1), g.find('p1', 'hand', SC.c2)]);
    }
    expect(handOf(g, 'p2')).toEqual([]);
  });

  it('my own Characters are not affected', () => {
    const g = game({ characters: [SC.c3] });
    accept(g);
    payWith(g, [g.find('p1', 'hand', SC.c1), g.find('p1', 'hand', SC.c2)]);
    choose(g, [g.find('p2', 'characters', SC.c4)]);
    expect(charsOf(g, 'p1')).toEqual([SC.c3, TSURU].sort());
  });
});
