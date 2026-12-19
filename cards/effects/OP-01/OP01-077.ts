import type { CardScript } from '../../src/dsl.ts';

/** OP01-077 Perona. Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g4.md). */
export const OP01_077: CardScript = {
  cardId: 'OP01-077',
  textHash: '17eec0f71ca3ed',
  verified: {
    source: 'cards/overrides/OP01-077.json (Limitless OP-01 text page and card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        '[On Play] Look at 5 cards from the top of your deck and place them at the top or bottom in any order',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            lookAtTop: {
              n: 5,
              take: [],
              rest: 'topOrBottomAnyOrder',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP01 Q61 and R14: all 5 cards go to the top or all to the bottom, in an order you choose',
    'QA-OP01 Q62: usable with 4 or fewer cards in the deck',
  ],
};
