import type { CardScript } from '../../src/dsl.ts';

/** OP06-067 Vinsmoke Yonji. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_067: CardScript = {
  cardId: 'OP06-067',
  textHash: '0bf882a22b4d6c',
  verified: {
    source:
      'cards/overrides/OP06-067.json (official card list / Limitless page cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'power',
      label:
        "If you have DON!! equal or fewer than your opponent's, this Character gains +1000 power",
      kind: 'permanent',
      conditions: [
        {
          cmp: [
            {
              donOnField: 'you',
            },
            '<=',
            {
              donOnField: 'opponent',
            },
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
    'reading R14: `donOnField` counts the cost area and given DON!!; read live, so the bonus comes and goes as the counts change',
  ],
};
