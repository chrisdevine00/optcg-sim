/**
 * Bandai's official EB01 Q&A (qa_eb01.pdf), checked against the engine. One `it` per ruling, named
 * `Q<n>` after the row in docs/research/qa-audit/qa_eb01.json.
 */
import { describe, expect, it } from 'vitest';
import {
  endCounter,
  expectDecision,
  game,
  passBlock,
  PLAIN_BLUE,
  PURPLE,
  V,
} from '../cards/helpers.ts';
import { ENEL, ids } from '../cards/helpers-robin.ts';

describe('EB01-059 Kingdom Come', () => {
  it('Q23: with 2 Life each and 1 damage taken, the [Trigger] card does not count: only a cost of 3 or less can be K.O.d, not 4', () => {
    const KC = 'EB01-059';
    const g = game(
      { leader: ENEL, life: [KC, PURPLE] },
      {
        leader: PLAIN_BLUE,
        life: [PURPLE, PURPLE],
        characters: [V.c7, V.c4, V.c3],
      },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c7), target: g.leader('p1') });
    passBlock(g);
    endCounter(g);
    expectDecision(g, 'trigger', 'p1');
    g.act({ type: 'trigger', activate: true });
    expectDecision(g, 'choose', 'p1');
    const picks = g.legal().flatMap((a) => (a.type === 'pick' ? [a.choice] : []));
    // 1 Life of mine + 2 of theirs = 3.
    expect(picks).toEqual([g.find('p2', 'characters', V.c3)]);
    expect(ids(g, 'p2', 'characters')).toContain(V.c4);
  });
});
