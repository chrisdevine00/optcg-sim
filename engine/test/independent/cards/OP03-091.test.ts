/**
 * OP03-091 Helmeppo (Black Character, cost 1, 0 power, Counter +1000, {Navy}).
 * "[On Play] Set the cost of up to 1 of your opponent's Characters with no base effect to 0 during
 * this turn."
 * Q&A: the cost becomes 0 even if another effect (a cost reduction) that was applied leaves later.
 * Scenery: OP01-023 Marco (3), OP01-018 Hajrudin (4), OP02-006 Kingdew (5), all vanilla; OP03-047 Zeff
 * (5, effects); OP09-072 Franky (4, [Blocker] + [On Play]); ST06-008 Hina (3, [On Play] -4 cost).
 */
import { describe, expect, it } from 'vitest';
import type { TestGame } from '../../fixtures/index.ts';
import {
  act,
  charIds,
  choose,
  chooseNone,
  kind,
  offeredCards,
  playFromHand,
  pos,
  SCN,
  type Side,
} from './helpers-op03-ind-g6.ts';

const X = 'OP03-091';
const ZEFF = 'OP03-047';

function game(p2chars: Side['characters'], p1: Side = {}): TestGame {
  const g = pos({ hand: [X], costArea: { active: 10, rested: 0 }, ...p1 }, { characters: p2chars });
  playFromHand(g, X);
  return g;
}
const costOf = (g: TestGame, card: string) => g.card(g.find('p2', 'characters', card)).cost;

describe('OP03-091 Helmeppo: [On Play] set the cost of an opponent Character with no base effect to 0', () => {
  it('sets a vanilla opponent Character (cost 5) to cost 0', () => {
    const g = game([SCN.c5]);
    expect(kind(g)).toBe('choose');
    choose(g, [g.find('p2', 'characters', SCN.c5)]);
    expect(costOf(g, SCN.c5)).toBe(0);
  });

  it('only Characters with no base effect are offered: Zeff and Franky (effects) are not', () => {
    const g = game([SCN.c5, ZEFF, SCN.blocker, SCN.c3]);
    expect(offeredCards(g)).toEqual([SCN.c3, SCN.c5].sort());
    chooseNone(g);
  });

  it('with only Characters that have a base effect there is nothing to choose', () => {
    const g = game([ZEFF, SCN.blocker]);
    expect(offeredCards(g)).toEqual([]);
    if (kind(g) === 'choose') chooseNone(g);
    expect(costOf(g, ZEFF)).toBe(5);
    expect(costOf(g, SCN.blocker)).toBe(4);
  });

  it('"up to 1": exactly one Character is changed, the others keep their cost', () => {
    const g = game([SCN.c5, SCN.c4, SCN.c3]);
    choose(g, [g.find('p2', 'characters', SCN.c4)]);
    expect(costOf(g, SCN.c4)).toBe(0);
    expect(costOf(g, SCN.c5)).toBe(5);
    expect(costOf(g, SCN.c3)).toBe(3);
  });

  it('"up to 1" may be zero: choosing none changes nothing', () => {
    const g = game([SCN.c5]);
    chooseNone(g);
    expect(costOf(g, SCN.c5)).toBe(5);
    expect(kind(g)).toBe('main');
  });

  it('only the opponent’s Characters: my own vanilla Character is never offered', () => {
    const g = game([SCN.c5], { characters: [SCN.c4] });
    expect(offeredCards(g)).toEqual([SCN.c5]);
    chooseNone(g);
    expect(g.card(g.find('p1', 'characters', SCN.c4)).cost).toBe(4);
  });

  it('an opponent Leader is not a Character and is not offered', () => {
    const g = game([]);
    expect(offeredCards(g)).toEqual([]);
    if (kind(g) === 'choose') chooseNone(g);
    expect(kind(g)).toBe('main');
  });

  it('"during this turn": the cost is back to normal in the opponent’s next turn', () => {
    const g = game([SCN.c5]);
    choose(g, [g.find('p2', 'characters', SCN.c5)]);
    expect(costOf(g, SCN.c5)).toBe(0);
    act(g, { type: 'endTurn' });
    expect(g.decider).toBe('p2');
    expect(costOf(g, SCN.c5)).toBe(5);
  });

  it('on top of an earlier cost reduction the cost ends at 0, not below', () => {
    // Hina (-4 cost on the Character) then Helmeppo: still 0.
    const g = pos(
      { hand: ['ST06-008', X], costArea: { active: 10, rested: 0 } },
      { characters: [SCN.c5] },
    );
    playFromHand(g, 'ST06-008');
    if (kind(g) === 'choose') choose(g, [g.find('p2', 'characters', SCN.c5)]);
    expect(costOf(g, SCN.c5)).toBe(1);
    playFromHand(g, X);
    choose(g, [g.find('p2', 'characters', SCN.c5)]);
    expect(costOf(g, SCN.c5)).toBe(0);
  });

  it('Helmeppo stays on the field with his printed cost 1', () => {
    const g = game([SCN.c5]);
    chooseNone(g);
    expect(charIds(g)).toEqual([X]);
    expect(g.card(g.find('p1', 'characters', X)).cost).toBe(1);
  });
});
