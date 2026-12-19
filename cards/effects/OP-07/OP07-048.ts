import type { CardScript } from '../../src/dsl.ts';

/** OP07-048 Donquixote Doflamingo. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_048: CardScript = {
  cardId: 'OP07-048',
  textHash: '1706f11ed7777e',
  verified: {
    source: 'cards/overrides/OP07-048.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        'Rest 2 DON!!: reveal the top card of your deck; if it is a {The Seven Warlords of the Sea} Character with a cost of 4 or less you may play it rested; then place the rest at the bottom of your deck',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      cost: [
        {
          restDon: 2,
        },
      ],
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
          if: {
            ref: 'revealed',
            matches: {
              all: [
                {
                  category: ['Character'],
                },
                {
                  type: 'The Seven Warlords of the Sea',
                },
                {
                  cost: {
                    lte: 4,
                  },
                },
              ],
            },
          },
          then: [
            {
              may: [
                {
                  do: {
                    play: {
                      what: {
                        from: 'deckTop',
                        owner: 'you',
                        filter: {
                          ref: 'revealed',
                        },
                        pick: {
                          exactly: 1,
                        },
                      },
                      rested: true,
                    },
                  },
                },
              ],
              label: 'play',
            },
          ],
        },
        {
          if: {
            not: {
              did: 'play',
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
  rulings: [
    'reading (audit R6): "place the rest at the bottom" moves the revealed card to the bottom when it is not played (a non-match, or a match you decline); when it was played nothing moves',
    'reading: the revealed card is public to both players, so the play prompt is no hidden gate (as OP12-058)',
  ],
};
