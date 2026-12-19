import type { CardScript } from '../../src/dsl.ts';

/** OP06-088 Sai. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_088: CardScript = {
  cardId: 'OP06-088',
  textHash: '11402266c74c9e',
  verified: {
    source: 'cards/overrides/OP06-088.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'power',
      label: 'If your Leader is {Dressrosa} and active, +2000 power',
      kind: 'permanent',
      conditions: [
        {
          leader: {
            all: [
              {
                type: 'Dressrosa',
              },
              {
                state: 'active',
              },
            ],
          },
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
