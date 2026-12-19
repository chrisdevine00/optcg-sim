import type { CardScript } from '../../src/dsl.ts';

/** OP07-004 Curly.Dadan. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_004: CardScript = {
  cardId: 'OP07-004',
  textHash: '1785ba7a519ebf',
  verified: {
    source: 'cards/overrides/OP07-004.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'You may trash 1 card from your hand: look at 5; reveal up to 1 Character with 2000 power or less and add it to your hand; place the rest at the bottom in any order',
      kind: 'auto',
      when: ['onPlay'],
      cost: [
        {
          trash: {
            from: 'hand',
            owner: 'you',
            pick: {
              exactly: 1,
            },
          },
        },
      ],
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
                        power: {
                          lte: 2000,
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
    'Reading: the power limit reads the printed power of the cards in the deck; the cost needs a card in hand (with an empty hand the ability is not offered); the search may take nothing',
  ],
};
