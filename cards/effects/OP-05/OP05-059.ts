import type { CardScript } from '../../src/dsl.ts';

/** OP05-059 Let Us Begin the World of Violence!!!. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_059: CardScript = {
  cardId: 'OP05-059',
  textHash: '02c75667904036',
  verified: {
    source: 'cards/overrides/OP05-059.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label:
        "If your Leader is multicolored, draw 1, then return up to 1 Character with cost 5 or less to the owner's hand",
      kind: 'activate',
      when: 'main',
      // "If X, A. Then, B." (owner, 2026-12-21; CR 4-10-2, 8-3-3): B is inside the condition.
      effect: [
        {
          if: { leader: { multicolor: true } },
          then: [
            { do: { draw: 1 } },
            {
              do: {
                move: {
                  what: {
                    from: 'characters',
                    owner: 'any',
                    filter: { cost: { lte: 5 } },
                    pick: { upTo: 1 },
                  },
                  to: { zone: 'hand' },
                },
              },
            },
          ],
        },
      ],
    },
    {
      id: 'trigger',
      label: 'If your Leader is multicolored, draw 2 cards',
      kind: 'trigger',
      effect: [{ if: { leader: { multicolor: true } }, then: [{ do: { draw: 2 } }] }],
    },
  ],
  rulings: [
    'owner (2026-12-21; CR 4-10-2, 8-3-3, QA-OP08 Q19, QA-EB01 Q12): "Then, return up to 1 Character" follows the multicolor condition: with a single-color Leader nothing happens; with a multicolored one the return happens even if the draw does not',
  ],
};
