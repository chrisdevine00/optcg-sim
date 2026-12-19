import type { CardScript } from '../../src/dsl.ts';

/** OP07-037 More Pizza!!. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_037: CardScript = {
  cardId: 'OP07-037',
  textHash: '1622ed1526b416',
  verified: {
    source: 'cards/overrides/OP07-037.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label:
        'Look at 5; reveal up to 1 [Supernovas] type card other than [More Pizza!!] and add it to your hand; place the rest at the bottom in any order',
      kind: 'activate',
      when: 'main',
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
                        type: 'Supernovas',
                      },
                      {
                        not: {
                          name: 'More Pizza!!',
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
    {
      id: 'trigger',
      label: 'Draw 1 card',
      kind: 'trigger',
      effect: [
        {
          do: {
            draw: 1,
          },
        },
      ],
    },
  ],
};
