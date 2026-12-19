import type { CardScript } from '../../src/dsl.ts';

/** OP06-119 Sanji. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_119: CardScript = {
  cardId: 'OP06-119',
  textHash: '0ed2fd4e8aba2a',
  verified: {
    source: 'cards/overrides/OP06-119.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'Reveal 1 card from the top of your deck and play up to 1 Character with cost 9 or less other than [Sanji]; place the rest at the bottom of your deck',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            reveal: {
              from: 'deckTop',
              n: 1,
              bind: 'revealed',
            },
          },
        },
        {
          do: {
            play: {
              what: {
                from: 'deckTop',
                owner: 'you',
                filter: {
                  all: [
                    {
                      ref: 'revealed',
                    },
                    {
                      category: ['Character'],
                    },
                    {
                      cost: {
                        lte: 9,
                      },
                    },
                    {
                      not: {
                        name: 'Sanji',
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
          label: 'played',
        },
        {
          if: {
            not: {
              did: 'played',
            },
          },
          then: [
            {
              do: {
                lookAtTop: {
                  n: 1,
                  take: [],
                  rest: 'bottomAnyOrder',
                },
              },
            },
          ],
        },
      ],
    },
  ],
};
