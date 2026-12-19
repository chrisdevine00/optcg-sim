import type { CardScript } from '../../src/dsl.ts';

/** ST13-019 The Three Brothers' Bond. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST13_019: CardScript = {
  cardId: 'ST13-019',
  textHash: '10bb2c79b9c480',
  verified: {
    source: 'cards/overrides/ST13-019.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label:
        'Look at 5 cards from the top of your deck; reveal up to 1 [Sabo], [Portgas.D.Ace], or [Monkey.D.Luffy] with a cost of 5 or less and add it to your hand; place the rest at the bottom of your deck in any order',
      kind: 'activate',
      when: 'main',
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
    {
      id: 'trigger',
      label: "Activate this card's [Main] effect",
      kind: 'trigger',
      effect: [{ do: { activate: { ability: 'main', of: 'self' } } }],
    },
  ],
  rulings: [
    'reading: as ST13-013 Monkey.D.Garp; the [Trigger] activates the [Main] effect, which is not played from the hand, so it costs no DON!!',
  ],
};
