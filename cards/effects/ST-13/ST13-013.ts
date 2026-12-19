import type { CardScript } from '../../src/dsl.ts';

/** ST13-013 Monkey.D.Garp. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST13_013: CardScript = {
  cardId: 'ST13-013',
  textHash: '0e21e32b126298',
  verified: {
    source: 'cards/overrides/ST13-013.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'Look at 5 cards from the top of your deck; reveal up to 1 [Sabo], [Portgas.D.Ace], or [Monkey.D.Luffy] with a cost of 5 or less and add it to your hand; place the rest at the bottom of your deck in any order',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            lookAtTop: {
              n: 5,
              take: [
                {
                  pick: { upTo: 1 },
                  filter: {
                    all: [
                      {
                        any: [
                          { name: 'Sabo' },
                          { name: 'Portgas.D.Ace' },
                          { name: 'Monkey.D.Luffy' },
                        ],
                      },
                      { cost: { lte: 5 } },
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
    'reading: any of the three names with a printed cost of 5 or less; up to 1, so nothing may be taken; the rest go to the bottom in an order you choose',
  ],
};
