import type { CardScript } from '../../src/dsl.ts';

/** OP08-054 You Can't Take Our King This Early in the Game.. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_054: CardScript = {
  cardId: 'OP08-054',
  textHash: '0fb9e371557799',
  verified: {
    source: 'cards/overrides/OP08-054.json (Limitless page, cross-checked 2026-12-18)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'counter',
      label:
        'Up to 1 of your Leader or Characters gains +3000 power during this battle; then reveal 1 from the top of your deck and play up to 1 Whitebeard Pirates Character with cost 3 or less, place the rest at the top or bottom',
      kind: 'activate',
      when: 'counter',
      effect: [
        {
          do: {
            power: {
              target: {
                from: ['leader', 'characters'],
                owner: 'you',
                pick: {
                  upTo: 1,
                },
              },
              amount: 3000,
              duration: 'battle',
            },
          },
        },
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
                      typeIncludes: 'Whitebeard Pirates',
                    },
                    {
                      cost: {
                        lte: 3,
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
                  rest: 'topOrBottomAnyOrder',
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: ['R15: as OP08-052 with cost 3 or less; the +3000 does not depend on the reveal'],
};
