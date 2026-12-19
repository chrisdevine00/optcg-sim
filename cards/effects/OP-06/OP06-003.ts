import type { CardScript } from '../../src/dsl.ts';

/** OP06-003. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_003: CardScript = {
  cardId: 'OP06-003',
  textHash: '1452127b76b07a',
  verified: {
    source: 'cards/overrides/OP06-003.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'Look at 3; play up to 1 {Revolutionary Army} Character with 5000 power or less; rest to the bottom',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            lookAtTop: {
              n: 3,
              take: [
                {
                  pick: {
                    upTo: 1,
                  },
                  filter: {
                    all: [
                      {
                        category: ['Character'],
                      },
                      {
                        type: 'Revolutionary Army',
                      },
                      {
                        power: {
                          lte: 5000,
                        },
                      },
                    ],
                  },
                  to: 'play',
                },
              ],
              rest: 'bottomAnyOrder',
            },
          },
        },
      ],
    },
  ],
};
