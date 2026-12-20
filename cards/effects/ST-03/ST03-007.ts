import type { CardScript } from '../../src/dsl.ts';

/** ST03-007 Sentomaru. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST03_007: CardScript = {
  cardId: 'ST03-007',
  textHash: '1ecbba5fcc9a1d',
  verified: {
    source: 'cards/overrides/ST03-007.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        '[DON!! x1] Rest 2 DON!!: play up to 1 [Pacifista] with a cost of 4 or less from your deck, then shuffle your deck',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      conditions: [
        {
          donGiven: 1,
        },
      ],
      cost: [
        {
          restDon: 2,
        },
      ],
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'deck',
                owner: 'you',
                filter: {
                  all: [
                    {
                      category: ['Character'],
                    },
                    {
                      name: 'Pacifista',
                    },
                    {
                      cost: {
                        lte: 4,
                      },
                    },
                  ],
                },
                pick: {
                  upTo: 1,
                },
              },
            },
          },
        },
        {
          do: {
            shuffleDeck: 'you',
          },
        },
      ],
    },
  ],
  rulings: ['QA-ST03 Q45: the deck is shuffled even with no [Pacifista] in it'],
};
