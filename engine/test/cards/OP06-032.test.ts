/** OP06-032 Hammond: [Blocker] only. */
import { describe, expect, it } from 'vitest';
import { expectDecision, game, PLAIN_BLUE, V } from './helpers.ts';
import { RED_LEADER } from './helpers-op06g2.ts';

describe('OP06-032 Hammond', () => {
  it('has [Blocker] and can block an attack on the Leader', () => {
    const g = game(
      { leader: RED_LEADER, characters: ['OP06-032'] },
      { leader: PLAIN_BLUE, characters: [V.c4] },
      { turn: 4, activePlayer: 'p2' },
    );
    expect(g.card(g.find('p1', 'characters', 'OP06-032')).keywords).toContain('Blocker');
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c4), target: g.leader('p1') });
    expectDecision(g, 'block', 'p1');
    const blocker = g.find('p1', 'characters', 'OP06-032');
    expect(g.isLegal({ type: 'block', blocker, player: 'p1' })).toBe(true);
    g.act({ type: 'block', blocker });
    expect(g.card(blocker).rested).toBe(true);
  });
});
