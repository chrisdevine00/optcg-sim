import type { CardScript } from '../../src/dsl.ts';

/** OP08-034 Wanda. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_034: CardScript = {
  cardId: 'OP08-034',
  textHash: '0bbf8b29150d73',
  verified: {
    source: 'cards/overrides/OP08-034.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'Look at 5; reveal up to 1 {Minks} card other than [Wanda] and add it to your hand; rest to the bottom in any order',
      kind: 'auto',
      when: ['onPlay'],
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
                        type: 'Minks',
                      },
                      {
                        not: {
                          name: 'Wanda',
                        },
                      },
                    ],
                  },
                  reveal: true,
                  to: 'hand',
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
