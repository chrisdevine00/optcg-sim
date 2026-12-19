/**
 * P-068 Sanji (Blue Character, cost 3, 4000, Counter +2000, {The Vinsmoke Family}/{Kingdom of GERMA}).
 * "[Activate:Main] You may trash this Character: Look at 5 cards from the top of your deck and place
 *  them at the top or bottom of the deck in any order."
 * Official Q&A (OP01 Perona, same wording): all the cards go to the top or all to the bottom, not split.
 */
import { describe, expect, it } from 'vitest';
import {
  activate,
  at,
  atMain,
  canActivate,
  deckIds,
  decision,
  hand,
  kind,
  pos,
  trash,
  chars,
  act,
  queries,
} from './helpers-p2-ind-g2.ts';
import type { TestGame } from '../../fixtures/index.ts';

const SANJI = 'P-068';
const D = [
  'OP01-077',
  'OP02-028',
  'OP02-033',
  'OP02-039',
  'OP02-043',
  'ST05-007',
  'OP01-006',
  'OP07-006',
];

function game(deck: string[] = D, mine: Parameters<typeof pos>[0] = {}) {
  return pos({ characters: [SANJI], deck, ...mine }, {});
}
const sanji = (g: TestGame) => at(g, 'p1', 'characters', SANJI);

/** Answer top/bottom, then the order decisions (taking `order` card ids first, rest in offered order). */
function finish(g: TestGame, where: 'top' | 'bottom', order: string[] = []) {
  expect(kind(g)).toBe('choose');
  act(g, { type: 'pick', choice: { option: where } });
  const left = [...order];
  for (let i = 0; i < 10 && kind(g) === 'order'; i++) {
    const opts = g.legal().filter((a) => a.type === 'order');
    const want = opts.find(
      (a) => a.type === 'order' && queries.card(g.state, a.first).card === left[0],
    );
    if (want) left.shift();
    g.act((want ?? opts[0])!);
  }
}

describe('P-068 Sanji', () => {
  it('trashing Sanji is the cost: he is in the trash afterwards, and the hand did not change', () => {
    const g = game();
    activate(g, sanji(g));
    finish(g, 'top');
    expect(chars(g, 'p1')).toEqual([]);
    expect(trash(g, 'p1')).toEqual([SANJI]);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('"top": the 5 looked-at cards stay the top 5 of the deck, the rest is untouched', () => {
    const g = game();
    activate(g, sanji(g));
    finish(g, 'top');
    expect(deckIds(g).slice(0, 5).sort()).toEqual(D.slice(0, 5).sort());
    expect(deckIds(g).slice(5)).toEqual(D.slice(5));
  });

  it('"bottom": the 5 cards go to the bottom of the deck, the remaining cards are now on top', () => {
    const g = game();
    activate(g, sanji(g));
    finish(g, 'bottom');
    expect(deckIds(g).slice(0, 3)).toEqual(D.slice(5));
    expect(deckIds(g).slice(3).sort()).toEqual(D.slice(0, 5).sort());
  });

  it('"in any order": the order can be chosen (a card other than the original top can end up on top)', () => {
    const g = game();
    activate(g, sanji(g));
    finish(g, 'top', [D[4]!, D[3]!, D[2]!, D[1]!, D[0]!]);
    expect(deckIds(g).slice(0, 5)).not.toEqual(D.slice(0, 5));
    expect(deckIds(g).slice(0, 5).sort()).toEqual(D.slice(0, 5).sort());
  });

  it('it is the deck owner’s choice: the decision belongs to me', () => {
    const g = game();
    activate(g, sanji(g));
    expect(decision(g)?.player).toBe('p1');
  });

  it('a deck of only 3 cards: looks at those 3 and places them', () => {
    const g = game(D.slice(0, 3));
    activate(g, sanji(g));
    finish(g, 'bottom');
    expect(deckIds(g).sort()).toEqual(D.slice(0, 3).sort());
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('no draw or search: the deck keeps the same number of cards', () => {
    const g = game();
    activate(g, sanji(g));
    finish(g, 'top');
    expect(deckIds(g)).toHaveLength(D.length);
  });

  it('it can be activated the turn it was played (Activate:Main has no summoning sickness)', () => {
    const g = game(D, { characters: [{ card: SANJI, playedThisTurn: true }] });
    expect(canActivate(g, sanji(g))).toBe(true);
  });

  it('it has no Once Per Turn: a second Sanji can be used in the same turn', () => {
    const g = pos({ characters: [SANJI, SANJI], deck: D }, {});
    activate(g, at(g, 'p1', 'characters', SANJI, 0));
    finish(g, 'top');
    expect(canActivate(g, at(g, 'p1', 'characters', SANJI, 0))).toBe(true);
  });
});
