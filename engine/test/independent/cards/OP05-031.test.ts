/**
 * OP05-031 Buffalo (Character, Green, cost 3, 4000, Counter +1000, Donquixote Pirates).
 *
 * Card text: "[When Attacking] [Once Per Turn] If you have 2 or more rested Characters, set up to 1
 * of your rested Characters with a cost of 1 as active."
 *
 * Q&A: with 2 rested Characters including this attacking Character, the effect can set a rested
 * cost-1 Character as active (Yes).
 */
import { describe, expect, it } from 'vitest';
import {
  attack,
  choose,
  choiceCards,
  chooseNone,
  isRested,
  kind,
  LD,
  mine,
  passBlock,
  passCounter,
  rested,
  V,
} from './helpers-op05-ind-g2.ts';
import type { TestGame } from '../../fixtures/index.ts';

const ME = 'OP05-031';

function game(
  chars: (string | { card: string; rested: boolean })[],
  leader: string | { card: string; rested?: boolean } = LD.kid,
): TestGame {
  return mine(leader as string, { characters: [ME, ...chars] }, {});
}
const go = (g: TestGame) => attack(g, g.find('p1', 'characters', ME), g.leader('p2'));

describe('OP05-031 Buffalo: [When Attacking] [Once Per Turn] with 2+ rested Characters, set a rested cost-1 Character active', () => {
  it('happy path (Q&A): Buffalo itself is rested by attacking and counts as the second rested Character', () => {
    const g = game([rested(V.c1)]);
    go(g);
    expect(kind(g)).toBe('choose');
    choose(g, [g.find('p1', 'characters', V.c1)]);
    expect(isRested(g, 'p1', V.c1)).toBe(false);
    expect(isRested(g, 'p1', ME)).toBe(true);
  });

  it('with only Buffalo rested (1 rested Character) nothing happens', () => {
    const g = game([V.c1]);
    go(g);
    expect(kind(g)).toBe('block');
  });

  it('a rested Leader does not count as a rested Character', () => {
    const g = game([], { card: LD.kid, rested: true });
    go(g);
    expect(kind(g)).toBe('block');
  });

  it('only a cost-1 Character may be set active: a rested cost-2 Character is not offered', () => {
    const g = game([rested(V.c2), rested(V.c1)]);
    go(g);
    expect(choiceCards(g)).toEqual([V.c1]);
  });

  it('a rested cost-3 Character (even Buffalo himself) is not offered', () => {
    const g = game([rested(V.c3), rested(V.c1)]);
    go(g);
    expect(choiceCards(g)).toEqual([V.c1]);
  });

  it('with 2 rested Characters but none of cost 1, the condition holds but nothing can be set active', () => {
    const g = game([rested(V.c2)]);
    go(g);
    if (kind(g) === 'choose') expect(choiceCards(g)).toEqual([]);
    expect(isRested(g, 'p1', V.c2)).toBe(true);
  });

  it('"up to 1": choosing nobody leaves the cost-1 Character rested', () => {
    const g = game([rested(V.c1)]);
    go(g);
    chooseNone(g);
    expect(isRested(g, 'p1', V.c1)).toBe(true);
  });

  it('"up to 1": with two rested cost-1 Characters only one is set active', () => {
    const g = game([rested(V.c1), rested('ST01-003')]);
    go(g);
    choose(g, [g.find('p1', 'characters', V.c1)]);
    const stillRested = g.zone('p1', 'characters').filter((c) => c.rested && c.card !== ME);
    expect(stillRested).toHaveLength(1);
  });

  it('an active cost-1 Character is not a target (it must be rested)', () => {
    const g = game([V.c1, rested(V.c2)]);
    go(g);
    // Buffalo + the cost-2 are rested (2), but the only cost-1 Character is already active.
    if (kind(g) === 'choose') expect(choiceCards(g)).toEqual([]);
    expect(isRested(g, 'p1', V.c1)).toBe(false);
  });

  it('the attack then proceeds normally after the effect (Block Step follows)', () => {
    const g = game([rested(V.c1)]);
    go(g);
    choose(g, [g.find('p1', 'characters', V.c1)]);
    expect(kind(g)).toBe('block');
    passBlock(g);
    passCounter(g);
    // Buffalo has 4000 power against a 5000 Leader: the attack does not connect.
    expect(g.life('p2')).toBe(4);
  });
});
