import type { CardScript } from '../../src/dsl.ts';

/** OP06-007. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_007: CardScript = {
  cardId: 'OP06-007',
  textHash: '017efc73821eb5',
  verified: {
    source: 'cards/overrides/OP06-007.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label: 'K.O. up to 1 opponent Character with 10000 power or less',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                power: {
                  lte: 10000,
                },
              },
              pick: {
                upTo: 1,
              },
            },
          },
        },
      ],
    },
  ],
};
