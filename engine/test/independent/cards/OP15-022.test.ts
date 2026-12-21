/**
 * OP15-022 Brook (Leader, Green/Black, 5000, 4 Life, {Straw Hat Crew}).
 * "Under the rules of this game, you do not lose when your deck has 0 cards. You lose at the end
 * of the turn in which your deck becomes 0 cards.
 * [Activate: Main] [Once Per Turn] Trash 4 cards from the top of your deck. Then, if your deck has
 * 0 cards, set up to 1 of your Characters as active."
 */
import { describe, expect, it } from 'vitest';
import { queries } from '@optcg/engine';
import {
  abilities,
  act,
  at,
  atMain,
  BROOK,
  choose,
  chooseNone,
  COST3,
  deck,
  endTurn,
  kind,
  LD,
  pos,
  times,
  trash,
  VN,
} from './helpers-held-ind-gB.ts';
import type { TestGame } from '../../fixtures/index.ts';

const RESTED = (card: string) => ({ card, rested: true });
const result = (g: TestGame) => queries.result(g.state);

function useBrook(g: TestGame) {
  const b = g.leader('p1');
  const [ab] = abilities(g, b);
  expect(ab).toBeDefined();
  act(g, { type: 'activate', card: b, ability: ab! });
  if (kind(g) === 'optional') act(g, { type: 'optional', accept: true });
}

const DECK_A = ['OP01-023', 'OP02-006', 'OP02-007', 'OP01-018', 'OP02-020', 'OP12-005'];

describe('OP15-022 Brook', () => {
  it('[Activate: Main] trashes exactly 4 cards from the top of the deck, in order', () => {
    const g = pos({ leader: BROOK, deck: DECK_A });
    useBrook(g);
    expect(trash(g).sort()).toEqual(['OP01-023', 'OP02-006', 'OP02-007', 'OP01-018'].sort());
    expect(deck(g)).toEqual(['OP02-020', 'OP12-005']);
  });

  it('deck still above 0 after trashing: no Character is set active', () => {
    const g = pos({ leader: BROOK, deck: DECK_A, characters: [RESTED(COST3)] });
    useBrook(g);
    expect(atMain(g, 'p1')).toBe(true);
    expect(g.card(at(g, 'p1', 'characters', COST3)).rested).toBe(true);
  });

  it('deck of exactly 4: it reaches 0, the game goes on, and up to 1 Character is set active', () => {
    const g = pos({ leader: BROOK, deck: DECK_A.slice(0, 4), characters: [RESTED(COST3)] });
    useBrook(g);
    expect(deck(g)).toEqual([]);
    expect(result(g)).toBeNull();
    expect(kind(g)).toBe('choose');
    choose(g, [at(g, 'p1', 'characters', COST3)]);
    expect(g.card(at(g, 'p1', 'characters', COST3)).rested).toBe(false);
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('"up to 1": the Character may be left rested', () => {
    const g = pos({ leader: BROOK, deck: DECK_A.slice(0, 4), characters: [RESTED(COST3)] });
    useBrook(g);
    chooseNone(g);
    expect(g.card(at(g, 'p1', 'characters', COST3)).rested).toBe(true);
    expect(result(g)).toBeNull();
  });

  it('with fewer than 4 cards it trashes what is left, then sets a Character active', () => {
    const g = pos({ leader: BROOK, deck: DECK_A.slice(0, 3), characters: [RESTED(VN.c2)] });
    useBrook(g);
    expect(trash(g)).toHaveLength(3);
    expect(deck(g)).toEqual([]);
    choose(g, [at(g, 'p1', 'characters', VN.c2)]);
    expect(g.card(at(g, 'p1', 'characters', VN.c2)).rested).toBe(false);
  });

  it('with an empty deck the effect can still be used and sets a Character active', () => {
    const g = pos({ leader: BROOK, deck: [], characters: [RESTED(COST3)] });
    useBrook(g);
    expect(result(g)).toBeNull();
    choose(g, [at(g, 'p1', 'characters', COST3)]);
    expect(g.card(at(g, 'p1', 'characters', COST3)).rested).toBe(false);
  });

  it('[Once Per Turn]: a second activation is not offered', () => {
    const g = pos({ leader: BROOK, deck: times(12, VN.gordon) });
    useBrook(g);
    expect(abilities(g, g.leader('p1'))).toEqual([]);
    expect(deck(g)).toHaveLength(8);
  });

  it('does not lose when the deck is 0 during the turn: the game continues in the Main Phase', () => {
    const g = pos({ leader: BROOK, deck: [] });
    expect(result(g)).toBeNull();
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('loses at the end of the turn in which the deck became 0', () => {
    const g = pos({ leader: BROOK, deck: DECK_A.slice(0, 4) });
    useBrook(g);
    expect(result(g)).toBeNull();
    endTurn(g);
    expect(result(g)).toEqual(expect.objectContaining({ winner: 'p2' }));
  });

  it('loses at the end of the turn even if the deck already was 0 at turn start (drawn out in the Draw Phase)', () => {
    // p2's turn, p1 has exactly 1 card: p1's next Draw Phase empties the deck and does not lose.
    const g = pos({ leader: BROOK, deck: ['OP01-023'] }, {}, 'p2');
    endTurn(g);
    expect(atMain(g, 'p1')).toBe(true);
    expect(deck(g)).toEqual([]);
    expect(result(g)).toBeNull();
    endTurn(g);
    expect(result(g)).toEqual(expect.objectContaining({ winner: 'p2' }));
  });

  it('control: a deck at 0 for a Leader without Brook loses at once when it must draw', () => {
    const g = pos({ leader: LD.luffy, deck: ['OP01-023'] }, {}, 'p2');
    endTurn(g);
    expect(deck(g)).toEqual([]);
    expect(result(g)).toEqual(expect.objectContaining({ winner: 'p2' }));
  });
});
