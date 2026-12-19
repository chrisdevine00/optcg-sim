/**
 * OP03-014 Monkey.D.Garp (Character, Red, cost 3, 5000, no Counter, {Navy}).
 * "[When Attacking] Play up to 1 red Character card with a cost of 1 from your hand."
 * Scenery in hand: P-015 Sunny-Kun (red, cost 1), ST01-003 Karoo (red, cost 1), OP01-012 Sai (red,
 * cost 2), OP02-060 Mohji (blue, cost 1), OP03-002 Adio (red, cost 4).
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import {
  act,
  board,
  choose,
  chooseNone,
  choices,
  don,
  hand,
  kind,
  myTurn,
  SC,
  side,
} from './helpers-op03-ind-g1.ts';

const GARP = 'OP03-014';

function game(handCards: string[], p1: Partial<PlayerSpec> = {}) {
  const g = myTurn(
    side(SC.luffy, SC.c1, {
      hand: handCards,
      characters: [GARP],
      costArea: { active: 2, rested: 0 },
      ...p1,
    }),
    side(SC.croc, SC.mohji),
  );
  act(g, { type: 'attack', attacker: g.find('p1', 'characters', GARP), target: g.leader('p2') });
  return g;
}

describe('OP03-014 Garp: [When Attacking] play up to 1 red Character with cost 1 from hand', () => {
  it('happy path: a red cost-1 Character is played for free, active', () => {
    const g = game([SC.c1]);
    choose(g, [g.find('p1', 'hand', SC.c1)]);
    expect(board(g, 'p1').sort()).toEqual([GARP, SC.c1].sort());
    expect(g.card(g.find('p1', 'characters', SC.c1)).rested).toBe(false);
    expect(hand(g, 'p1')).toEqual([]);
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 0 });
  });

  it('a red cost-2 Character is not offered', () => {
    const g = game([SC.c1, SC.c2]);
    expect(choices(g).map((i) => g.card(i).card)).toEqual([SC.c1]);
    chooseNone(g);
  });

  it('a red cost-4 Character is not offered ("a cost of 1" is exact, not "or less")', () => {
    const g = game([SC.c1, 'OP03-002']);
    expect(choices(g).map((i) => g.card(i).card)).toEqual([SC.c1]);
    chooseNone(g);
  });

  it('a blue cost-1 Character is not offered (it must be red)', () => {
    const g = game([SC.mohji, SC.c1]);
    expect(choices(g).map((i) => g.card(i).card)).toEqual([SC.c1]);
    chooseNone(g);
  });

  it('"up to 1": only one is played even with two eligible', () => {
    const g = game([SC.c1, SC.karoo]);
    expect(choices(g)).toHaveLength(2);
    choose(g, [g.find('p1', 'hand', SC.karoo)]);
    expect(board(g, 'p1').sort()).toEqual([GARP, SC.karoo].sort());
    expect(hand(g, 'p1')).toEqual([SC.c1]);
  });

  it('"up to 1": choosing none plays nothing', () => {
    const g = game([SC.c1]);
    chooseNone(g);
    expect(board(g, 'p1')).toEqual([GARP]);
    expect(hand(g, 'p1')).toEqual([SC.c1]);
  });

  it('with no eligible card the attack continues to the Block Step', () => {
    const g = game([SC.c2]);
    if (kind(g) === 'choose') chooseNone(g);
    expect(kind(g)).toBe('block');
    expect(hand(g, 'p1')).toEqual([SC.c2]);
  });

  it('the Character is played from hand only: a cost-1 red Character in the trash or deck is not offered', () => {
    const g = game([], { trash: [SC.c1], deck: [SC.karoo, SC.c1, SC.c1] });
    expect(choices(g)).toEqual([]);
    if (kind(g) === 'choose') chooseNone(g);
    expect(board(g, 'p1')).toEqual([GARP]);
  });

  it('it triggers on attack only when Garp attacks, not when another Character does', () => {
    const g = myTurn(
      side(SC.luffy, SC.c1, { hand: [SC.c1], characters: [GARP, SC.c3] }),
      side(SC.croc, SC.mohji),
    );
    act(g, { type: 'attack', attacker: g.find('p1', 'characters', SC.c3), target: g.leader('p2') });
    expect(kind(g)).toBe('block');
    expect(hand(g, 'p1')).toEqual([SC.c1]);
  });
});
