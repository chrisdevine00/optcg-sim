import type { CardScript } from '../../src/dsl.ts';

/** OP07-114 He Possesses the World's Most Brilliant Mind. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_114: CardScript = {
  cardId: 'OP07-114',
  textHash: '1b561d0eb664d6',
  verified: {
    source: 'cards/overrides/OP07-114.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      kind: 'activate',
      when: 'main',
      label: 'Look at 5; add up to 1 {Egghead} card other than this one to your hand',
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
                        type: 'Egghead',
                      },
                      {
                        not: {
                          name: "He Possesses the World's Most Brilliant Mind",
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
      kind: 'trigger',
      label: 'Draw 1 card',
      effect: [
        {
          do: {
            draw: 1,
          },
        },
      ],
    },
  ],
  rulings: [
    'reading (QA-OP07 Q30 as OP07-111): the card added is revealed; the search may take nothing',
  ],
};
