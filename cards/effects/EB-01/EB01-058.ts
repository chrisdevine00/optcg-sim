import type { CardScript } from '../../src/dsl.ts';

/** EB01-058 Mont Blanc Cricket. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB01_058: CardScript = {
  cardId: 'EB01-058',
  textHash: '1f8a5d418b5a7a',
  verified: {
    source: 'cards/overrides/EB01-058.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'power',
      label:
        '[DON!! x1] [Your Turn] If you have 2 or less Life cards, this Character gains +2000 power',
      kind: 'permanent',
      conditions: [
        {
          donGiven: 1,
        },
        {
          yourTurn: true,
        },
        {
          cmp: [
            {
              life: 'you',
            },
            '<=',
            2,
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
