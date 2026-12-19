import type { CardScript } from '../../src/dsl.ts';

/** OP08-093 X.Drake. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_093: CardScript = {
  cardId: 'OP08-093',
  textHash: '17a8b40300447f',
  verified: {
    source: 'cards/overrides/OP08-093.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'don-cost',
      label: '[DON!! x1] This Character gains +2 cost',
      kind: 'permanent',
      conditions: [
        {
          donGiven: 1,
        },
      ],
      apply: [
        {
          cost: {
            target: {
              from: 'self',
              owner: 'you',
            },
            amount: 2,
          },
        },
      ],
    },
  ],
};
