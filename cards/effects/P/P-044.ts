import type { CardScript } from '../../src/dsl.ts';

/** P-044 Sabo. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_044: CardScript = {
  cardId: 'P-044',
  textHash: '0dd62b82b0744e',
  verified: {
    source: 'cards/overrides/P-044.json (card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'power',
      label:
        '[DON!! x1] If you have 4 or less cards in your hand, this Character gains +2000 power',
      kind: 'permanent',
      conditions: [
        {
          donGiven: 1,
        },
        {
          cmp: [
            {
              hand: 'you',
            },
            '<=',
            4,
          ],
        },
      ],
      apply: [
        {
          power: {
            target: {
              from: 'self',
              owner: 'you',
            },
            amount: 2000,
          },
        },
      ],
    },
  ],
};
