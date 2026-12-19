import type { CardScript } from '../../src/dsl.ts';

/** OP08-052 Portgas.D.Ace. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_052: CardScript = {
  cardId: 'OP08-052',
  textHash: '0f0bb748f71c3e',
  verified: {
    source: 'cards/overrides/OP08-052.json (Limitless page, cross-checked 2026-11-24)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'Reveal 1 from the top of your deck and play up to 1 Whitebeard Pirates Character with cost 4 or less; then place the rest at the top or bottom',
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
                      typeIncludes: 'Whitebeard Pirates',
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
  rulings: [
    'R15: "the rest" is the revealed card when it was not played; it goes to the top or bottom as the player chooses; a card that is played leaves nothing to place',
    '"up to 1": the play may be declined, then the revealed card is placed',
  ],
};
