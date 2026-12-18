import type { CardScript } from '../../src/dsl.ts';

/** OP07-023 Caribou. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_023: CardScript = {
  cardId: 'OP07-023',
  textHash: '018e14e359a316',
  verified: {
    source: 'cards/overrides/OP07-023.json (card text in cards/data)',
    date: '2026-12-18',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'rested-don',
      label: 'If you have 6 or more rested DON!! cards, this Character gains +1000 power',
      kind: 'permanent',
      conditions: [
        {
          cmp: [
            {
              donOnField: 'you',
              state: 'rested',
            },
            '>=',
            6,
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
            amount: 1000,
          },
        },
      ],
    },
  ],
  rulings: [
    'Reading (R14, as OP12-021): rested DON!! of the cost area only; DON!! given to cards are not counted; 6 is in, 5 is out',
  ],
};
