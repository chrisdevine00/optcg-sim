/** OP06-054 Borsalino. */
import { describe, expect, it } from 'vitest';
import { applyOp } from '../../src/testing.ts';
import { endCounter, expectDecision, game, PLAIN_BLUE, times, V } from './helpers.ts';
import { RED_LEADER } from './helpers-op06g2.ts';

const ID = 'OP06-054';
const board = (n: number) =>
  game(
    { leader: RED_LEADER, characters: [ID], hand: times(n, V.c1), deck: times(5, V.c2) },
    { leader: PLAIN_BLUE, characters: [V.c7] },
    { turn: 4, activePlayer: 'p2' },
  );
const hasBlocker = (g: ReturnType<typeof board>) =>
  g.card(g.find('p1', 'characters', ID)).keywords.includes('Blocker');

describe('OP06-054 Borsalino', () => {
  it('with 5 or less cards in your hand, this Character gains [Blocker]', () => {
    expect(hasBlocker(board(5))).toBe(true);
    expect(hasBlocker(board(0))).toBe(true);
  });

  it('with 6 or more cards in your hand it has no [Blocker]', () => {
    expect(hasBlocker(board(6))).toBe(false);
  });

  it('can block an attack on your Leader while it has [Blocker]', () => {
    const g = board(4);
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c7), target: g.leader('p1') });
    expectDecision(g, 'block', 'p1');
    g.act({ type: 'block', blocker: g.find('p1', 'characters', ID) });
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
  });

  it('cannot block with 6 cards in hand', () => {
    const g = board(6);
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c7), target: g.leader('p1') });
    expect(
      g.isLegal({ type: 'block', blocker: g.find('p1', 'characters', ID), player: 'p1' }),
    ).toBe(false);
  });

  it('Q24: if the hand grows to 6 after the block, the battle goes on with this Character as the target', () => {
    const g = board(5);
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c7), target: g.leader('p1') });
    g.act({ type: 'block', blocker: g.find('p1', 'characters', ID) });
    g.state = applyOp(g.state, { op: 'draw', player: 'p1', n: 1 }).state;
    expect(hasBlocker(g)).toBe(false);
    endCounter(g);
    // Borsalino (4000) took the 9000 attack, not the Leader.
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(g.life('p1')).toBe(3);
  });
});
