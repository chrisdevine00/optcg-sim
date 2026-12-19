import type { CardScript } from '../../src/dsl.ts';

/** OP05-025 Gladius. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_025: CardScript = {
  cardId: 'OP05-025',
  textHash: '07111404e4a3a5',
  verified: {
    source: 'cards/overrides/OP05-025.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        "You may rest this Character: rest up to 1 of your opponent's Characters with a cost of 3 or less",
      kind: 'activate',
      when: 'activateMain',
      cost: [{ restSelf: true }],
      effect: [
        {
          do: {
            rest: {
              from: 'characters',
              owner: 'opponent',
              filter: { cost: { lte: 3 } },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
  ],
};
