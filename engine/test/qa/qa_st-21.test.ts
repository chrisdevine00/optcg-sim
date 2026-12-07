/**
 * Bandai's official ST21 Q&A (qa_st-21.pdf), checked against the engine. One `it` per ruling, named
 * `Q<n>` after the row in docs/research/qa-audit/qa_st-21.json.
 */
import { describe, expect, it } from 'vitest';
import { expectDecision, game, PLAIN_BLUE, pick } from '../cards/helpers.ts';
import { koBy } from '../cards/helpers-w3s.ts';
import { SHC_LEADER } from '../cards/helpers-st1821.ts';

describe('ST21-015 Roronoa Zoro', () => {
  it('Q3: Yasopp played by [On K.O.] on the opponent turn: "until the end of your opponent\'s next turn" ends with that same turn', () => {
    const YASOPP = 'OP09-013';
    const g = game(
      { leader: SHC_LEADER, characters: ['ST21-015'], hand: [YASOPP] },
      { leader: PLAIN_BLUE },
      { turn: 4, activePlayer: 'p2' },
    );
    koBy(g, 'p1', 'ST21-015', 'p2');
    pick(g, [g.find('p1', 'hand', YASOPP)]);
    // Yasopp's [On Play] now resolves for the Leader.
    if (g.legal().some((a) => a.type === 'pick')) pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(6000);
    // p2 ends the turn: the bonus is gone at the end of this same turn, not kept for p2's next one.
    expectDecision(g, 'main', 'p2');
    g.act({ type: 'endTurn' });
    expect(g.power(g.leader('p1'))).toBe(5000);
  });
});
