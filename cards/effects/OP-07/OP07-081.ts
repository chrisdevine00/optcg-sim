import type { CardScript } from '../../src/dsl.ts';

/** OP07-081 Kalifa. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_081: CardScript = {
  cardId: 'OP07-081',
  textHash: '05397305585d0d',
  verified: {
    source: 'cards/overrides/OP07-081.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'cost-down',
      kind: 'permanent',
      label: "[DON!! x1] [Your Turn] Give all of your opponent's Characters -1 cost",
      conditions: [
        {
          donGiven: 1,
        },
        {
          yourTurn: true,
        },
      ],
      apply: [
        {
          cost: {
            target: {
              from: 'characters',
              owner: 'opponent',
            },
            amount: -1,
          },
        },
      ],
    },
  ],
  rulings: [
    'reading: a permanent while a DON!! is given to Kalifa on your turn (also Characters the opponent plays later); the opposing Leader has no cost',
  ],
};
