import type { CardScript } from '../../src/dsl.ts';

/** ST37-008 Roronoa Zoro. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST37_008: CardScript = {
  cardId: 'ST37-008',
  textHash: '1ffcd5632005f9',
  verified: {
    source: 'cards/overrides/ST37-008.json (card text in cards/data)',
    date: '2026-12-15',
  },
  abilities: [
    {
      id: 'boost',
      label: '[DON!! x1] This Character gains +1000 power',
      kind: 'permanent',
      conditions: [
        {
          donGiven: 1,
        },
      ],
      apply: [
        {
          power: {
            target: {
              from: 'self',
              owner: 'you',
            },
            amount: 1000,
          },
        },
      ],
    },
  ],
  rulings: [
    "reading: there is no [Your Turn], but DON!! are only given on your own turn unless an effect leaves them there, so it applies on either player's turn",
  ],
};
