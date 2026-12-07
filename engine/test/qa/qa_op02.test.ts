/**
 * Bandai's official OP02 Q&A (qa_op02.pdf), checked against the engine. One `it` per ruling, named
 * `Q<n>` after the row in docs/research/qa-audit/qa_op02.json.
 */
import { describe, expect, it } from 'vitest';
import { expectDecision, game, pick, play, PLAIN_BLUE, V } from '../cards/helpers.ts';
import { offers, WB_LEADER } from '../cards/helpers-stg2.ts';

describe('OP02-013 Portgas.D.Ace', () => {
  it('Q10: the same Character cannot be chosen twice to take -6000 power', () => {
    const g = game(
      { leader: WB_LEADER, hand: ['OP02-013'], costArea: { active: 7, rested: 0 } },
      { leader: PLAIN_BLUE, characters: [V.c5] },
    );
    play(g, 'OP02-013');
    expect(offers(g)).toHaveLength(1);
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expectDecision(g, 'main', 'p1');
    expect(g.power(g.find('p2', 'characters', V.c5))).toBe(4000);
  });
});
