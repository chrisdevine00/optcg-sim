import type { CardScript } from '../../src/dsl.ts';

/** EB01-024 Hamlet. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB01_024: CardScript = {
  cardId: 'EB01-024',
  textHash: '0d8c7610e0c849',
  verified: {
    source: 'cards/overrides/EB01-024.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'smile-boost',
      label:
        'If you have 4 or less cards in your hand, all of your {SMILE} Characters gain +1000 power',
      kind: 'permanent',
      conditions: [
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
              from: 'characters',
              owner: 'you',
              filter: {
                type: 'SMILE',
              },
            },
            amount: 1000,
          },
        },
      ],
    },
  ],
  rulings: ['QA-EB01 EB01-024: Hamlet itself gets the +1000'],
};
