import type { CardScript } from '../../src/dsl.ts';

/** OP07-041 Gloriosa. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_041: CardScript = {
  cardId: 'OP07-041',
  textHash: '1c9d3d47c98068',
  verified: {
    source: 'cards/overrides/OP07-041.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'Look at 5; reveal up to 1 [Amazon Lily] or [Kuja Pirates] type card other than [Gloriosa (Grandma Nyon)] and add it to your hand; place the rest at the bottom in any order',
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
                        any: [
                          {
                            type: 'Amazon Lily',
                          },
                          {
                            type: 'Kuja Pirates',
                          },
                        ],
                      },
                      {
                        not: {
                          name: 'Gloriosa (Grandma Nyon)',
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
  rulings: [
    'The self-exclusion is by the printed name [Gloriosa (Grandma Nyon)] (OP07-041, OP14-103); OP17-046 and EB05-052 are [Gloriosa], a different name, and can be added (review m6b-OP-07 R1)',
  ],
};
