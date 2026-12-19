/**
 * P-074 Portgas.D.Ace (Blue Character, cost 3, 4000, Counter +1000, {Whitebeard Pirates}).
 * "[Activate:Main] You may return this Character to the owner's hand: Look at 5 cards from the top
 *  of your deck and place them at the top or bottom of the deck in any order."
 * Official Q&A (same wording on OP01 Perona): all the cards go to the top or all to the bottom.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  activate,
  at,
  atMain,
  canActivate,
  chars,
  deckIds,
  hand,
  kind,
  playFromHand,
  pos,
  queries,
  trash,
  activeDon,
  restedDon,
} from './helpers-p2-ind-g2.ts';
import type { TestGame } from '../../fixtures/index.ts';

const ACE = 'P-074';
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

const ace = (g: TestGame) => at(g, 'p1', 'characters', ACE);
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

describe('P-074 Portgas.D.Ace', () => {
  it('returns itself to my hand (not the trash) as the cost', () => {
    const g = pos({ characters: [ACE], deck: D }, {});
    activate(g, ace(g));
    finish(g, 'top');
    expect(chars(g, 'p1')).toEqual([]);
    expect(hand(g, 'p1')).toEqual([ACE]);
    expect(trash(g, 'p1')).toEqual([]);
  });

  it('"top": the 5 looked-at cards stay the top 5, the rest is untouched', () => {
    const g = pos({ characters: [ACE], deck: D }, {});
    activate(g, ace(g));
    finish(g, 'top');
    expect(deckIds(g).slice(0, 5).sort()).toEqual(D.slice(0, 5).sort());
    expect(deckIds(g).slice(5)).toEqual(D.slice(5));
  });

  it('"bottom": the 5 cards go to the bottom, the others come up', () => {
    const g = pos({ characters: [ACE], deck: D }, {});
    activate(g, ace(g));
    finish(g, 'bottom');
    expect(deckIds(g).slice(0, 3)).toEqual(D.slice(5));
    expect(deckIds(g).slice(3).sort()).toEqual(D.slice(0, 5).sort());
  });

  it('"in any order": the chosen order is the resulting order', () => {
    const g = pos({ characters: [ACE], deck: D }, {});
    activate(g, ace(g));
    finish(g, 'top', [D[4]!, D[3]!, D[2]!, D[1]!, D[0]!]);
    expect(deckIds(g).slice(0, 5)).not.toEqual(D.slice(0, 5));
    expect(deckIds(g).slice(0, 5).sort()).toEqual(D.slice(0, 5).sort());
  });

  it('the returned Ace can be played again the same turn (cost 3)', () => {
    const g = pos({ characters: [ACE], deck: D }, {});
    activate(g, ace(g));
    finish(g, 'top');
    playFromHand(g, ACE);
    expect(chars(g, 'p1')).toEqual([ACE]);
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('DON!! given to Ace go back to the cost area, rested, when it returns to hand', () => {
    const g = pos(
      { characters: [{ card: ACE, don: 2 }], deck: D, costArea: { active: 5, rested: 0 } },
      {},
    );
    activate(g, ace(g));
    finish(g, 'top');
    expect(activeDon(g, 'p1')).toBe(5);
    expect(restedDon(g, 'p1')).toBe(2);
  });

  it('a deck of 2 cards: looks at those 2 and places them', () => {
    const g = pos({ characters: [ACE], deck: D.slice(0, 2) }, {});
    activate(g, ace(g));
    finish(g, 'bottom');
    expect(deckIds(g).sort()).toEqual(D.slice(0, 2).sort());
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('it can be activated the turn it was played', () => {
    const g = pos({ characters: [{ card: ACE, playedThisTurn: true }], deck: D }, {});
    expect(canActivate(g, ace(g))).toBe(true);
  });

  it('no extra cards are drawn: the hand holds only Ace afterwards', () => {
    const g = pos({ characters: [ACE], deck: D, hand: [] }, {});
    activate(g, ace(g));
    finish(g, 'top');
    expect(hand(g, 'p1')).toHaveLength(1);
    expect(deckIds(g)).toHaveLength(D.length);
  });
});
