import type { CardScript } from '../../src/dsl.ts';

/** EB01-009 Just Shut Up and Come with Us!!!!. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB01_009: CardScript = {
  cardId: 'EB01-009',
  textHash: '0634938da8afd7',
  verified: {
    source: 'cards/overrides/EB01-009.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'counter',
      label:
        'Look at 5 cards; play up to 1 {Animal} Character with cost 3 or less; rest to the bottom',
      kind: 'activate',
      when: 'counter',
      effect: [
        {
          do: {
            lookAtTop: {
              n: 5,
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
                        type: 'Animal',
                      },
                      {
                        cost: {
                          lte: 3,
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
