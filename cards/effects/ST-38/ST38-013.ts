import type { CardScript } from '../../src/dsl.ts';

/** ST38-013 Mr.5(Gem). Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST38_013: CardScript = {
  cardId: 'ST38-013',
  textHash: '130cdcab83bb01',
  verified: {
    source: 'cards/overrides/ST38-013.json (card text in cards/data)',
    date: '2026-12-15',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'If your Leader\'s type includes "Baroque Works" and your opponent has 2 or more Characters with a base cost of 4 or more, K.O. up to 1 of your opponent\'s Characters with a cost of 5 or less',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: {
            all: [
              {
                leader: {
                  typeIncludes: 'Baroque Works',
                },
              },
              {
                cmp: [
                  {
                    count: {
                      from: 'characters',
                      owner: 'opponent',
                      filter: {
                        baseCost: {
                          gte: 4,
                        },
                      },
                    },
                  },
                  '>=',
                  2,
                ],
              },
            ],
          },
          then: [
            {
              do: {
                ko: {
                  from: 'characters',
                  owner: 'opponent',
                  filter: {
                    cost: {
                      lte: 5,
                    },
                  },
                  pick: {
                    upTo: 1,
                  },
                },
              },
            },
          ],
        },
      ],
    },
    {
      id: 'on-ko',
      label: 'If your opponent has 6 or more cards in their hand, they trash 2',
      kind: 'auto',
      when: ['onKO'],
      effect: [
        {
          if: {
            cmp: [
              {
                hand: 'opponent',
              },
              '>=',
              6,
            ],
          },
          then: [
            {
              do: {
                trashFromHand: {
                  from: 'hand',
                  owner: 'opponent',
                  chooser: 'opponent',
                  pick: {
                    exactly: 2,
                  },
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'QA-ST38 ST38-013: the opponent chooses the 2 cards they trash',
    'reading: the count reads base cost, the K.O. reads current cost',
  ],
};
