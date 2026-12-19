import type { CardScript } from '../../src/dsl.ts';

/** OP06-085 Kumacy. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_085: CardScript = {
  cardId: 'OP06-085',
  textHash: '103ea95740baa6',
  verified: {
    source:
      'cards/overrides/OP06-085.json (official card list / Limitless page cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'power',
      label: '[DON!! x2][Your Turn] +1000 power for every 5 cards in your trash',
      kind: 'permanent',
      conditions: [
        {
          donGiven: 2,
        },
        {
          yourTurn: true,
        },
      ],
      apply: [
        {
          power: {
            target: {
              from: 'self',
              owner: 'you',
            },
            amount: {
              mul: [
                {
                  div: [
                    {
                      trash: 'you',
                    },
                    5,
                  ],
                },
                1000,
              ],
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading (as OP18-045): +1000 per full 5 cards in your own trash (floor), counted live',
  ],
};
