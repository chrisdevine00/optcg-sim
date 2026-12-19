import type { CardScript } from '../../src/dsl.ts';

/** OP01-078 Boa Hancock. Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g4.md). */
export const OP01_078: CardScript = {
  cardId: 'OP01-078',
  textHash: '1e0ae21c7a66ef',
  verified: {
    source: 'cards/overrides/OP01-078.json (Limitless OP-01 text page and card text in cards/data)',
    date: '2026-12-19',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'draw',
      label:
        '[DON!! x1] [When Attacking]/[On Block] Draw 1 card if you have 5 or less cards in your hand',
      kind: 'auto',
      when: ['whenAttacking', 'onBlock'],
      conditions: [
        {
          donGiven: 1,
        },
      ],
      effect: [
        {
          if: {
            cmp: [
              {
                hand: 'you',
              },
              '<=',
              5,
            ],
          },
          then: [
            {
              do: {
                draw: 1,
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'reading R2: the "if" has no colon: an effect if, read when the effect resolves; [DON!! x1] gates both timings',
  ],
};
