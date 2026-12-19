import type { CardScript } from '../../src/dsl.ts';

/** OP05-036 Monet. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_036: CardScript = {
  cardId: 'OP05-036',
  textHash: '1b094108476285',
  verified: {
    source: 'cards/overrides/OP05-036.json (card text in cards/data)',
    date: '2026-11-24',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'on-block',
      label: "Rest up to 1 of your opponent's Characters with a cost of 4 or less",
      kind: 'auto',
      when: ['onBlock'],
      effect: [
        {
          do: {
            rest: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                cost: {
                  lte: 4,
                },
              },
              pick: {
                upTo: 1,
              },
            },
          },
        },
      ],
    },
  ],
};
