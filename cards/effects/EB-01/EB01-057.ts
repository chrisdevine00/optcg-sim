import type { CardScript } from '../../src/dsl.ts';

/** EB01-057 Shirahoshi. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB01_057: CardScript = {
  cardId: 'EB01-057',
  textHash: '132ff0c55c4b72',
  verified: {
    source: 'cards/overrides/EB01-057.json (card text in cards/data)',
    date: '2026-12-18',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'on-ko',
      label:
        "When K.O.'d by your opponent's effect, add up to 1 card from the top of your deck to the top of your Life cards",
      kind: 'auto',
      when: ['onKO'],
      conditions: [
        {
          koCause: 'opponentEffect',
        },
      ],
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'deckTop',
                owner: 'you',
                pick: {
                  upTo: 1,
                },
              },
              to: {
                zone: 'life',
                position: 'top',
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading (R11, OP11-024): "K.O.\'d by your opponent\'s effect" excludes battle and your own effects',
  ],
};
