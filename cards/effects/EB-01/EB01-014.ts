import type { CardScript } from '../../src/dsl.ts';

/** EB01-014 Sanji. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB01_014: CardScript = {
  cardId: 'EB01-014',
  textHash: '1752337c3da426',
  verified: {
    source: 'cards/overrides/EB01-014.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'rested-don',
      label: '[DON!! x1] [Your Turn] +1000 power for every 3 of your rested DON!!',
      kind: 'permanent',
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
                      donOnField: 'you',
                      state: 'rested',
                    },
                    3,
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
};
