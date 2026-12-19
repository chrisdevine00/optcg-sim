import type { CardScript } from '../../src/dsl.ts';

/** OP02-022 Whitebeard Pirates. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP02_022: CardScript = {
  cardId: 'OP02-022',
  textHash: '0266feecf86769',
  verified: {
    source: 'cards/overrides/OP02-022.json (Limitless OP-02 text page, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      kind: 'activate',
      when: 'main',
      label:
        'Look at 5; reveal up to 1 {Whitebeard Pirates} Character and add it to your hand; the rest to the bottom in any order',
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
                        typeIncludes: 'Whitebeard Pirates',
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
      label: "Activate this card's [Main] effect",
      effect: [
        {
          do: {
            activate: {
              ability: 'main',
              of: 'self',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading (as EB02-058): "up to 1" may take nothing even with a match; the rest go to the bottom in an order the owner picks; the type filter matches a type including "Whitebeard Pirates"',
  ],
};
