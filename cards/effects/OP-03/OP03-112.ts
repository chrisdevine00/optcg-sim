import type { CardScript } from '../../src/dsl.ts';

/** OP03-112 Charlotte Pudding. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP03_112: CardScript = {
  cardId: 'OP03-112',
  textHash: '08349977fdc824',
  verified: {
    source:
      'cards/overrides/OP03-112.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'Look at 4; reveal up to 1 [Sanji] or {Big Mom Pirates} card other than [Charlotte Pudding] and add it to your hand; the rest at the bottom in any order',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            lookAtTop: {
              n: 4,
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
                            name: 'Sanji',
                          },
                          {
                            type: 'Big Mom Pirates',
                          },
                        ],
                      },
                      {
                        not: {
                          name: 'Charlotte Pudding',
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
    'QA-OP03 Q45: a [Sanji] without the {Big Mom Pirates} type may be taken; "up to 1" may take nothing',
  ],
};
