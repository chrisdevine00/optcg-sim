/**
 * OP08-086 Ginrummy (Black Character, cost 2, 3000, Counter +1000).
 * "[On Play] If your opponent has a Character with a cost of 0, draw 2 cards and trash 2 cards
 *  from your hand."
 * Scenery: no Character in the card pool has a printed cost of 0, so the opponent's cost-0
 * Character is made by OP08-087 Scratchmen Apoo's [Activate: Main] (-1 cost this turn) on a
 * cost-1 Character. Hands use cards with different ids so the trash can be told apart.
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import {
  activate,
  canFinish,
  chars,
  deck,
  drive,
  hand,
  kind,
  mine,
  trash,
  V,
} from './helpers-op08-ind-g4.ts';
import type { TestGame } from '../../fixtures/index.ts';

const GIN = 'OP08-086';
const APOO = 'OP08-087';

/** p1 has Apoo and Ginrummy in hand (+ three distinct fillers); p2 has `p2chars`. */
function game(p2chars: string[], zeroFirst: boolean) {
  const g = mine({ characters: [APOO], hand: [GIN, V.c1, V.c2, V.c3] }, { characters: p2chars });
  if (zeroFirst) {
    activate(g, g.find('p1', 'characters', APOO));
    drive(g, 'p1', { want: [g.find('p2', 'characters', p2chars[0]!)] });
  }
  return g;
}

function playGin(g: TestGame) {
  play(g, g.find('p1', 'hand', GIN));
}

describe('OP08-086 Ginrummy: [On Play] if the opponent has a cost-0 Character, draw 2 then trash 2', () => {
  it('no opponent Characters: nothing is drawn or trashed', () => {
    const g = game([], false);
    playGin(g);
    expect(kind(g)).toBe('main');
    expect(hand(g)).toHaveLength(3);
    expect(trash(g)).toEqual([]);
    expect(deck(g)).toHaveLength(15);
  });

  it('an opponent Character with cost 1 does not meet the condition', () => {
    const g = game([V.c1], false);
    playGin(g);
    expect(kind(g)).toBe('main');
    expect(hand(g)).toHaveLength(3);
    expect(deck(g)).toHaveLength(15);
  });

  it('an opponent Character with cost 0 (cost 1 made 0 by Apoo this turn): draws 2', () => {
    const g = game([V.c1], true);
    expect(g.card(g.find('p2', 'characters', V.c1)).cost).toBe(0);
    playGin(g);
    // 3 in hand after playing, +2 drawn; the trash of 2 is still owed.
    expect(deck(g)).toHaveLength(13);
    expect(hand(g)).toHaveLength(5);
  });

  it('then trashes 2 cards of the player’s choice from the hand (a card just drawn may be chosen)', () => {
    const g = game([V.c1], true);
    playGin(g);
    drive(g, 'p1', {
      want: [g.find('p1', 'hand', V.c1), g.find('p1', 'hand', V.c2)],
    });
    expect(kind(g)).toBe('main');
    expect(trash(g).sort()).toEqual([V.c1, V.c2].sort());
    expect(hand(g).sort()).toEqual([V.c3, V.gordon, V.gordon].sort());
  });

  it('the trash is not optional: one card cannot finish the choice', () => {
    const g = game([V.c1], true);
    playGin(g);
    expect(kind(g)).toBe('choose');
    expect(canFinish(g)).toBe(false);
  });

  it('only a cost of exactly 0 counts: with a cost-0 and a cost-3 Character the condition holds', () => {
    const g = game([V.c1, V.c3], true);
    playGin(g);
    expect(deck(g)).toHaveLength(13);
  });

  it('the cost reduction is for this turn only: in the opponent’s next turn Mohji is cost 1 again', () => {
    const g = game([V.c1], true);
    expect(g.card(g.find('p2', 'characters', V.c1)).cost).toBe(0);
    g.act({ type: 'endTurn' });
    expect(g.card(g.find('p2', 'characters', V.c1)).cost).toBe(1);
  });

  it('Ginrummy itself stays on the field after its effect', () => {
    const g = game([V.c1], true);
    playGin(g);
    drive(g, 'p1');
    expect(chars(g)).toContain(GIN);
  });
});
