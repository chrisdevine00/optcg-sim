/**
 * Bandai's official OP07 Q&A (qa_op07.pdf), checked against the engine. One `it` per ruling, named
 * `Q<n>` after the row in docs/research/qa-audit/qa_op07.json.
 */
import { describe, expect, it } from 'vitest';
import { withAbilities, type Ability } from '../../src/testing.ts';
import { accept, game, payDon, PLAIN_BLUE, pick } from '../cards/helpers.ts';
import { cardsOf } from '../cards/helpers-luffyace.ts';

describe('OP07-064 Sanji', () => {
  it("Q19: after ST10-001 Trafalgar Law's DON!! -3 cost Sanji costs 3 less in hand, so its effect can play it (cost 4 or less)", () => {
    // ST10-001 is not scripted: its [Activate: Main] text is planted.
    const LAW = 'ST10-001';
    const g = game(
      { leader: LAW, hand: ['OP07-064'], costArea: { active: 5, rested: 0 } },
      { leader: PLAIN_BLUE, costArea: { active: 5, rested: 0 } },
    );
    expect(g.card(g.find('p1', 'hand', 'OP07-064')).cost).toBe(6);
    g.state = withAbilities(g.state, LAW, [
      {
        id: 'main',
        kind: 'activate',
        when: 'activateMain',
        oncePerTurn: true,
        cost: [{ donMinus: 3 }],
        costOptional: true,
        effect: [
          {
            do: {
              play: {
                what: {
                  from: 'hand',
                  owner: 'you',
                  filter: { all: [{ category: ['Character'] }, { cost: { lte: 4 } }] },
                  pick: { upTo: 1 },
                },
              },
            },
          },
        ],
      } as unknown as Ability,
    ]);
    g.act({ type: 'activate', card: g.leader('p1'), ability: 'main' });
    accept(g);
    payDon(g);
    pick(g, [g.find('p1', 'hand', 'OP07-064')]);
    expect(cardsOf(g, 'p1', 'characters')).toEqual(['OP07-064']);
  });
});
