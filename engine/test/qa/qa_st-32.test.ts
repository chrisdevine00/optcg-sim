/**
 * Bandai's official ST32 Q&A (qa_st-32.pdf), checked against the engine. One `it` per ruling, named
 * `Q<n>` after the row in docs/research/qa-audit/qa_st-32.json.
 */
import { describe, expect, it } from 'vitest';
import { game, play, PLAIN_BLUE, V } from '../cards/helpers.ts';
import { canAttack, donArea, NONSLASH_LEADER } from '../cards/helpers-stg1.ts';

describe('ST32-005 Roronoa Zoro', () => {
  it('Q2: on the first turn of the game this Character cannot attack, even a rested Character', () => {
    const g = game(
      { leader: NONSLASH_LEADER, hand: ['ST32-005'], ...donArea(1) },
      { leader: PLAIN_BLUE, characters: [{ card: V.c4, rested: true }] },
      { turn: 1, activePlayer: 'p1', firstPlayer: 'p1' },
    );
    play(g, 'ST32-005');
    const me = g.find('p1', 'characters', 'ST32-005');
    expect(g.card(me).keywords).toContain('Rush: Character');
    expect(canAttack(g, me, g.find('p2', 'characters', V.c4))).toBe(false);
    expect(canAttack(g, me, g.leader('p2'))).toBe(false);
  });
});
