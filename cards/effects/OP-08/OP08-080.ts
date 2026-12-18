import type { CardScript } from '../../src/dsl.ts';

/** OP08-080 Queen. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_080: CardScript = {
  cardId: 'OP08-080',
  textHash: '118b31d4b75b8c',
  verified: {
    source: 'cards/overrides/OP08-080.json (Limitless page, cross-checked 2026-11-24)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'Look at 5, reveal up to 1 {Animal Kingdom Pirates} card other than [Queen] to your hand, place the rest at the bottom in any order',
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
                        type: 'Animal Kingdom Pirates',
                      },
                      {
                        not: {
                          name: 'Queen',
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
