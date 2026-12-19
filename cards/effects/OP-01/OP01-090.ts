import type { CardScript } from '../../src/dsl.ts';

/** OP01-090 Baroque Works. Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g4.md). */
export const OP01_090: CardScript = {
  cardId: 'OP01-090',
  textHash: '0ffa00f764fba1',
  verified: {
    source: 'cards/overrides/OP01-090.json (Limitless OP-01 text page and card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'main',
      label:
        '[Main] Look at 5; reveal up to 1 "Baroque Works" type card other than [Baroque Works] and add it to your hand; the rest at the bottom in any order',
      kind: 'activate',
      when: 'main',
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
                        type: 'Baroque Works',
                      },
                      {
                        not: {
                          name: 'Baroque Works',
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
    'reading: the quoted type is the exact type {Baroque Works}; any category; a card named [Baroque Works] is excluded; may take nothing (CR 8-4-4-2)',
  ],
};
