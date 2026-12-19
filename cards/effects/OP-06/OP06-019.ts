import type { CardScript } from '../../src/dsl.ts';

/** OP06-019. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_019: CardScript = {
  cardId: 'OP06-019',
  textHash: '089e73a11763ab',
  verified: {
    source: 'cards/overrides/OP06-019.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label: 'K.O. up to 1 opponent Character with 5000 power or less',
      kind: 'activate',
      when: 'main',
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                power: {
                  lte: 5000,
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
    {
      id: 'trigger',
      label: 'K.O. up to 1 opponent Character with 4000 power or less',
      kind: 'trigger',
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                power: {
                  lte: 4000,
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
